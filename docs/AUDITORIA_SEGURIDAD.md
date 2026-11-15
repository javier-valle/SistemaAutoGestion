# Auditoría de seguridad — AutoGestión

| Dato | Detalle |
| :-- | :-- |
| Sistema | AutoGestión · gestión de servicios e inventario de taller mecánico |
| Stack | Spring Boot 3 · PostgreSQL 16 · H2 en pruebas · frontend HTML/JS |
| Fecha del informe | 12 de noviembre de 2026 |
| Alcance | Autenticación, autorización, sesiones, validación de entradas e inyección SQL |
| Resultado | 3 hallazgos corregidos · 5 controles en verde · pruebas heredadas ejecutadas (160/160) |

> **Veredicto:** el sistema resiste la inyección SQL y la autenticación del personal. Los tres huecos encontrados compartían el mismo patrón —control en la pantalla, no en el servidor— y quedaron cerrados en el servidor.

---

## 1. Resumen ejecutivo

Se revisaron cinco controles: autenticación, autorización, sesiones, validación de entradas e inyección SQL. El código base resiste bien la inyección SQL y la autenticación del personal, pero la revisión encontró tres huecos reales que se corrigieron en esta entrega y un cuarto que se endureció después.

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
| 3 | Cierre de sesión sin revocación | Alta | Un token copiado seguía sirviendo hasta 24 h después de pulsar "Salir" | Cerrado |

La suite focalizada queda en 20 pruebas sin fallos, más 5 del rechazo de HTML.

## 2. Las cinco pruebas y su veredicto

### 2.1 Autenticación — cumple

- Contraseñas con BCrypt; nunca se guarda ni se compara texto plano.
- Mensaje único "Credenciales inválidas" para correo inexistente, clave incorrecta y usuario inactivo: no se pueden enumerar cuentas.
- Límite de intentos por IP y por cuenta, con bloqueo temporal, en el backend y en Nginx.
- El secreto JWT se valida al arrancar: menos de 32 caracteres impide el arranque.

Reservas: las credenciales demo están publicadas y el portal del cliente se identifica con documento más placa, sin contraseña. La duración del token del personal ya no es una de ellas: bajó a 8 h.

### 2.2 Autorización — parcial, corregida en esta entrega

Bien: reglas por URL y `@RolesAllowed` en el servidor, rol CLIENTE aislado en `/api/portal/**`, identificador del cliente tomado siempre del token y comprobante ajeno devuelto como 404.

Faltaba: control de propiedad en las órdenes de trabajo, que es lo corregido aquí.

### 2.3 Sesiones — parcial, corregida en esta entrega

Bien: el logout limpia el almacenamiento y las páginas verifican el token al cargar; un 401 limpia la sesión y expulsa al usuario.

Faltaba: revocación en el servidor. Un token copiado seguía sirviendo después de "Salir".

### 2.4 Validación de entradas — parcial, corregida en esta entrega

Bien: Bean Validation en la mayoría de DTO, validación real de DNI, RUC con dígito verificador, CE y pasaporte, formatos de placa, teléfono y correo, y errores 400 y 500 sin detalles internos.

Faltaban dos cosas: `@Valid` en el registro del portal, que dejaba sin efecto la regla del consentimiento, y el rechazo de HTML en los campos de texto libre, que se escapaba al pintar pero no se rechazaba al guardar.

### 2.5 Inyección SQL — cumple

- No hay SQL construido por concatenación en ningún repositorio ni servicio.
- `@Query` usa parámetros nombrados; la única consulta nativa ata `:q` con `CAST(... AS text)`.
- `JdbcTemplate` usa marcadores `?` en las cargas masivas del padrón de SUNAT.
- El único `ORDER BY` que llega desde la URL pasa por una lista blanca de columnas.

## 3. Hallazgo 1: consentimiento sin validar

### Qué pasaba

`PortalController.registrar` recibía el cuerpo sin `@Valid`. Por eso las restricciones del DTO, incluida la del consentimiento, no se evaluaban. Además `PortalService.registrarCliente` guardaba un registro de consentimiento con `aceptado=true` sin comprobar el valor recibido. Un cliente podía crear su cuenta sin aceptar las políticas de privacidad, y la base quedaba con un consentimiento que nunca existió.

### Cómo se corrigió

- Se añadió `@Valid` al cuerpo de `POST /api/public/portal/registro`.
- `PortalService.registrarCliente` comprueba el consentimiento antes de cualquier otra cosa y responde 400 con `campo=consentimiento` y un mensaje claro si no viene marcado.
- El frontend ya enviaba `consentimiento: true` solo después de marcar la casilla; ahora el servidor lo exige por su cuenta.

### Prueba

El registro sin consentimiento devuelve 400 y no crea cliente ni consentimiento. El registro con consentimiento sigue funcionando igual.

## 4. Hallazgo 2: sin control de propiedad en la orden de trabajo

### Qué pasaba

`OrdenTrabajoService.cambiarEstado` y `registrarProductoUsado` recibían solo el identificador de la orden. El controlador permitía `ADMIN` y `MECANICO`, y el servicio aplicaba la máquina de estados, pero nunca comparaba el mecánico asignado con el usuario autenticado. Cualquier mecánico podía avanzar, finalizar o descontar stock en la orden de un compañero. Las lecturas exponían además todas las órdenes a cualquier mecánico.

### Cómo se corrigió

- `cambiarEstado` y `registrarProductoUsado` reciben ahora el usuario autenticado y si es ADMIN. Un método privado `exigirPropiedad` lanza 403 cuando la OT pertenece a otro mecánico.
- El controlador toma la identidad del token, nunca del cuerpo de la petición.
- `GET /api/ordenes-trabajo` devuelve solo las órdenes del mecánico autenticado.
- `GET /api/ordenes-trabajo/mecanico/{id}`, `GET /api/ordenes-trabajo/{id}` y `GET /api/ordenes-trabajo/{id}/productos-usados` validan pertenencia para el rol MECANICO.
- ADMIN y RECEPCIONISTA conservan el acceso completo, que es su función operativa.

### Prueba

Se añadieron tres pruebas unitarias: un mecánico no puede cambiar el estado de una OT ajena, no puede consumir stock en ella, y sí puede avanzar la suya. Las tres pasan.

## 5. Hallazgo 3: el cierre de sesión no revocaba el token

### Qué pasaba

`logout()` borraba el token del navegador y redirigía. Como el JWT es stateless, nada cambiaba en el servidor: el token seguía siendo aceptado hasta su expiración. Bastaba con haberlo copiado antes para conservar el acceso.

### Cómo se corrigió

- Nuevo `POST /api/auth/logout`: incrementa `usuario.token_version` de la cuenta autenticada.
- Nuevo `POST /api/portal/logout`: incrementa `cliente.token_version`.
- El token del portal lleva ahora el claim `tv` con esa versión; `JwtAuthFilter` lo compara con la columna y rechaza el token si no coincide. El token del personal ya llevaba `tv`.
- Nueva migración `V12__cliente_token_version.sql` con la columna en `cliente`.
- El frontend espera la respuesta del endpoint antes de borrar el token y redirigir. Si no hay red, cierra igual la sesión en ese navegador.

### Efecto en el comportamiento

- Cerrar sesión invalida todas las sesiones abiertas de esa cuenta, no solo la actual.
- Los tokens emitidos antes del despliegue no llevan `tv` y se rechazan: cada usuario debe iniciar sesión una vez.

## 6. Antes y después

| Endpoint o ajuste | Antes | Ahora |
| :-- | :-- | :-- |
| `POST /api/public/portal/registro` | Sin `@Valid`: el consentimiento no se evaluaba | `400` con `campo=consentimiento`; no se crea nada |
| `PUT /api/ordenes-trabajo/{id}/estado` | Cualquier mecánico cambiaba cualquier OT | `403` si la OT es de otro mecánico; `ADMIN` conserva acceso |
| `POST /api/ordenes-trabajo/{id}/productos-usados` | Consumía stock en la OT de un compañero | `403` si la OT no es suya y el stock no se toca |
| `GET /api/ordenes-trabajo` | Todas las órdenes para cualquier mecánico | Solo las del mecánico autenticado |
| `POST /api/auth/logout` y `/api/portal/logout` | Borraba el token del navegador | Sube `token_version`: el token anterior se rechaza |
| Duración del token del personal | 24 h fijas | 8 h configurables con `APP_JWT_EXPIRATION_MS` |
| Consola H2 | Habilitada en el perfil por defecto | Apagada salvo `APP_H2_CONSOLE=true` |
| Campos de texto libre | Se escapaban al pintar, se guardaban tal cual | `@SinHtml` responde `400` con el campo culpable |

## 7. Endurecimiento posterior (misma jornada)

Los tres pendientes de la primera versión del informe ya están cerrados.

### 7.1 Sesión del personal: de 24 h a 8 h

| Variable | Por defecto | Efecto |
| :-- | :--: | :-- |
| `APP_JWT_EXPIRATION_MS` | `28800000` | Duración del token del personal (8 h) |

Con la revocación del cierre de sesión, la ventana de un token robado baja de un día completo a una jornada. El token del portal sigue en 30 minutos.

### 7.2 Consola H2 apagada por defecto

| Variable | Por defecto | Efecto |
| :-- | :--: | :-- |
| `APP_H2_CONSOLE` | `false` | `spring.h2.console.enabled` y `app.h2-console` |

- Con la consola apagada no se registra el servlet de `/h2-console` y `SecurityConfig` tampoco la autoriza: la ruta deja de existir para un atacante.
- En desarrollo local se abre solo pidiéndolo de forma explícita: `APP_H2_CONSOLE=true`.
- La contraseña vacía del datasource es la de H2 en memoria; sin consola no hay superficie que la aproveche.

### 7.3 Rechazo de HTML en texto libre

Nueva anotación `@SinHtml` con `SinHtmlValidator`, apoyada en `TextoPlano.contieneMarcado`.

| DTO | Campos protegidos |
| :-- | :-- |
| `ClienteRequest` | `nombre`, `razonSocial`, `direccion` |
| `PortalRegistroRequest` | `nombre`, `razonSocial`, `direccionFiscal`, `marca`, `modelo` |
| `RecepcionCompletaRequest` | cliente, vehículo, problema, daños previos y accesorios |
| `UsuarioRequest` | `nombres`, `apellidos` |
| Once DTO más | vehículo, producto, proveedor, gasto, recepción, diagnóstico, inventario, solicitudes, encuesta, comprobante y nota |

- Rechaza `<`, `>` y caracteres de control con 400 y el nombre del campo.
- Permite acentos, ampersand, saltos de línea y tabuladores, que son texto legítimo.
- El escapado al pintar se mantiene como segunda capa: ahora el dato no entra, además de no ejecutarse.

## 8. Verificación ejecutada

| Prueba | Alcance | Resultado |
| :-- | :-- | :--: |
| `mvn -B test-compile` | Backend completo sobre Java 21 | Correcto |
| `OrdenTrabajoServiceTest` y `PortalServiceTest` | Consentimiento, propiedad de la OT y revocación | 20 pruebas, 0 fallos |
| `SinHtmlValidatorTest` | Etiquetas, `javascript:` y texto legítimo | 5 pruebas, 0 fallos |
| Revisión de llamadores | Controlador, servicios y pruebas con las firmas nuevas | Sin rutas sin control |
| Render del informe | Todas las páginas del PDF | Sin texto fuera de marco |
| `SecurityIT` y `ErrorHandlingSecurityTest` | Reparadas en el código y **ejecutadas** | En verde: `mvn -B test` en contenedor Maven → 160 pruebas, 0 fallos (ver informe integral, sección 8) |

## 9. Archivos tocados

| Área | Archivos |
| :-- | :-- |
| Backend | `PortalController`, `PortalService`, `OrdenTrabajoController`, `OrdenTrabajoService`, `AuthController`, `AuthService` |
| Seguridad | `PortalTokenService`, `JwtAuthFilter`, `SecurityConfig` |
| Validación | `SinHtml`, `SinHtmlValidator`, `TextoPlano` y quince DTO |
| Base de datos | `V12__cliente_token_version.sql` |
| Frontend | `js/api.js` y `js/portal-api.js` |
| Configuración | `application.properties`, `application-docker.properties`, `.env.example`, `docker-compose.yml` |
| Pruebas | `OrdenTrabajoServiceTest`, `SinHtmlValidatorTest`, `ComprobanteListadoTest`, `ReporteFlujoIT` |
| Documentación | `README.md`, `CHANGELOG.md`, `docs/README.md` y este informe |

## 10. Pendientes recomendados

| Pendiente | Motivo | Prioridad |
| :-- | :-- | :--: | Repetir las pruebas de seguridad en un entorno con Maven | Ya se ejecutaron una vez (`160 pruebas, 0 fallos` con el contenedor `maven:3.9-eclipse-temurin-21`), pero conviene hacerlo antes de cada entrega: esta máquina no tiene Maven ni wrapper | Media |
| Pruebas de integración de logout, consentimiento y `@SinHtml` | Hoy el rechazo se prueba a nivel de validación, no por HTTP | Media |
| Refresh token | Solo si más adelante se quiere acortar todavía más la sesión del personal | Baja |

## 11. Conclusión

La inyección SQL y la autenticación del personal se sostienen. Los tres huecos encontrados tenían el mismo patrón: el control existía en la interfaz pero no en el servidor. Cerrados en el servidor, con la identidad tomada del token, el sistema pasa de "parece seguro en pantalla" a "rechaza la operación aunque se llame a la API directamente".
