#!/usr/bin/env bash
# Instala el crontab de AutoGestión en el servidor.
#
#   sudo bash scripts/instalar-cron.sh
#
# Toma scripts/crontab.autogestion, reemplaza /opt/autogestion por la ruta real
# del repositorio y lo instala para el usuario que ejecuta el script.
set -Eeuo pipefail

RAIZ="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PLANTILLA="$RAIZ/scripts/crontab.autogestion"
[ -f "$PLANTILLA" ] || { echo "No existe $PLANTILLA" >&2; exit 1; }
command -v crontab >/dev/null 2>&1 || { echo "crontab no está instalado (apt install cron)" >&2; exit 1; }

DESTINO="/tmp/autogestion.cron"
sed "s#/opt/autogestion#$RAIZ#g" "$PLANTILLA" > "$DESTINO"

# Conserva las tareas que no pertenecen a AutoGestión.
ACTUAL="$(mktemp)"
crontab -l 2>/dev/null | grep -v 'autogestion' > "$ACTUAL" || true

cat "$ACTUAL" "$DESTINO" | crontab -
rm -f "$ACTUAL" "$DESTINO"

if [ "$(id -u)" -eq 0 ]; then
  install -d -m 755 /var/log
fi

echo "Crontab instalado para $(whoami). Tareas:"
crontab -l | grep -A1 autogestion
echo
echo "Comprueba el respaldo sin esperar a cron: bash '$RAIZ/scripts/backup.sh'"
