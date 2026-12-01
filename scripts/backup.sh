#!/usr/bin/env bash
# Respaldo lógico de AutoGestión (PostgreSQL 16 en Docker).
#
#   bash scripts/backup.sh
#
# Escribe en backups/diario/autogestion-AAAA-MM-DD.sql.gz, guarda una copia
# semanal los domingos y una mensual el día 1, y aplica la retención del plan
# de mantenimiento (14 diarios, 8 semanales, 12 mensuales).
#
# Variables opcionales:
#   CONTENEDOR=autogestion_db   POSTGRES_DB=autogestion   POSTGRES_USER=autogestion
#   BACKUP_DIR=<raíz del repo>/backups
#   RETENCION_DIARIOS=14  RETENCION_SEMANALES=8  RETENCION_MENSUALES=12
#
# Sale con código distinto de 0 si el respaldo no se pudo verificar, de modo
# que cron pueda avisar del fallo.
set -Eeuo pipefail

RAIZ="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
CONTENEDOR="${CONTENEDOR:-autogestion_db}"
DB="${POSTGRES_DB:-autogestion}"
USUARIO="${POSTGRES_USER:-autogestion}"
DESTINO="${BACKUP_DIR:-$RAIZ/backups}"
DIARIOS="${RETENCION_DIARIOS:-14}"
SEMANALES="${RETENCION_SEMANALES:-8}"
MENSUALES="${RETENCION_MENSUALES:-12}"

log() { printf '%s [respaldo] %s\n' "$(date '+%F %T')" "$*"; }
fallar() { log "ERROR: $*" >&2; exit 1; }

command -v docker >/dev/null 2>&1 || fallar "docker no está disponible en el PATH"
docker inspect -f '{{.State.Running}}' "$CONTENEDOR" 2>/dev/null | grep -q true \
  || fallar "el contenedor $CONTENEDOR no está en ejecución (levanta el stack con docker compose up -d)"

mkdir -p "$DESTINO/diario" "$DESTINO/semanal" "$DESTINO/mensual"

HOY="$(date +%F)"
ARCHIVO="$DESTINO/diario/autogestion-$HOY.sql.gz"
TMP="$ARCHIVO.tmp"

log "Volcando $DB desde $CONTENEDOR…"
if ! docker exec "$CONTENEDOR" \
      pg_dump --no-owner --no-privileges -U "$USUARIO" -d "$DB" \
      | gzip -9 > "$TMP"; then
  rm -f "$TMP"
  fallar "pg_dump terminó con error; no se reemplazó el respaldo anterior"
fi

[ -s "$TMP" ] || { rm -f "$TMP"; fallar "el respaldo quedó vacío"; }
gzip -t "$TMP" 2>/dev/null || { rm -f "$TMP"; fallar "el archivo no es un gzip válido"; }
zgrep -q -m1 "PostgreSQL database dump" "$TMP" \
  || { rm -f "$TMP"; fallar "el contenido no parece una salida de pg_dump"; }

mv -f "$TMP" "$ARCHIVO"
log "Respaldo diario verificado: $ARCHIVO ($(du -h "$ARCHIVO" | cut -f1))"

if [ "$(date +%u)" = "7" ]; then
  cp -f "$ARCHIVO" "$DESTINO/semanal/autogestion-$(date +%G)-S$(date +%V).sql.gz"
  log "Copia semanal actualizada"
fi
if [ "$(date +%d)" = "01" ]; then
  cp -f "$ARCHIVO" "$DESTINO/mensual/autogestion-$(date +%Y-%m).sql.gz"
  log "Copia mensual actualizada"
fi

# Retención: los diarios por antigüedad y las copias por cantidad.
find "$DESTINO/diario" -type f -name 'autogestion-*.sql.gz' -mtime +"$DIARIOS" -delete
for carpeta in semanal mensual; do
  limite="$SEMANALES"
  [ "$carpeta" = "mensual" ] && limite="$MENSUALES"
  archivos="$(ls -1t "$DESTINO/$carpeta"/autogestion-*.sql.gz 2>/dev/null || true)"
  if [ -n "$archivos" ]; then
    printf '%s\n' "$archivos" | tail -n +$((limite + 1)) | while read -r viejo; do
      rm -f "$viejo"
    done
  fi
done

log "Retención aplicada: $DIARIOS diarios, $SEMANALES semanales, $MENSUALES mensuales"
log "Respaldo terminado correctamente"
