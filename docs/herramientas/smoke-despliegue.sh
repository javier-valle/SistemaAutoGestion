#!/usr/bin/env bash
# Pruebas de humo del despliegue de AutoGestión.
# Solo lee: no crea, no modifica y no borra nada. Requiere el stack arriba.
#
#   bash docs/herramientas/smoke-despliegue.sh
#   BASE=http://localhost:5501 bash docs/herramientas/smoke-despliegue.sh
#
# Sale con código 1 si alguna prueba falla, para poder usarlo en una tubería.

set -u

BASE="${BASE:-http://localhost:5501}"
API="$BASE/api"
ok=0
fail=0

pasa() { printf '  [ok]   %s\n' "$1"; ok=$((ok + 1)); }
falla() { printf '  [FALLA] %s\n' "$1"; fail=$((fail + 1)); }

# Devuelve el encabezado pedido (segunda columna) de una respuesta HEAD.
cabecera() {
  curl -sI "$1" | tr -d '\r' | awk -F': ' -v h="$2" 'tolower($1)==tolower(h){print $2; exit}'
}

codigo() {
  curl -s -o /dev/null -w '%{http_code}' "$@" 2>/dev/null
}

echo "Humo de despliegue — $BASE"

echo
echo "1. Contenedores"
estado=$(docker compose ps --format '{{.Name}} {{.Status}}' 2>/dev/null)
if [ -z "$estado" ]; then
  falla "no hay contenedores del proyecto arriba"
else
  echo "$estado" | sed 's/^/  /'
  echo "$estado" | grep -q "healthy" && pasa "la base de datos reporta healthy" || falla "la base de datos no reporta healthy"
fi

echo
echo "2. Disponibilidad"
for ruta in "/" "/admin/" "/offline.html" "/manifest.json"; do
  c=$(codigo "$BASE$ruta")
  [ "$c" = "200" ] && pasa "$ruta responde 200" || falla "$ruta respondió $c"
done

echo
echo "3. Cabeceras de seguridad"
for h in "X-Content-Type-Options: nosniff" "Referrer-Policy: strict-origin-when-cross-origin" "X-Frame-Options: SAMEORIGIN"; do
  nombre="${h%%:*}"
  valor="${h#*: }"
  obtenido=$(cabecera "$BASE/" "$nombre")
  [ "$obtenido" = "$valor" ] && pasa "$nombre: $valor" || falla "$nombre = '$obtenido' (esperado '$valor')"
done
csp=$(cabecera "$BASE/" "Content-Security-Policy-Report-Only")
[ -n "$csp" ] && pasa "CSP presente (report-only)" || falla "falta la CSP"
robots=$(cabecera "$BASE/admin/" "X-Robots-Tag")
echo "$robots" | grep -qi noindex && pasa "el panel no se indexa" || falla "el panel no envía X-Robots-Tag noindex"
hsts=$(cabecera "$BASE/" "Strict-Transport-Security")
[ -n "$hsts" ] && pasa "HSTS presente" || echo "  [nota] sin HSTS: el despliegue es HTTP local, no HTTPS"

echo
echo "4. Autenticación"
c=$(codigo "$API/ordenes-trabajo")
[ "$c" = "401" ] && pasa "sin token responde 401" || falla "sin token respondió $c"
c=$(codigo -H "Authorization: Bearer abc.def.ghi" "$API/ordenes-trabajo")
[ "$c" = "401" ] && pasa "token falsificado rechazado" || falla "token falsificado respondió $c"
c=$(codigo -X TRACE "$BASE/")
[ "$c" = "405" ] && pasa "TRACE deshabilitado" || falla "TRACE respondió $c"

echo
echo "5. Administración expuesta"
for p in health info env beans prometheus; do
  c=$(codigo "$API/actuator/$p")
  case "$c" in
    401|403) pasa "/actuator/$p protegido ($c)" ;;
    404) pasa "/actuator/$p no publicado ($c)" ;;
    200) falla "/actuator/$p accesible sin sesión (200)" ;;
    *) echo "  [nota] /actuator/$p respondió $c" ;;
  esac
done

echo
echo "6. CORS"
ajax=$(curl -s -D - -o /dev/null -H "Origin: https://evil.example" "$API/actuator/health" | tr -d '\r' | grep -i "access-control-allow-origin")
[ -z "$ajax" ] && pasa "un origen ajeno no recibe Access-Control-Allow-Origin" || falla "CORS refleja un origen ajeno: $ajax"
pre=$(codigo -X OPTIONS -H "Origin: https://evil.example" -H "Access-Control-Request-Method: POST" "$API/auth/login")
[ "$pre" = "403" ] && pasa "preflight ajeno rechazado (403)" || falla "preflight ajeno respondió $pre"

echo
echo "7. Errores y tamaño"
cuerpo=$(curl -s -H "Content-Type: application/json" -d '{email:}' "$API/auth/login")
echo "$cuerpo" | grep -qiE "exception|stacktrace|at com\." && falla "la respuesta de error filtra trazas" || pasa "el error 400 no filtra trazas internas"
grande=$(mktemp)
head -c 12000000 /dev/zero | tr '\0' 'a' > "$grande"
c=$(codigo -H "Content-Type: application/json" --data-binary "@$grande" "$API/public/portal/identificar")
rm -f "$grande"
if [ "$c" = "413" ] || [ "$c" = "400" ]; then pasa "cuerpo grande rechazado ($c)"; else falla "cuerpo grande respondió $c"; fi

echo
printf 'Resultado: %d ok, %d fallos\n' "$ok" "$fail"
[ "$fail" -eq 0 ] || exit 1
