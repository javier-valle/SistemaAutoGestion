# Auditoría integral — AutoGestión (noviembre 2026)

Revisión del proyecto con enfoque de arquitectura y deuda técnica, hecha sobre el
código real del repositorio. Cada hallazgo indica qué se corrigió en esta iteración
y qué queda pendiente, para que el documento no prometa más de lo que hay.

**Alcance revisado:** `frontend/` (14 páginas del panel, 11 del portal, 8 hojas JS),
`backend/src/main/java` (201 archivos), `database/`, `docker-compose.yml`, `nginx.conf`,
`sw.js` y documentación.

---

## 1. Arquitectura general

| Área | Estado | Observación |
| :-- | :-- | :-- |
| Backend | Correcto | Spring Boot 3 en capas (`controller → service → repository`), DTO de entrada/salida separados de las entidades, validación Jakarta y `@RestControllerAdvice` centralizado. |
| Portal del cliente | Correcto | Token propio en `sessionStorage`, cliente API separado (`portal-api.js`) y guardas de sesión distintas del personal. |
| Panel del personal | Mejorado | Token en `localStorage`, permisos por rol duplicados en cliente (`ROLE_PAGES`) y en servidor (`SecurityConfig`); el servidor es la autoridad y el cliente solo oculta rutas. |
| Base de datos | Correcto | 10+ migraciones Flyway versionadas, restricciones e índices añadidos en migraciones posteriores. |
| Frontend | Refactorizado | 6 hojas de estilo encadenadas por página → 2 (`styles.css` base + `admin.css`). |

**Riesgo estructural detectado:** la interfaz acumulaba cinco capas de parches
(`animations`, `redesign`, `polish`, `panels-premium`, `refresh`) cargadas en el
mismo orden en las 14 páginas. Cada cambio visual obligaba a decidir en qué capa
tocaba y a comprobar que ninguna posterior lo pisara.

**Corregido:** las cinco capas se consolidaron en `frontend/css/admin.css`
(secciones 1–5 con el orden de cascada original) y se añadió una sección 6 con el
sistema visual v3. Resultado medido: 6 peticiones CSS → 2 por página; 4 011 líneas
en un solo archivo frente a 3 034 repartidas en cinco. `sw.js` actualiza su lista
de precarga.

---

## 2. Frontend: hallazgos y correcciones

### 2.1 Regresión detectada durante la verificación (corregida)

Al aplicar la capa nueva, `.ag-modal-overlay` quedó con `display: flex` sin
condición. Todos los modales del panel (repuesto usado, nuevo proveedor, etc.)
aparecían abiertos al cargar y bloqueaban la página con su velo.

- **Causa:** la capa anterior definía `display: none` y mostraba con `.show`.
- **Corrección:** `display: none` por defecto y `display: flex` con `.show`,
  `.is-open` u `[open]`.
- **Verificado en navegador:** con el modal cerrado `display: none`; al añadir
  `.show` pasa a `flex` y al retirarlo vuelve a `none`.

### 2.2 Contraste del topbar en tema claro (corregido)

La capa de refresco pintaba `.ag-user-pill-role` con blanco al 45 % porque asumía
un topbar siempre oscuro. Con la superficie clara del sistema v3 el rol del
usuario resultaba ilegible.

- **Corrección:** el topbar, la marca, la píldora de usuario, el buscador y el
  botón de salida toman `--v3-text` / `--v3-text-2`.
- **Verificado:** `color` calculado del rol = `rgb(71, 84, 103)` sobre fondo
  `rgb(247, 248, 250)`.

### 2.3 Duplicación de utilidades de escapado (pendiente, riesgo bajo)

`esc()` existe cuatro veces: `api.js`, `ui-kit.js`, `portal-ui.js` y
`portal-api.js`. Las dos primeras comparten `window.agEscapeHtml`; las del portal
no pueden usarlo porque el portal no carga `api.js`.

- **Decisión:** no se unificó para no acoplar dos arquitecturas que hoy están
  separadas a propósito. Queda como mejora si algún día se unifica el cliente API.

### 2.4 Paneles por rol

Ya existían y se conservaron sin cambios funcionales:

| Rol | Página de inicio | Contenido propio |
| :-- | :-- | :-- |
| ADMIN | `dashboard.html` | Indicadores, alertas de stock, flujo y accesos a todos los módulos. |
| MECÁNICO | `mecanico.html` | Sus OT asignadas, cambio de estado y registro de repuestos usados. |
| RECEPCIONISTA | `recepcionista.html` | Recepciones activas y cotizaciones pendientes/aprobadas. |
| ALMACENERO | `inventario.html` | Catálogo, movimientos, compras, mermas, proveedores y alertas. |

**Verificado:** con sesión de ADMIN, abrir `mecanico.html` redirige a
`acceso_denegado.html`; con rol MECÁNICO la barra lateral solo muestra Órdenes,
Inventario y Tutorial, y el panel carga con su propio contenido.

### 2.5 Accesibilidad

- **Corregido:** enlace «Saltar al contenido» y `id="contenido"` en la zona
  principal, inyectados desde `api.js` para las 14 páginas sin duplicar HTML.
- Ya existían: `aria-label` en navegación y botones, `aria-live` en avisos,
  `prefers-reduced-motion` y foco visible en el portal.
- **Pendiente:** las tablas del panel no usan `scope="col"` en los encabezados.

---

## 3. Backend: hallazgos

| Hallazgo | Evidencia | Estado |
| :-- | :-- | :-- |
| Paginación parcial | `Pageable` en 5 controladores y sus repositorios (clientes, comprobantes, gastos, inventario, usuarios); el resto devuelve listas completas. | Aceptable para el volumen del taller. Documentado, sin cambios. |
| `findAll()` en servicios | 7 usos, en catálogos pequeños (productos, servicios, proveedores). | Sin cambios: el coste es bajo y acotado. |
| Servicios extensos | `PortalService` 502 líneas; `OrdenTrabajoService` 354; `ReporteExportService` 334. | No se refactorizó: son flujos con reglas propias y sin duplicación evidente. Partirlos sin pruebas automáticas en ejecución sería riesgo, no mejora. |
| Manejo de errores | `GlobalExceptionHandler` cubre validación, JSON malformado, conflicto de datos, bloqueo pesimista, acceso denegado y error inesperado con referencia. | Correcto; no se tocó. |
| Validación de entrada | `@SinHtml` + `SinHtmlValidator` en 34 campos de 15 DTO, además de `@Valid`. | Correcto; no se tocó. |

**Limitación de esta auditoría:** no se pudo compilar ni ejecutar la suite del
backend. La máquina no tiene Maven instalado (`mvn: command not found`) ni wrapper
(`backend/mvnw` no existe), y el JDK local es 25 mientras Lombok 1.18.48 no lo
soporta. Por eso **no se modificó código Java en esta iteración**: cualquier
cambio sin compilación sería una promesa sin respaldo.

---

## 4. «Licencias»: funcionalidad inexistente

El encargo pide rediseñar «gestión de licencias» y «visualización y administración
de licencias» en el panel del cliente. **En el repositorio no existe ese módulo:**
no hay tabla, entidad, endpoint ni pantalla con ese nombre (`licencia` solo aparece
en la licencia MIT del design system y en la cabecera de Three.js).

Lo que el portal sí ofrece hoy, y que se conserva intacto:

- `estado.html` — resumen, próxima acción y estado de sus órdenes.
- `historial.html` — visitas entregadas por vehículo.
- `cotizacion.html` — solicitudes y cotizaciones.
- `comprobantes.html` — boletas y facturas con descarga del PDF.
- `cita.html`, `encuesta.html`, `cuenta.html`, `ayuda.html`, `soporte.html`,
  `politicas.html`, `mantenimiento.html`.

No se inventó un módulo de licencias con datos simulados: habría sustituido una
funcionalidad real por una maqueta. Si el negocio necesita licencias (por ejemplo,
licencias de conducir o de funcionamiento), hace falta definir entidad, permisos y
endpoints antes de dibujar la pantalla.

---

## 5. Rediseño visual aplicado

Todo el panel del personal comparte ahora una sola identidad, definida en la
sección 6 de `frontend/css/admin.css`:

- **Tokens propios** (`--v3-*`) para espaciado en base 4, radios, elevación,
  superficies, texto y acento; modo oscuro por `[data-bs-theme="dark"]`.
- **Tipografía** Space Grotesk para títulos e Inter para texto, con escala y
  jerarquía consistentes.
- **Barra superior** fija con desenfoque, píldora de rol y buscador.
- **Menú lateral** agrupado por dominio (Operación, Taller, Caja, Almacén,
  Gestión, Ayuda), con indicador de página activa y estado colapsado persistente.
- **Indicadores** con icono por categoría, hover elevado y cifras tabulares.
- **Secciones y tarjetas** con superficie, borde y sombra coherentes.
- **Tablas** con encabezado fijo, filas alternas, hover y columnas numéricas
  alineadas.
- **Formularios** con foco visible, ayuda, error y estados deshabilitados.
- **Botones, insignias, avisos, pestañas, modales y avisos flotantes** con un
  único lenguaje.
- **Estados vacíos y esqueletos de carga** reutilizables.
- **Responsive:** 4 → 2 → 1 columna, menú lateral como cajón con velo en móvil,
  tablas con desplazamiento propio y modales a pantalla completa en pantallas
  pequeñas. Sin desbordamiento horizontal (`scrollWidth - innerWidth = 0`).
- **Impresión:** se ocultan navegación, avisos y ayudas; las tarjetas no se
  cortan entre páginas.

El portal del cliente mantiene su identidad propia (oscura, acento ámbar) porque
es la cara pública del taller; no se homogeneizó con el panel interno.

---

## 6. Verificación realizada

| Comprobación | Resultado |
| :-- | :-- |
| Servidor estático y rutas | `login=200`, `dashboard=200`, `admin.css=200`, `portal=200` |
| Hojas cargadas por página | `styles.css` + `admin.css` (antes 6) |
| Balance de llaves de `admin.css` | 0 (sin bloques abiertos) |
| Sintaxis de `api.js` | `node --check` sin errores |
| Modales | Cerrados por defecto; abren con `.show` |
| Permisos | ADMIN en panel de mecánico → `acceso_denegado.html` |
| Menú por rol | MECÁNICO ve solo sus tres entradas |
| Responsive | 1440 y 390 px sin desbordamiento; cajón lateral abre y cierra |
| Temas | Claro y oscuro con contraste correcto en topbar y tarjetas |

Esa tabla corresponde a la revisión puramente visual. La validación con el stack
completo (PostgreSQL, Flyway, API y Nginx) se hizo después y está en la sección 8.
Sigue **sin verificar** la prueba en Safari y Firefox: solo se usó Chromium.

---

## 7. Documentación y entregables actualizados

| Documento | Cambio |
| :-- | :-- |
| `README.md` | Árbol de carpetas corregido (una sola hoja para el panel) y sección nueva «Sistema visual del panel» con tokens, componentes, responsive y accesibilidad. |
| `CHANGELOG.md` | Entrada 2.22.0 y fila en la tabla de versiones; se documentan las dos regresiones corregidas y lo que no se verificó. |
| `docs/GUIA_DESARROLLO.md` | Sección 8 nueva: cómo se organizan los estilos, reglas para tocarlos (tokens, no renombrar HTML, modales, caché y `sw.js`). |
| `docs/MANUAL_USUARIO.md` | Versión del documento 2.3; menú actualizado con Comentarios y los paneles por rol; nueva sección de navegación con teclado y enlace de salto. |
| `docs/AUDITORIA_SEGURIDAD.md` | Las pruebas heredadas dejan de figurar como pendientes: se ejecutaron y están en verde. |
| `docs/README.md` | Tabla sin enlaces muertos, rutas de los informes y proceso real de generación de PDF y Word. |
| `docs/herramientas/md2pdf.py` | Genera los PDF desde el Markdown con reportlab (portada, encabezado, tablas, código e imágenes). |
| `docs/herramientas/actualizar_docx.py` | Añade las novedades a los dos `.docx` sin reescribir portada, índice ni imágenes existentes. |

Los tres PDF se regeneraron desde su fuente: `Manual_Usuario_AutoGestion.pdf`
(26 páginas, 8 imágenes), `Auditoria_Seguridad_AutoGestion.pdf` (7 páginas) y
`Auditoria_Integral_AutoGestion.pdf` (7 páginas tras añadir la sección 8). Los dos `.docx` conservan su
contenido y suman el capítulo de novedades (manual) y la sección de auditoría y
rediseño (avance), con sus capturas.

## 8. Validación en ejecución (stack completo)

Ejecutada con Docker: PostgreSQL 16, backend Spring Boot y Nginx.

### 8.1 Migraciones

| Comprobación | Resultado |
| :-- | :-- |
| `flyway_schema_history` | No existía: base vacía |
| Validación | `Successfully validated 12 migrations` |
| Aplicación | `V1`–`V12` en 0,58 s → `now at version v12` |
| Avisos de `V2` | `column ... already exists, skipping`: guardas idempotentes del script, no errores |

### 8.2 Suite del backend

`mvn -B test` ejecutado en contenedor `maven:3.9-eclipse-temurin-21` sobre
`backend/` con el perfil `test` (H2): **160 pruebas, 0 fallos, 0 errores,
BUILD SUCCESS**. Incluye `SecurityIT`, `ErrorHandlingSecurityTest`,
`SinHtmlValidatorTest`, `ReportePdfGeneratorTest` y `TicketPdfTest`.

Las dos clases de seguridad estaban en rojo porque las pruebas estaban mal
construidas, no porque el sistema fallara:

| Prueba | Defecto original | Corrección |
| :-- | :-- | :-- |
| `SecurityIT` | Token del portal firmado a mano y con `Bearer` duplicado (`Bearer Bearer Bearer cli-5-rol`); comprobante sin `codigo_sunat`; token de personal para un cliente sin usuario | Token real con `PortalTokenService` (`c:<id>`, `tipo=CLIENTE`), comprobante fiscal completo y verificación de IDOR en el endpoint del portal |
| `ErrorHandlingSecurityTest` | Llamaba a `/api/test/internal-error`, que no existe, y sin sesión | Valida `400` (JSON malformado), `404`, `405` y que el `500` no filtre excepción, mensaje ni cadena JDBC |

### 8.3 Defectos encontrados y corregidos

1. **Rutas y métodos inexistentes respondían `500`.** El manejador genérico
   capturaba `NoResourceFoundException` y `HttpRequestMethodNotSupportedException`.
   Ahora `404` y `405` con JSON explicado, sin stacktrace en el log.
2. **`api.js` esquivaba Nginx en `localhost:5501`** (llamaba a `:8080`), lo que
   rompía el login del navegador y anulaba el límite de intentos del proxy.
   Ahora siempre `/api` salvo páginas abiertas como `file://`.
3. **Indicadores del dashboard en `--`** cuando la pestaña está en segundo plano,
   porque `requestAnimationFrame` queda pausado. Ahora se escribe el valor final.

### 8.4 Pruebas funcionales contra PostgreSQL

| Prueba | Resultado |
| :-- | :-- |
| Login de los cuatro roles | `200` en ADMIN, MECÁNICO, RECEPCIONISTA y ALMACENERO |
| Permisos cruzados | `403` en mecánico→usuarios, mecánico→pagos, recepción→gastos, almacén→lista de mecánicos |
| Rechazo de HTML | `<img src=x onerror=…>` → `400`; «José Núñez & Hijos S.A.C.» → `200` |
| Cierre de sesión | Token válido `200` → tras logout `401` |
| Exportaciones | Consolidado PDF `%PDF` (11,6 KB) y Excel `PK` (12,5 KB) |
| Portal público | `/` `200`, API de información con datos reales del taller |
| Páginas con datos | Clientes 6 filas, Inventario 12 productos, Reportes con S/ 1 920 cobrados y S/ 10 065 de inventario |
| Consola del navegador | Sin errores en dashboard, clientes, inventario y reportes |

**Nota de entorno:** había tres contenedores detenidos de un proyecto anterior
con los mismos nombres (`autogestion_*`); se retiraron los contenedores, sus
volúmenes se conservaron y el proyecto nuevo creó su propio volumen, lo que
permitió probar las migraciones desde una base vacía.

---

**Nota sobre las pruebas heredadas:** `SecurityIT` y `ErrorHandlingSecurityTest`
ya se ejecutaron con Maven en contenedor y están en verde (sección 8.2). No hubo
que relajar ninguna comprobación: las pruebas estaban mal construidas y se
corrigieron para verificar el comportamiento real del sistema.
