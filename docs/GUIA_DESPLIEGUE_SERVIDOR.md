# Guía de despliegue en servidor — AutoGestión

| Campo | Detalle |
| :-- | :-- |
| **Documento** | Guía paso a paso para publicar el sistema en un servidor real |
| **Curso** | Curso Integrador I: Sistemas Software — Sección 26318 |
| **Versión** | 1.0 — noviembre de 2026 |
| **Base** | `docker-compose.yml` y `.env.example` del repositorio, versión 2.24.0 |

> Esta guía complementa el informe de [DESPLIEGUE.md](DESPLIEGUE.md): allí se explica el
> concepto y lo que se verificó; aquí se ejecuta. Está pensada para un servidor Linux con
> Ubuntu 22.04 o 24.04 y acceso por SSH.

---

## 1. Antes de empezar

| Requisito | Mínimo | Recomendado |
| :-- | :-- | :-- |
| CPU | 2 vCPU | 4 vCPU |
| Memoria | 2 GB | 4 GB |
| Disco | 20 GB SSD | 40 GB SSD |
| Sistema | Ubuntu 22.04 o 24.04 | Igual |
| Red | IP pública y dominio o subdominio apuntando a esa IP | Igual |
| Software | Docker Engine y el plugin Compose | Igual |

Lo que se va a publicar: un contenedor con PostgreSQL, uno con la API en Java y uno con Nginx
que sirve el frontend y hace de proxy hacia la API. Solo el puerto 80 y 443 del servidor se
exponen a internet.

## 2. Preparar el servidor

```bash
ssh usuario@ip-del-servidor

sudo apt update && sudo apt upgrade -y
sudo apt install -y ca-certificates curl gnupg ufw
```

Instalar Docker desde el repositorio oficial:

```bash
sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg \
  | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
sudo chmod a+r /etc/apt/keyrings/docker.gpg

echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] \
https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo $VERSION_CODENAME) stable" \
  | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
sudo usermod -aG docker $USER
```

Cerrar sesión y volver a entrar para que el grupo `docker` aplique. Comprobar:

```bash
docker --version
docker compose version
```

### 2.1 Cortafuegos

```bash
sudo ufw allow OpenSSH
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
sudo ufw status
```

Los puertos de la base y de la API no se abren: en el `docker-compose.yml` están publicados
solo en `127.0.0.1` y el navegador nunca los necesita.

## 3. Obtener el código

```bash
sudo mkdir -p /opt/autogestion
sudo chown $USER:$USER /opt/autogestion
git clone <url-del-repositorio> /opt/autogestion
cd /opt/autogestion
```

## 4. Configurar el entorno de producción

```bash
cp .env.example .env
chmod 600 .env
```

Editar `.env` y cambiar, como mínimo, estos valores. Los demás pueden quedar como están:

| Variable | Qué poner en producción |
| :-- | :-- |
| `POSTGRES_PASSWORD` | Una contraseña larga y aleatoria, distinta de la de demo |
| `APP_JWT_SECRET` | 32 caracteres aleatorios como mínimo; nunca el valor de ejemplo |
| `APP_ADMIN_PASSWORD` | La clave real del administrador |
| `APP_SEED_DEMO` | `false` |
| `APP_SEED_DEMO_REPORTS` | `false` |
| `APP_SEED_PASSWORD_MECANICO`, `APP_SEED_PASSWORD_ALMACEN`, `APP_SEED_PASSWORD_RECEPCIONISTA` | Claves reales o cambio inmediato tras el primer acceso |
| `FRONTEND_PORT` | `80` si Nginx publica directo, o el puerto interno que use el proxy |
| `APP_CORS_ALLOWED_ORIGIN_PATTERNS` | Solo el dominio real, sin `null` ni comodines |
| `RENIEC_DNI_TOKEN` | El token del proveedor contratado, si se usa |

Generar los valores aleatorios:

```bash
openssl rand -base64 48   # para APP_JWT_SECRET
openssl rand -base64 24   # para POSTGRES_PASSWORD
```

Nunca subir `.env` al repositorio: ya está en `.gitignore`.

## 5. Levantar el sistema

```bash
cd /opt/autogestion
docker compose up -d --build
docker compose ps
```

Esperar a que la base pase a `healthy` y el backend termine de arrancar. Verificar:

```bash
curl -o /dev/null -w "%{http_code}\n" http://localhost:5501/
docker compose logs --tail=50 backend
```

Debe responder `200` y el log del backend debe mostrar que las migraciones Flyway aplicaron y
que el servidor escucha en el 8080.

### 5.1 Verificación con el script de humo

```bash
bash docs/herramientas/smoke-despliegue.sh
```

Debe terminar con 22 comprobaciones correctas y código de salida 0.

## 6. Publicar con dominio y TLS

La forma más simple es poner Nginx del sistema delante del contenedor y emitir el certificado
con Certbot.

```bash
sudo apt install -y nginx certbot python3-certbot-nginx
```

Crear `/etc/nginx/sites-available/autogestion`:

```nginx
server {
    listen 80;
    server_name taller.ejemplo.com;

    client_max_body_size 15m;

    location / {
        proxy_pass http://127.0.0.1:5501;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Activar y emitir el certificado:

```bash
sudo ln -s /etc/nginx/sites-available/autogestion /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d taller.ejemplo.com
```

Certbot deja la redirección de HTTP a HTTPS y renueva solo. Comprobar la renovación:

```bash
sudo certbot renew --dry-run
```

### 6.1 Cabeceras de seguridad

Agregar dentro del bloque `server` con TLS:

```nginx
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-Frame-Options "DENY" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
```

La aplicación ya envía sus propias cabeceras desde el contenedor de frontend; estas refuerzan
la capa externa. HSTS solo se activa cuando el dominio ya funciona por HTTPS, porque el
navegador lo recuerda.

## 7. Respaldo programado

```bash
sudo mkdir -p /var/backups/autogestion
sudo crontab -e
```

Agregar:

```cron
30 2 * * * docker exec autogestion_db pg_dump -U autogestion -d autogestion | gzip > /var/backups/autogestion/autogestion-$(date +\%F).sql.gz
0 3 * * 0 find /var/backups/autogestion -name "*.sql.gz" -mtime +14 -delete
```

Probar la restauración al menos una vez antes de confiar en ella:

```bash
gunzip -c /var/backups/autogestion/autogestion-2026-11-20.sql.gz \
  | docker exec -i autogestion_db psql -U autogestion -d autogestion
```

## 8. Mejoras recomendadas en el Compose

El archivo actual funciona, pero para producción conviene agregar estas cuatro líneas por
servicio. No cambian el código, solo el comportamiento del contenedor:

| Ajuste | Efecto |
| :-- | :-- |
| `restart: unless-stopped` | El sistema vuelve solo tras un reinicio del servidor |
| `healthcheck` en `backend` y `frontend` | Docker detecta el servicio caído |
| `logging.options.max-size` y `max-file` | Los logs no llenan el disco |
| `deploy.resources.limits` o `mem_limit` y `cpus` | Un pico no tumba el host |

## 9. Actualizar una versión

```bash
cd /opt/autogestion

# 1. Respaldo
docker exec autogestion_db pg_dump -U autogestion -d autogestion \
  | gzip > /var/backups/autogestion/previa-$(date +%F-%H%M).sql.gz

# 2. Código nuevo
git pull

# 3. Reconstruir y levantar
docker compose up -d --build

# 4. Verificar
bash docs/herramientas/smoke-despliegue.sh
docker compose logs --tail=50 backend
```

Si el paso 4 falla y una migración ya se aplicó, restaurar el respaldo del paso 1 antes de
volver a la versión anterior. Las migraciones no se deshacen solas.

## 10. Lista de comprobación final

| Nº | Comprobación | Cómo |
| :--: | :-- | :-- |
| 1 | El dominio responde por HTTPS | Abrir en el navegador |
| 2 | HTTP redirige a HTTPS | Abrir `http://` y ver la redirección |
| 3 | El certificado es válido y se renueva | `certbot renew --dry-run` |
| 4 | El login funciona con la clave real | Entrar como administrador |
| 5 | Los datos de demostración no están | Revisar que no haya clientes demo |
| 6 | Sin token la API responde 401 | `curl -i` a un endpoint protegido |
| 7 | Actuator no es público | `curl -i https://dominio/api/actuator/health` |
| 8 | El respaldo del día existe | Listar el directorio de respaldos |
| 9 | El script de humo da 22 ok | Ejecutarlo |
| 10 | Los puertos 5433 y 8080 no están abiertos | `sudo ufw status` y prueba externa |

## 11. Problemas frecuentes

| Síntoma | Causa probable | Solución |
| :-- | :-- | :-- |
| El backend reinicia en bucle | La base no estaba lista o la contraseña no coincide | Revisar `docker compose logs backend`; confirmar `POSTGRES_PASSWORD` |
| Error 502 en el navegador | Nginx no alcanza el contenedor de frontend | Verificar que el puerto publicado sea el que usa el proxy |
| El puerto 80 está ocupado | Otro Nginx o Apache en el host | `sudo ss -tlnp` y liberar el puerto |
| Certbot falla | El dominio no apunta a la IP o el puerto 80 está cerrado | Revisar DNS y `ufw` |
| Las migraciones fallan al arrancar | Se editó una migración ya aplicada | Nunca editar migraciones aplicadas; crear una nueva |
| Se pierden datos al reiniciar | Se borró el volumen `pgdata` | No usar `docker compose down -v` en producción |

## 12. Qué queda pendiente para una puesta en producción real

| Pendiente | Por qué |
| :-- | :-- |
| Endpoint de salud accesible solo desde la red interna | Monitoreo externo sin exponer Actuator |
| `restart`, límites y rotación de logs | Recuperación automática y estabilidad del host |
| Contenedor del backend sin root | Menor impacto ante una vulnerabilidad |
| Etiquetas fijas de imagen | Reconstrucciones reproducibles |
| Copia del respaldo fuera del servidor | Protección ante falla del disco |
| Prueba de restauración documentada | Un respaldo sin probar no sirve |
| Revisión de la política de privacidad con el taller | Cumplimiento de datos personales |
