#!/usr/bin/env bash
# Restauración de un respaldo de AutoGestión.
#
# Ensayo (no toca la base real, crea y borra autogestion_ensayo):
#   CONFIRMAR=SI bash scripts/restore.sh --ensayo backups/diario/autogestion-2026-12-01.sql.gz
#
# Restauración real (detiene el backend, recrea la base y lo vuelve a levantar):
#   CONFIRMAR=SI bash scripts/restore.sh backups/diario/autogestion-2026-12-01.sql.gz
#
# Variables opcionales:
#   CONTENEDOR=autogestion_db  POSTGRES_DB=autogestion  POSTGRES_USER=autogestion
#   DB_DESTINO=<otra base>     KEEP=SI (conserva la base de ensayo)
set -Eeuo pipefail

RAIZ="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
CONTENEDOR="${CONTENEDOR:-autogestion_db}"
DB="${POSTGRES_DB:-autogestion}"
USUARIO="${POSTGRES_USER:-autogestion}"
MODO="produccion"
ARCHIVO=""

uso() {
  sed -n '2,14p' "${BASH_SOURCE[0]}" | sed 's/^# \{0,1\}//'
  exit 2
}

for arg in "$@"; do
  case "$arg" in
    --ensayo) MODO="ensayo" ;;
    -h|--help) uso ;;
    -*) echo "Opción desconocida: $arg" >&2; uso ;;
    *) ARCHIVO="$arg" ;;
  esac
done

log() { printf '%s [restauración] %s\n' "$(date '+%F %T')" "$*"; }
fallar() { log "ERROR: $*" >&2; exit 1; }

[ -n "$ARCHIVO" ] || uso
[ -f "$ARCHIVO" ] || fallar "no existe el archivo $ARCHIVO"
[ "${CONFIRMAR:-}" = "SI" ] || {
  cat >&2 <<'FIN'
Restaurar reemplaza la base de datos. Para confirmarlo, repite el comando con:
  CONFIRMAR=SI bash scripts/restore.sh [--ensayo] <archivo.sql.gz>
FIN
  exit 2
}

gzip -t "$ARCHIVO" 2>/dev/null || fallar "$ARCHIVO no es un gzip válido"
command -v docker >/dev/null 2>&1 || fallar "docker no está disponible en el PATH"
docker inspect -f '{{.State.Running}}' "$CONTENEDOR" 2>/dev/null | grep -q true \
  || fallar "el contenedor $CONTENEDOR no está en ejecución"

if [ "$MODO" = "ensayo" ]; then
  DESTINO="${DB_DESTINO:-autogestion_ensayo}"
else
  DESTINO="${DB_DESTINO:-$DB}"
fi

TEMPORAL="$(mktemp)"
trap 'rm -f "$TEMPORAL"' EXIT

if [ "$MODO" = "produccion" ]; then
  log "Deteniendo autogestion_backend para liberar conexiones…"
  docker stop autogestion_backend >/dev/null 2>&1 || true
fi

log "Recreando la base $DESTINO…"
docker exec "$CONTENEDOR" psql -U "$USUARIO" -d postgres -v ON_ERROR_STOP=1 -q \
  -c "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = '$DESTINO' AND pid <> pg_backend_pid();" \
  >/dev/null
docker exec "$CONTENEDOR" psql -U "$USUARIO" -d postgres -v ON_ERROR_STOP=1 -q \
  -c "DROP DATABASE IF EXISTS \"$DESTINO\";" >/dev/null
docker exec "$CONTENEDOR" psql -U "$USUARIO" -d postgres -v ON_ERROR_STOP=1 -q \
  -c "CREATE DATABASE \"$DESTINO\";" >/dev/null

log "Restaurando $(basename "$ARCHIVO") en $DESTINO…"
if ! gzip -dc "$ARCHIVO" \
      | docker exec -i "$CONTENEDOR" psql -U "$USUARIO" -d "$DESTINO" -v ON_ERROR_STOP=1 \
      > "$TEMPORAL" 2>&1; then
  tail -n 15 "$TEMPORAL" >&2 || true
  fallar "psql rechazó el respaldo; revisa el archivo antes de reintentar"
fi

TABLAS="$(docker exec "$CONTENEDOR" psql -U "$USUARIO" -d "$DESTINO" -tAc \
  "SELECT count(*) FROM information_schema.tables WHERE table_schema = 'public';")"
[ "${TABLAS:-0}" -ge 20 ] || fallar "solo se restauraron ${TABLAS:-0} tablas; se esperaban al menos 20"

CONTEOS="$(docker exec "$CONTENEDOR" psql -U "$USUARIO" -d "$DESTINO" -tAc \
  "SELECT 'clientes=' || (SELECT count(*) FROM cliente)
        || ' vehiculos=' || (SELECT count(*) FROM vehiculo)
        || ' ordenes=' || (SELECT count(*) FROM orden_trabajo)
        || ' comprobantes=' || (SELECT count(*) FROM comprobante);")"

log "Verificación: $TABLAS tablas · $CONTEOS"

if [ "$MODO" = "ensayo" ]; then
  if [ "${KEEP:-NO}" = "SI" ]; then
    log "Base de ensayo conservada en $DESTINO"
  else
    docker exec "$CONTENEDOR" psql -U "$USUARIO" -d postgres -v ON_ERROR_STOP=1 -q \
      -c "DROP DATABASE IF EXISTS \"$DESTINO\";" >/dev/null
    log "Ensayo correcto; base temporal eliminada"
  fi
  exit 0
fi

log "Levantando el backend…"
docker start autogestion_backend >/dev/null 2>&1 || true

for _ in $(seq 1 60); do
  estado="$(docker inspect -f '{{if .State.Health}}{{.State.Health.Status}}{{else}}{{.State.Status}}{{end}}' autogestion_backend 2>/dev/null || echo unknown)"
  if [ "$estado" = "healthy" ]; then
    log "Backend healthy. Restauración completa."
    exit 0
  fi
  sleep 2
done

fallar "el backend no llegó a healthy en 120 s; revisa docker compose logs backend"
