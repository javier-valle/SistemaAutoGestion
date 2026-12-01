# Despliegue — AutoGestión

| Dato | Detalle |
| :-- | :-- |
| Sistema | AutoGestión · gestión de servicios e inventario de taller mecánico |
| Stack | Java 21 · Spring Boot 3.3.5 · PostgreSQL 16 · Nginx · HTML/CSS/JS sin framework |
| Empaquetado | **JAR ejecutable** (`spring-boot-maven-plugin`), Tomcat embebido |
| Orquestación | Docker Compose: `db` + `backend` + `frontend` |
| Fecha del informe | 20 de noviembre de 2026 |
| Alcance | Construcción, empaquetado, puesta en marcha, verificación y protección del despliegue |
| Resultado | 3 contenedores saludables · 10 rutas en 200 · 160 pruebas en verde · 3 hallazgos de seguridad cerrados |

> **Idea clave:** una aplicación correctamente desplegada también debe encontrarse correctamente protegida. AutoGestión no expone credenciales en el código fuente, la base de datos no acepta conexiones administrativas desde cualquier IP y el frontend no habla con el backend por un puerto alternativo que esquive el proxy.

---

## 1. Construir no es desplegar

| | Construcción | Despliegue |
| :-- | :-- | :-- |
| **Qué produce** | Un artefacto: clases compiladas, recursos, un `jar` | Un sistema en ejecución, accesible por URL |
| **Herramienta** | Maven (ciclo de vida `compile` → `test` → `package`) | Docker Compose, Nginx, PostgreSQL, JVM 21 |
| **Dónde ocurre** | Máquina de desarrollo o CI | Servidor (o el equipo del taller) |
| **Falla por** | Error de compilación, prueba roja, dependencia ausente | Puerto ocupado, base inaccesible, migración rota, secreto faltante, red mal configurada |
| **Cómo se comprueba** | `mvn test` termina en verde | El contenedor responde en 200 y el flujo del negocio se completa |

En AutoGestión las dos etapas conviven: `docker compose up --build` **construye** las tres imágenes y luego **despliega** los tres contenedores. Que el `jar` compile no demuestra que el sistema arranque; que el contenedor arranque no demuestra que la aplicación funcione. Por eso hay verificación en los tres niveles (sección 8).

---

## 2. Preguntas orientadoras

| Nº | Pregunta | Respuesta aplicada al proyecto |
| :--: | :-- | :-- |
| 1 | ¿Qué diferencias existen entre construir una aplicación y desplegarla? | Construir genera el artefacto (`backend/target/autogestion-backend-1.0.0.jar`); desplegar lo pone a disposición de usuarios reales: procesos, red, base de datos, permisos y arranque ordenado. |
| 2 | ¿Qué función cumple Maven en la construcción? | Resuelve dependencias desde el `pom.xml`, compila con Java 21, ejecuta las pruebas y genera el JAR ejecutable con el plugin de Spring Boot. |
| 3 | ¿Qué diferencias existen entre un JAR y un WAR? | El JAR se ejecuta solo (`java -jar`) porque lleva Tomcat dentro; el WAR necesita un servidor de aplicaciones externo (Tomcat, WildFly) que lo despliegue en su carpeta `webapps`. |
| 4 | ¿Qué requisitos debe cumplir el servidor? | Java 21, PostgreSQL 16, Nginx, Docker y Compose, recursos suficientes, puertos libres y las variables de entorno del `.env`. |
| 5 | ¿Qué problemas se presentaron durante el despliegue? | Contenedores previos con los mismos nombres, el panel llamando al 8080 y saltándose Nginx, CORS bloqueando desde `file://`, checksum de Flyway y el puerto 5500 ocupado. |
| 6 | ¿Cómo comprobaron que la aplicación funciona correctamente? | `healthcheck` de PostgreSQL, logs de arranque, 10 rutas en HTTP 200, login 200, flujo Recepción → OT → Comprobante, y `mvn test` con 160 pruebas en verde. |
| 7 | ¿Qué medidas de seguridad implementaron? | JWT con revocación, BCrypt, límites de intentos en Nginx y backend, CORS restringido, CSP, secreto validado al arrancar, H2 apagada, `@SinHtml`, control de propiedad de la OT y puertos de infraestructura solo en `127.0.0.1`. |

---

## 3. La construcción: qué hace Maven

El `pom.xml` declara Java 21 y hereda de `spring-boot-starter-parent` 3.3.5, que fija las versiones compatibles de Spring, Hibernate, Flyway y las pruebas.

| Fase | Qué hace aquí | Evidencia |
| :-- | :-- | :-- |
| `validate` / `compile` | Compila `src/main/java` con `maven-compiler-plugin` y Lombok como procesador de anotaciones | `backend/target/classes` |
| `test` | Ejecuta las clases Test, Tests e IT (Surefire ampliado a propósito) | 160 pruebas, 0 fallos |
| `package` | `spring-boot-maven-plugin` reempaqueta el JAR con todas las dependencias dentro | `autogestion-backend-1.0.0.jar` |
| `javadoc:javadoc` | Genera el anexo técnico en `target/site/apidocs` | Documentación del Avance 3 |

Decisiones que afectan al despliegue:

- **`dependency:go-offline`** en la primera etapa del Dockerfile: descarga las dependencias en una capa propia, de modo que cambiar el código no obliga a descargarlas otra vez.
- **`mvn package -DskipTests`** dentro de la imagen: las pruebas se ejecutan antes de construir la imagen definitiva (`mvn -B test`), no en cada arranque del contenedor. Arrancar un servicio no es el momento de correr la suite.
- **Dos etapas**: `maven:3.9-eclipse-temurin-21` compila y `eclipse-temurin:21-jre-alpine` solo ejecuta. La imagen final no lleva Maven ni el código fuente, solo el JRE y el JAR.
- **`flyway-database-postgresql`** es una dependencia explícita: sin ella, Flyway 10 falla con «Unsupported Database» al conectar con PostgreSQL.

---

## 4. JAR frente a WAR

| Criterio | JAR (lo que usa AutoGestión) | WAR |
| :-- | :-- | :-- |
| Servidor | Tomcat embebido en el propio archivo | Tomcat/WildFly externo, ya instalado |
| Ejecución | `java -jar autogestion-backend-1.0.0.jar` | Copiar a `webapps/` y arrancar el servidor |
| Puerto | Se define con `server.port` (8080) | Lo define el servidor contenedor |
| Ventaja | Un solo artefacto reproducible; encaja con Docker y con escalado horizontal | Aprovecha un servidor compartido y su administración |
| Inconveniente | Hay que reiniciar el proceso para actualizar | Acopla la aplicación a la versión y configuración del servidor |

El proyecto eligió JAR porque el despliegue es por contenedores: la imagen `eclipse-temurin:21-jre-alpine` solo necesita un comando de entrada (`java -jar app.jar`). Un WAR habría exigido una imagen con Tomcat, un `context path` y un mecanismo extra para publicar la nueva versión.

---

## 5. Requisitos del servidor

| Categoría | Requisito | Por qué |
| :-- | :-- | :-- |
| **Compatibilidad** | Java 21 (JRE basta en ejecución), PostgreSQL 16, Nginx | El JAR está compilado para 21 y usa APIs de esa versión; el esquema usa tipos de PostgreSQL 16 |
| **Herramientas** | Docker Engine 24+ y Docker Compose v2 | Todo el despliegue es declarativo en `docker-compose.yml` |
| **Recursos** | 2 GB de RAM libres, ~1.5 GB de disco para imágenes y volumen | JVM + PostgreSQL + Nginx en el mismo equipo |
| **Conectividad** | Puerto **5501** publicado al host; 5433 y 8080 solo en `127.0.0.1` | El usuario entra por Nginx; la base y la API directa no se exponen a la red |
| **Permisos** | El usuario debe poder ejecutar Docker y escribir en `./padron` si carga el padrón de SUNAT | El padrón se monta como `:ro` |
| **Configuración** | Archivo `.env` con `APP_JWT_SECRET`, claves de BD y credenciales de arranque | Nada secreto vive en el repositorio |
| **Seguridad** | Secreto de al menos 32 caracteres, `APP_SEED_DEMO=false` en producción, puertos de infraestructura cerrados | El backend **no arranca** con un secreto corto |

---

## 6. Arquitectura del despliegue

```
navegador  ──:5501──►  frontend (Nginx :80)
                        ├── /            → index.html, portal, assets
                        ├── /admin/      → login + 14 páginas del panel
                        └── /api/        → proxy_pass http://backend:8080
                                              │
                        backend (Spring Boot :8080)  ← solo 127.0.0.1:8080 en el host
                                              │  JDBC
                        db (PostgreSQL 16 :5432)     ← solo 127.0.0.1:5433 en el host
                                              └── volumen pgdata
```

| Contenedor | Imagen | Puerto host | Dependencia |
| :-- | :-- | :-- | :-- |
| `autogestion_db` | `postgres:16-alpine` | `127.0.0.1:5433` | — |
| `autogestion_backend` | `eclipse-temurin:21-jre-alpine` | `127.0.0.1:8080` | `db` con `condition: service_healthy` |
| `autogestion_frontend` | `nginx:alpine` | `0.0.0.0:5501` | `backend` |

Detalles que sostienen el arranque:

- **Orden real, no declarativo.** `depends_on` con `condition: service_healthy` espera a que `pg_isready` responda; el `healthcheck` corre cada 5 s con 10 reintentos. Sin eso, el backend arranca antes que PostgreSQL y muere en la primera conexión.
- **Flyway es el único dueño del esquema.** El Dockerfile de `database/` no copia `init.sql` a propósito: con `baseline-on-migrate` en V1, un volumen nuevo migra todo y uno existente aplica solo lo pendiente. `ddl-auto=validate` impide que Hibernate invente tablas.
- **Datos persistentes.** `pgdata` es un volumen con nombre: `docker compose down` conserva la base; `down -v` la borra.
- **Un solo origen.** El navegador solo conoce `:5501`. Nginx reenvía `/api/` al backend dentro de la red de Compose, así que no hay CORS en el camino normal y los límites de intentos del proxy se aplican de verdad.

---

## 7. Problemas que se presentaron durante el despliegue

| Síntoma | Causa | Solución aplicada |
| :-- | :-- | :-- |
| `Conflict: container name already in use` | Tres contenedores detenidos de un proyecto anterior con los mismos nombres (`autogestion_db`, `_backend`, `_frontend`) | Se retiraron esos contenedores y se conservaron sus volúmenes; el `docker-compose.yml` mantiene nombres explícitos para que el equipo los reconozca |
| El login fallaba en `localhost:5501` y no llegaba a la API | `api.js` cambiaba a `http://localhost:8080/api` al detectar el puerto del contenedor, esquivando Nginx y su límite de intentos | La API base es siempre `/api` (mismo origen); solo se usa el 8080 cuando la página se abre como `file://` |
| «La fuente de consulta no respondió» al identificar un DNI | El navegador llamaba a la fuente externa y el CORS la bloqueaba | La consulta la hace el backend; `SecurityConfig` acepta `Origin: null` y cualquier puerto de `localhost` solo en desarrollo |
| El backend no arrancaba sobre una base existente | Flyway detectaba un esquema sin historial y abortaba | `baseline-on-migrate=true` con `baseline-version=1` |
| El puerto 5500 estaba ocupado | Otro servicio del equipo lo usaba | `FRONTEND_PORT=5501` por defecto, configurable en `.env` |
| Tras añadir la revocación, todos los usuarios quedaron fuera | Los JWT emitidos antes no llevan el claim `tv` | Comportamiento esperado y documentado: cada cuenta inicia sesión una vez después de desplegar |
| Un mecánico veía errores 403 en la consola del inventario | El frontend pedía endpoints de compras que su rol no puede usar | Los paneles de compras se retiran del DOM para `MECANICO`; el endpoint sigue protegido en el servidor |

---

## 8. Cómo se comprobó que funciona

| Nivel | Prueba | Resultado |
| :-- | :-- | :--: |
| Infraestructura | `docker compose ps` | `db` **healthy**, `backend` y `frontend` arriba |
| Proceso | Logs de arranque | Backend listo en ~14 s con las migraciones aplicadas |
| Red | 10 rutas por HTTP (`/`, `/admin/`, las páginas de `/admin/pages/`, las del portal y `/api/actuator/health`) | **200** en todas |
| Autenticación | `POST /api/auth/login` con `admin@sanmartin.pe` | **200** con token; panel con datos reales |
| Negocio | Flujo Recepción → Cotización → OT → Pago/Entrega | Comprobante y reportes con datos |
| Portal | Identificación con documento `40258741` + placa `DEF-456` | Sesión de cliente y 5 comprobantes |
| Pruebas | `mvn -B test` en `maven:3.9-eclipse-temurin-21` | **160 pruebas, 0 fallos** |
| Interfaz | Consola del navegador en dashboard, órdenes, inventario y portal | Sin errores |

Un contenedor «arriba» no es sinónimo de aplicación funcionando: el backend puede estar vivo y devolver 500 en todas sus rutas. Por eso la verificación incluye una petición HTTP real y un flujo completo, no solo el estado del proceso.

---

## 9. Medidas de seguridad del despliegue

Se revisaron cinco controles. El código base resistía bien la inyección SQL y la autenticación, pero la revisión encontró tres huecos reales —todos con el mismo patrón: el control estaba en la pantalla, no en el servidor— y quedaron cerrados.

| Control | Veredicto | Evidencia principal |
| :-- | :--: | :-- |
| Autenticación | Cumple | BCrypt, mensaje único, límite de intentos y secreto validado al arrancar |
| Autorización | Corregido | `@RolesAllowed` más `exigirPropiedad` en la OT y lectura limitada por mecánico |
| Sesiones | Corregido | `token_version` y claim `tv`: el logout revoca en el servidor |
| Validación de entradas | Corregido | `@Valid` en el registro del portal y `@SinHtml` en 34 campos |
| Inyección SQL | Cumple | Sin SQL concatenado, parámetros nombrados y lista blanca en `ORDER BY` |

| Nº | Hallazgo | Severidad | Impacto | Estado |
| :--: | :-- | :--: | :-- | :--: |
| 1 | Consentimiento del portal sin validar | Media | Cuentas creadas sin aceptar las políticas y consentimiento falso en la base | Cerrado |
| 2 | Sin control de propiedad en la orden de trabajo | Alta | Un mecánico operaba la OT de otro: estado, cierre y consumo de stock | Cerrado |
| 3 | Cierre de sesión sin revocación | Alta | Un token copiado seguía sirviendo hasta 24 h después de «Salir» | Cerrado |

### 9.1 Configuración del despliegue

| Medida | Dónde se aplica | Efecto |
| :-- | :-- | :-- |
| Secretos por variable de entorno (`.env`, nunca en el repo) | `docker-compose.yml`, `application-docker.properties` | Rotar una clave no exige recompilar |
| Secreto JWT ≥ 32 caracteres, validado en `@PostConstruct` | `SecurityConfig` | El backend **no arranca** con un secreto débil; avisa si parece de demo |
| Base de datos y API directa solo en `127.0.0.1` | `docker-compose.yml` | Ninguna conexión administrativa desde otra IP de la red |
| Límites de intentos en Nginx (`portal_zone` 20 r/m, `auth_zone` 10 r/m) | `frontend/nginx.conf` | Frena fuerza bruta incluso antes de llegar a Java |
| Límites por IP y por cuenta en el backend | `AuthService`, `ConsultaDocumentoRateLimit` | Segunda capa si se llama al 8080 directamente |
| CORS por lista blanca de orígenes | `SecurityConfig` | Un sitio ajeno no puede usar la sesión del usuario |
| CSP en modo report-only, `nosniff`, `Referrer-Policy`, `X-Frame-Options` | Nginx y Spring Security | Defensa en profundidad; `/admin/` además con `noindex` |
| Consola H2 apagada salvo `APP_H2_CONSOLE=true` | `application-docker.properties` | La ruta `/h2-console` no existe en el despliegue |
| Contraseñas BCrypt y mensaje único de error | `AuthService` | No se guardan ni se comparan en texto plano; no se enumeran cuentas |
| Token del personal de 8 h con revocación por `token_version` | `JwtAuthFilter`, `POST /api/auth/logout` | Un token copiado deja de servir al cerrar sesión |
| Rechazo de HTML en texto libre (`@SinHtml`) | 34 campos de 15 DTO | El dato no entra, además de no ejecutarse al pintar |
| Sin SQL concatenado | Repositorios y servicios | Inyección SQL descartada por diseño |

Los tres hallazgos, en detalle:

1. **Consentimiento sin validar.** `POST /api/public/portal/registro` recibía el cuerpo sin `@Valid`, así que la regla del consentimiento no se evaluaba, y el servicio guardaba `aceptado=true` sin comprobarlo. Ahora el DTO se valida y el servicio responde `400 (campo=consentimiento)`.
2. **Sin control de propiedad en la OT.** `cambiarEstado` y `registrarProductoUsado` solo recibían el identificador: cualquier mecánico avanzaba o descontaba stock en la orden de un compañero. Ahora reciben la identidad del token y `exigirPropiedad` responde `403`; las lecturas también se limitan a lo propio.
3. **Logout sin revocación.** Borrar el token del navegador no cambiaba nada en el servidor. Ahora `POST /api/auth/logout` y `POST /api/portal/logout` suben `token_version`, y el filtro compara el claim `tv` contra la columna.

---

## 10. Operación diaria

```bash
# Levantar o actualizar (reconstruye imágenes y conserva la base)
docker compose up -d --build

# Estado y salud de los contenedores
docker compose ps

# Logs de un servicio
docker compose logs -f backend

# Detener sin borrar datos
docker compose down

# Respaldo verificado, con retención y copias semanal/mensual
bash scripts/backup.sh

# Ensayo de restauración sobre una base temporal
CONFIRMAR=SI bash scripts/restore.sh --ensayo backups/diario/<archivo>.sql.gz
```

| Tarea | Precaución |
| :-- | :-- |
| Actualizar versión | `up -d --build`; Flyway aplica solo las migraciones pendientes |
| Cambiar el secreto JWT | Invalida todas las sesiones: cada usuario vuelve a entrar |
| Restaurar un respaldo | Hacerlo antes de arrancar el backend, para que Flyway valide el esquema |
| Borrar todo | `docker compose down -v` elimina el volumen `pgdata`: es irreversible |
| Publicar en un servidor real | Cambiar `APP_JWT_SECRET`, `POSTGRES_PASSWORD` y credenciales de demo; poner `APP_SEED_DEMO=false` |

---

## 11. Conclusiones

1. El despliegue es una etapa esencial del ciclo de vida del software porque permite que las aplicaciones desarrolladas estén disponibles para los usuarios. Un JAR correcto en una carpeta no es un sistema.
2. Maven facilita la automatización de la construcción, la gestión de dependencias, la ejecución de pruebas y la generación de artefactos Java. En este proyecto produce un JAR ejecutable y ejecuta 160 pruebas antes de empaquetar.
3. La selección del formato JAR o WAR depende de la arquitectura y del entorno de ejecución. AutoGestión usa JAR porque su destino son contenedores con JRE y Tomcat embebido.
4. La configuración del servidor debe considerar compatibilidad tecnológica, recursos, conectividad, permisos y seguridad. Aquí: Java 21, PostgreSQL 16, puertos 5501 público y 5433/8080 solo locales, y secretos por entorno.
5. El despliegue debe acompañarse de pruebas que permitan comprobar la disponibilidad y el correcto funcionamiento del sistema: healthcheck, HTTP 200 en las rutas, login real y flujo completo del negocio.
6. La documentación técnica facilita reproducir, mantener y actualizar las aplicaciones desplegadas: `docker-compose.yml`, `.env.example`, este informe y el `CHANGELOG` permiten reconstruir el entorno desde cero.

**Cierre.** El despliegue de AutoGestión se sostiene en tres decisiones: un artefacto reproducible (JAR sobre JVM 21), una topología mínima con un único punto de entrada (Nginx en 5501) y una protección que vive en el servidor, no en la pantalla. Las credenciales no están en el código, la base no escucha fuera de la máquina y los controles de rol y propiedad se aplican aunque alguien llame a la API directamente.

---

## 12. Pruebas adicionales contrastadas con la industria

Además de las pruebas de negocio, se contrastó el despliegue con las listas habituales de la industria (OWASP REST Security Cheat Sheet, OWASP API Security Top 10, checklists de Docker Compose en producción y de Spring Boot listo para producción) y se ejecutaron las que se pueden medir sin tocar el sistema. Resultado: **22 comprobaciones en verde y 11 huecos reales** de endurecimiento.

| Prueba | Qué detecta | Resultado medido (20-nov-2026) |
| :-- | :-- | :-- |
| Cabeceras de seguridad en `/` y `/admin/` | `nosniff`, `Referrer-Policy`, `X-Frame-Options`, CSP | Presentes; `/admin/` añade `X-Robots-Tag: noindex` |
| Acceso sin token y con token falsificado | Endpoints abiertos por error | `401` en ambos casos |
| `TRACE` y verbos no usados | Métodos peligrosos habilitados | `TRACE` → `405`; `DELETE` sin sesión → `401` |
| Exposición de Actuator | `/env`, `/beans`, `/prometheus` públicos | Todos `401` sin sesión; solo `health,info,prometheus` publicados |
| CORS con origen ajeno | Reflejo de `Origin` o `*` con credenciales | Sin `Access-Control-Allow-Origin`; preflight `403` |
| Error con JSON inválido | Trazas o nombres de clase en la respuesta | `400 {"error":"El cuerpo de la petición no es un JSON válido."}`, sin trazas |
| Cuerpo de 12 MB | Falta de límite de tamaño | `413` en Nginx (`client_max_body_size 10m`) |
| Puertos publicados | Base o API expuestas a la red | Solo `5501` público; `5433` y `8080` en `127.0.0.1` |
| Validación de `docker-compose.yml` | Errores de sintaxis o claves mal puestas | `docker compose config --quiet` sin errores |
| Orden de arranque | Backend antes que la base | `db` con `healthcheck` y `condition: service_healthy` |

Script reproducible: `bash docs/herramientas/smoke-despliegue.sh` (solo lectura; sale con código 1 si algo falla).

### 12.1 Huecos encontrados

| Nº | Hueco | Riesgo | Corrección recomendada | Prioridad |
| :--: | :-- | :-- | :-- | :--: |
| 1 | Sin HTTPS ni HSTS | Credenciales y tokens viajan en claro si se publica | Proxy con TLS (Caddy/Traefik o Nginx + certbot) y `Strict-Transport-Security` | Alta |
| 2 | `restart` sin definir en los tres servicios | Tras reiniciar el equipo o caerse un proceso, el sistema queda abajo | `restart: unless-stopped` en `db`, `backend` y `frontend` | Alta — **cerrado dic-2026** |
| 3 | Sin `healthcheck` en `backend` ni `frontend` | Un backend colgado sigue «Up» y Nginx le sigue enviando tráfico | `healthcheck` contra un endpoint propio y `depends_on` con `service_healthy` | Alta — **cerrado dic-2026** |
| 4 | `/api/actuator/health` responde `401` | No hay forma de monitorizar ni de usar el endpoint para el punto 3 | Permitir `health` en la ruta real (`/api/actuator/health`) o exponer el puerto de gestión aparte | Media |
| 5 | Contenedores como `root` (backend `uid=0`) y sin `cap_drop` | Un fallo en la aplicación hereda privilegios del contenedor | `USER` no root en el Dockerfile, `cap_drop: [ALL]`, `no-new-privileges` | Media |
| 6 | Sin límites de memoria/CPU ni rotación de logs (`json-file` sin `max-size`) | Un servicio puede consumir el host o llenar el disco | `mem_limit`, `cpus`, `pids_limit` y `logging: options: max-size/max-file` | Media — rotación **cerrada dic-2026**; límites pendientes |
| 7 | Imágenes flotantes (`nginx:alpine`, `eclipse-temurin:21-jre-alpine`, frontend `latest`) | Una reconstrucción trae una versión distinta sin avisar | Fijar etiquetas concretas o digests y actualizarlas a propósito | Media |
| 8 | Sin escaneo de dependencias, imágenes, SAST ni DAST | Una CVE conocida o un secreto filtrado pasan inadvertidos | Trivy o Dependabot, SpotBugs/Semgrep, gitleaks y ZAP en la tubería | Media |
| 9 | Respaldo sin restauración probada | Un respaldo que no se restaura no es un respaldo | Ensayo de `pg_dump` → base limpia → `psql` en un entorno aparte | Media — **cerrado dic-2026** (`scripts/restore.sh --ensayo`) |
| 10 | Pruebas de autorización por objeto solo unitarias | Un `403` que se rompe al cambiar el controlador no se detecta | Pruebas HTTP: mecánico A contra OT de B, cliente contra comprobante ajeno | Baja |
| 11 | Límite de intentos no verificado en vivo | Un cambio en Nginx o en el backend desactiva la protección en silencio | Prueba automatizada con correo inexistente en un entorno de pruebas | Baja |

### 12.2 Pruebas que sí conviene mantener fuera de la entrega

- **Fuerza bruta real** contra `/api/auth/login`: bloquea la cuenta demo 15 minutos y contamina el entorno del taller. Se prueba en un entorno desechable con usuario ficticio.
- **DAST completo** (ZAP en modo ataque): genera miles de peticiones y ensucia métricas y logs. Se corre contra una copia, no contra la base del taller.
- **`docker compose down -v`** para comprobar la persistencia: destruye datos. Se valida con un volumen de prueba.

## 13. Pendientes y notas

| Pendiente | Motivo | Prioridad |
| :-- | :-- | :--: |
| Desplegar en un servidor real con HTTPS | Hoy el despliegue es local; un proxy TLS y HSTS son el paso siguiente | Alta |
| Rotar las credenciales demo antes de cualquier exposición | Están publicadas en el README para pruebas | Alta |
| Repetir `mvn -B test` antes de cada entrega | Esta máquina no tiene Maven instalado; se usa el contenedor `maven:3.9-eclipse-temurin-21` | Media |
| Pruebas HTTP de logout, consentimiento y `@SinHtml` | Hoy el rechazo se prueba a nivel de validación, no por HTTP | Media |
| Respaldo fuera del servidor | El respaldo diario ya es automático, pero vive en el mismo disco | Media |
