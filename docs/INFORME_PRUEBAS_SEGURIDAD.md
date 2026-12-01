# Informe de pruebas de seguridad — AutoGestión

| Campo | Detalle |
| :-- | :-- |
| **Documento** | Informe único de pruebas de seguridad |
| **Curso** | Curso Integrador I: Sistemas Software — Sección 26318 |
| **Versión** | 1.0 — diciembre de 2026 |
| **Ambiente** | Docker 29.7.2 · `autogestion_db` + `autogestion_backend` + `autogestion_frontend` · PostgreSQL 16 · Spring Boot 3.3.5 |
| **Alcance** | Autenticación, autorización, sesiones, validación de entradas, inyección SQL, CORS, cabeceras, exposición de Actuator, límites de peticiones y respaldo/restauración |
| **Resultado global** | 160 pruebas en verde · 22 comprobaciones de humo ok · 3 hallazgos corregidos · 7 brechas de endurecimiento abiertas |

---

## 1. Objetivo

Comprobar, con evidencia ejecutada, que el sistema rechaza lo que debe rechazar, no expone
información sensible y puede recuperarse de un fallo. El informe reúne en un solo documento lo
que antes estaba repartido entre `PLAN_PRUEBAS.md`, `DESPLIEGUE.md` y la auditoría.

No sustituye una prueba de penetración formal: documenta qué se probó, con qué herramienta,
qué salió y qué queda pendiente.

## 2. Metodología

1. **Revisión de código y configuración** de `SecurityConfig`, `JwtAuthFilter`,
   `PortalTokenService`, `AuthService`, `nginx.conf`, `docker-compose.yml` y los DTO.
2. **Pruebas automatizadas** con JUnit 5, Mockito, Spring Boot Test y MockMvc.
3. **Pruebas de caja negra** con `curl` contra el stack levantado (script de humo y
   comprobaciones puntuales de cabeceras, CORS y Actuator).
4. **Revisión de infraestructura** con Docker CLI (`compose config`, `inspect`, `ps`).
5. **Contraste con listas de la industria**: OWASP API Security Top 10 (2023),
   OWASP ASVS 4.0.3 y OWASP REST Security Cheat Sheet.

## 3. Herramientas de apoyo

### 3.1 Ejecutadas en esta entrega

| Herramienta | Versión / uso | Qué aportó |
| :-- | :-- | :-- |
| **JUnit 5 + Mockito** | Spring Boot 3.3.5 · suite `mvn -B test` | 160 casos, 0 fallos, 0 errores, 0 omitidos |
| **Spring Boot Test + MockMvc** | `SecurityIT` (8), `ErrorHandlingSecurityTest` (4), `SinHtmlValidatorTest` (5) | Autenticación, roles, IDOR, XSS, revocación y errores sin trazas |
| **Bash + curl** | `docs/herramientas/smoke-despliegue.sh` | 22 comprobaciones de caja negra sobre el stack real |
| **Docker CLI** | `docker compose config`, `docker inspect`, `docker ps` | Config válida, 3 contenedores healthy, `restart`, healthchecks y rotación de logs aplicados |
| **curl (cabeceras y CORS)** | Peticiones con `Origin` ajeno, `OPTIONS`, `TRACE` y cuerpos grandes | CSP, `nosniff`, `Referrer-Policy`, `X-Frame-Options`, preflight 403, `TRACE` 405, 413 |
| **Revisión OWASP** | API Top 10, ASVS 4.0.3, REST Cheat Sheet | Checklist de controles y clasificación de brechas |
| **Revisión manual de código** | `grep` de SQL concatenado, claves y secretos | Sin SQL dinámico; claves por variable de entorno (salvo la clave VAPID de demo) |

### 3.2 Herramientas recomendadas, aún no ejecutadas

| Herramienta | Para qué | Estado |
| :-- | :-- | :-- |
| **OWASP ZAP** (baseline y API scan) | DAST sobre el portal y la API | Pendiente: requiere entorno desechable |
| **Trivy** | CVEs en imágenes y dependencias | Pendiente: no hay pipeline CI |
| **gitleaks** | Secretos filtrados en el historial | Pendiente |
| **OWASP Dependency-Check** | Dependencias Java vulnerables | Pendiente |
| **Semgrep / SpotBugs** | SAST en el código Java | Pendiente |

Estas herramientas no se ejecutaron porque el proyecto no tiene pipeline de CI ni un entorno
de pruebas desechable; correrlas contra la base del taller contaminaría datos y métricas.

## 4. Controles probados y resultado

| Control | Qué se verificó | Resultado |
| :-- | :-- | :-- |
| **Autenticación** | Sin token → 401; token falsificado → 401; login correcto → 200; mensaje único de error | Cumple |
| **Autorización por rol** | Mecánico no accede a gastos, equipo ni exportaciones; administrador sí | Cumple |
| **Autorización por objeto (IDOR)** | Mecánico A no opera la OT de B; cliente no descarga comprobante ajeno (404) | Corregido y probado |
| **Sesiones** | Logout sube `token_version`; el token anterior deja de servir | Corregido y probado |
| **Validación de entradas** | `@Valid` en registro del portal; `@SinHtml` en 34 campos de 15 DTO | Corregido y probado |
| **Inyección SQL** | Sin SQL concatenado; parámetros nombrados; lista blanca en `ORDER BY` | Cumple por diseño |
| **Errores** | JSON inválido → 400 sin traza; cuerpo de 12 MB → 413 | Cumple |
| **CORS** | Origen ajeno sin `Access-Control-Allow-Origin`; preflight → 403 | Cumple |
| **Cabeceras** | `nosniff`, `Referrer-Policy`, `X-Frame-Options`, CSP report-only, `/admin/` con `noindex` | Cumple; HSTS pendiente por HTTP local |
| **Actuator** | Expuesto solo `health,info,prometheus`; por Nginx responde 401 | Cumple la restricción; el health interno responde 200 en 8080 |
| **Límite de intentos** | Login 10/min por IP y 5 por cuenta; consulta de documento 12/10 min | Configurado; falta prueba HTTP automatizada en vivo |
| **Infraestructura** | Puertos 5433 y 8080 solo en `127.0.0.1`; 5501 público | Cumple |
| **Continuidad** | Respaldo verificado y restauración de ensayo | Cumple (dic-2026) |

## 5. Observaciones levantadas y estado

| ID | Observación | Severidad | Estado | Evidencia o acción |
| :-- | :-- | :--: | :--: | :-- |
| OBS-01 | Consentimiento del portal sin `@Valid`: se guardaba `aceptado=true` sin comprobarlo | Media | **Cerrado** | DTO validado; el servicio responde 400 con `campo=consentimiento` |
| OBS-02 | Sin control de propiedad en la OT: un mecánico operaba la de otro | Alta | **Cerrado** | `exigirPropiedad` en estado y consumo; lecturas limitadas; prueba en `SecurityIT` |
| OBS-03 | Logout solo borraba el token del navegador; el JWT seguía válido | Alta | **Cerrado** | `token_version` + claim `tv`; `POST /api/auth/logout` y `/api/portal/logout` |
| OBS-04 | Sin HTTPS ni HSTS; el despliegue local viaja en claro | Alta | Abierto | `GUIA_DESPLIEGUE_SERVIDOR.md` §6: proxy TLS y `Strict-Transport-Security` |
| OBS-05 | `restart` sin definir en los servicios | Alta | **Cerrado dic-2026** | `restart: unless-stopped` en los tres servicios |
| OBS-06 | Sin healthcheck en `backend` ni `frontend` | Alta | **Cerrado dic-2026** | `/actuator/health` y `/offline.html`; los tres contenedores reportan healthy |
| OBS-07 | `/api/actuator/health` responde 401 a través de Nginx | Media | Abierto | Falta `location` de salud o puerto de gestión para el monitor externo |
| OBS-08 | Backend corre como root y sin `cap_drop` | Media | Abierto | `USER` no root, `cap_drop: [ALL]` y `no-new-privileges` |
| OBS-09 | Logs de Docker sin rotación | Media | **Cerrado dic-2026** | `max-size=10m`, `max-file=3` (30 MB por servicio) |
| OBS-10 | Imágenes con etiqueta flotante (`nginx:alpine`, `21-jre-alpine`) | Media | Abierto | Fijar versión o digest |
| OBS-11 | Sin escaneo de dependencias, imágenes, SAST ni DAST | Media | Abierto | Ver §3.2; integrar en CI |
| OBS-12 | Respaldo sin restauración probada | Media | **Cerrado dic-2026** | `scripts/restore.sh --ensayo`: 29 tablas y conteos verificados |
| OBS-13 | Pruebas de autorización por objeto solo unitarias | Baja | Abierto | Añadir pruebas HTTP mecánico A vs. OT de B |
| OBS-14 | Límite de intentos no verificado en vivo | Baja | Abierto | Prueba automatizada con usuario ficticio en entorno desechable |

## 6. Resultados medidos (2026-12-01)

| Prueba | Comando | Resultado |
| :-- | :-- | :-- |
| Suite completa | `mvn -B test` | **160 pruebas, 0 fallos**, 35 clases con casos |
| Clases de seguridad | incluidas en la suite | `SecurityIT` 8 · `ErrorHandlingSecurityTest` 4 · `SinHtmlValidatorTest` 5 |
| Humo del despliegue | `bash docs/herramientas/smoke-despliegue.sh` | **22 ok, 0 fallos** |
| Autenticación | `curl` sin token / token falso | 401 / 401 |
| Método peligroso | `curl -X TRACE` | 405 |
| Actuator por Nginx | `curl /api/actuator/health` | 401 (protegido) |
| Actuator directo | `docker exec … wget /actuator/health` | 200 `{"status":"UP"}` |
| CORS ajeno | `Origin: https://evil.example` | Sin cabecera de permiso; preflight 403 |
| Error y tamaño | JSON inválido / cuerpo de 12 MB | 400 sin traza / 413 |
| Compose | `docker compose config --quiet` | Sin errores |
| Contenedores | `docker compose ps` | 3 healthy |
| Reinicio y logs | `docker inspect` | `unless-stopped`; `10m` × `3` |
| Respaldo | `bash scripts/backup.sh` | 14 KB, gzip y cabecera verificados |
| Restauración | `CONFIRMAR=SI bash scripts/restore.sh --ensayo …` | 29 tablas · 7 clientes · 19 OT · 16 comprobantes |

Evidencia cruda: `docs/evidencia/mvn-test-completo.txt`, `docs/evidencia/mvn-test-resumen.txt`
y las capturas de `docs/evidencia/`.

## 7. Limitaciones

- El despliegue verificado es local y por HTTP: HSTS y TLS no se pueden medir todavía.
- No se ejecutó DAST, SAST ni escaneo de imágenes; las brechas OBS-11 y OBS-13 quedan abiertas.
- Las pruebas de carga y concurrencia no forman parte de esta entrega.
- La clave VAPID de demostración está versionada en `.env.example`; debe rotarse antes de
  publicar el sistema.

## 8. Conclusiones

1. Los cinco controles que exponen datos de clientes (autenticación, autorización, sesiones,
   validación e inyección) tienen prueba y resultado medido.
2. Los tres hallazgos reales de la revisión están cerrados y con evidencia reproducible.
3. La continuidad operativa ya no es una promesa: el respaldo se ejecuta, se verifica y se
   restaura en un ensayo.
4. Lo que falta está identificado con herramienta, riesgo y estado; no hay hallazgos altos
   abiertos sin medida.

## 9. Referencias

- OWASP Foundation. *OWASP Top 10 (2021)*. https://owasp.org/Top10/
- OWASP Foundation. *OWASP API Security Top 10 (2023)*. https://owasp.org/API-Security/
- OWASP Foundation. *Application Security Verification Standard 4.0.3*. https://owasp.org/www-project-application-security-verification-standard/
- OWASP Foundation. *REST Security Cheat Sheet*. https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html
- Spring Security Reference. https://docs.spring.io/spring-security/reference/
- Docker Documentation. *Compose file reference*. https://docs.docker.com/compose/compose-file/
- NIST. *SP 800-115: Technical Guide to Information Security Testing and Assessment*.
