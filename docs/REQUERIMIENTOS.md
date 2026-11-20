# Requerimientos — AutoGestión

| Campo | Detalle |
| :-- | :-- |
| **Proyecto** | AutoGestión: sistema de gestión de servicios e inventario para taller mecánico |
| **Curso** | Curso Integrador I: Sistemas Software — Sección 26318 |
| **Documento** | Especificación de requerimientos funcionales y no funcionales |
| **Versión** | 1.0 — noviembre de 2026 |
| **Base** | Producto construido, versión 2.24.0 |

> Todos los requerimientos se contrastaron con el código: los endpoints existen en los 21
> controladores del backend y las pruebas citadas existen en las 36 clases de prueba. Lo que
> el sistema todavía no hace figura en la sección 5, no como requerimiento cumplido.

---

## 1. Actores

| Actor | Descripción | Acceso |
| :-- | :-- | :-- |
| Administrador | Dueño o encargado del taller; ve todo y administra el equipo | Panel con todos los módulos |
| Recepcionista | Atiende al cliente, registra el ingreso, cotiza y cobra | Panel sin gastos ni equipo |
| Mecánico | Diagnostica y ejecuta las órdenes que tiene asignadas | Panel limitado a sus órdenes |
| Almacenero | Controla productos, compras, mermas y proveedores | Panel de inventario |
| Cliente del taller | Dueño del vehículo; consulta sin usuario del sistema | Portal público |
| Docente evaluador | Revisa el expediente y la demo | Lectura de documentación |

La autorización se aplica con `@RolesAllowed` en cada controlador y se refuerza con
`JwtAuthFilter`. La matriz completa está en [permisos.md](permisos.md).

---

## 2. Requerimientos funcionales

### 2.1 Módulo 1 — Autenticación y seguridad

| Código | Requerimiento | Prioridad |
| :-- | :-- | :--: |
| RF-01 | El sistema debe permitir iniciar sesión con correo y contraseña, y devolver un token JWT con el rol del usuario | Alta |
| RF-02 | El sistema debe cerrar la sesión invalidando el token emitido, no solo borrándolo en el navegador | Alta |
| RF-03 | El sistema debe rechazar con 401 toda petición sin token o con token inválido, expirado o revocado | Alta |
| RF-04 | El administrador debe poder restablecer la contraseña de un integrante del equipo | Alta |
| RF-05 | El sistema debe limitar los intentos fallidos de inicio de sesión y de consulta de documento | Alta |
| RF-06 | El sistema debe registrar quién ejecutó cada operación sensible y cuándo | Media |

### 2.2 Módulo 2 — Clientes y vehículos

| Código | Requerimiento | Prioridad |
| :-- | :-- | :--: |
| RF-07 | El sistema debe registrar un cliente con documento validado (DNI de 8 dígitos o RUC con dígito verificador) | Alta |
| RF-08 | El sistema debe buscar clientes por documento, nombre o teléfono | Alta |
| RF-09 | El sistema debe permitir editar los datos de contacto del cliente | Media |
| RF-10 | El sistema debe permitir desactivar y reactivar un cliente sin borrar su historial | Media |
| RF-11 | El sistema debe listar los vehículos de un cliente y registrar vehículos nuevos | Alta |
| RF-12 | El sistema debe mostrar el resumen del cliente: vehículos, órdenes y comprobantes | Media |

### 2.3 Módulo 3 — Recepción y diagnóstico

| Código | Requerimiento | Prioridad |
| :-- | :-- | :--: |
| RF-13 | El sistema debe registrar una recepción completa en cuatro pasos: cliente, vehículo, problema y diagnóstico inicial | Alta |
| RF-14 | El sistema debe impedir que se registre una recepción sin cliente y vehículo identificados | Alta |
| RF-15 | El sistema debe permitir consultar una recepción por su identificador con todo su detalle | Alta |
| RF-16 | El sistema debe registrar el diagnóstico del mecánico asociado a la recepción | Alta |
| RF-17 | El sistema debe permitir avanzar el estado de la recepción y reflejarlo en el listado | Media |

### 2.4 Módulo 4 — Cotización

| Código | Requerimiento | Prioridad |
| :-- | :-- | :--: |
| RF-18 | El sistema debe crear una cotización completa con servicios y repuestos en una sola operación | Alta |
| RF-19 | El sistema debe calcular subtotal, IGV y total de la cotización en el servidor | Alta |
| RF-20 | El sistema debe registrar la aprobación de la cotización por el recepcionista o el cliente | Alta |
| RF-21 | El sistema debe registrar el rechazo de la cotización con su motivo | Alta |
| RF-22 | El sistema debe mantener una sola cotización vigente por recepción | Media |
| RF-23 | El sistema debe listar los servicios y los repuestos de una cotización | Media |
| RF-24 | El sistema debe permitir al cliente solicitar una cotización desde el portal y al taller atenderla o rechazarla | Media |

### 2.5 Módulo 5 — Órdenes de trabajo

| Código | Requerimiento | Prioridad |
| :-- | :-- | :--: |
| RF-25 | El sistema debe crear la orden de trabajo desde una cotización aprobada, con su detalle completo | Alta |
| RF-26 | El sistema debe permitir avanzar el estado de la orden de trabajo siguiendo una secuencia válida | Alta |
| RF-27 | El sistema debe permitir asignar o reasignar la orden a un mecánico | Alta |
| RF-28 | El mecánico debe ver únicamente las órdenes que tiene asignadas | Alta |
| RF-29 | El sistema debe registrar los repuestos usados en la orden y descontarlos del inventario | Alta |
| RF-30 | El sistema debe mostrar el comprobante asociado a una orden de trabajo, si existe | Media |

### 2.6 Módulo 6 — Inventario y proveedores

| Código | Requerimiento | Prioridad |
| :-- | :-- | :--: |
| RF-31 | El almacenero debe poder registrar un producto con código, precio, stock y stock mínimo | Alta |
| RF-32 | El sistema debe permitir editar los datos y el stock mínimo de un producto | Alta |
| RF-33 | El sistema debe registrar movimientos de entrada, salida, ajuste y merma con su motivo | Alta |
| RF-34 | El sistema debe listar los productos cuyo stock está en el mínimo o por debajo | Alta |
| RF-35 | El sistema debe mostrar el kardex de un producto con sus movimientos en orden | Media |
| RF-36 | El sistema debe administrar proveedores activos y asociarlos a las compras | Media |

### 2.7 Módulo 7 — Cobro, comprobantes y entrega

| Código | Requerimiento | Prioridad |
| :-- | :-- | :--: |
| RF-37 | El sistema debe calcular el monto a cobrar de una orden terminada, con servicios y repuestos | Alta |
| RF-38 | El sistema debe registrar el pago con su método y forma de pago | Alta |
| RF-39 | El sistema debe emitir boleta o factura con serie y correlativo propio del tipo de comprobante | Alta |
| RF-40 | El sistema debe generar el comprobante en PDF con código QR de verificación | Alta |
| RF-41 | El sistema debe permitir anular un comprobante dejando rastro y sin reutilizar su correlativo | Alta |
| RF-42 | El sistema debe registrar la entrega del vehículo con fecha, receptor y observaciones | Alta |

### 2.8 Módulo 8 — Portal del cliente

| Código | Requerimiento | Prioridad |
| :-- | :-- | :--: |
| RF-43 | El cliente debe consultar el estado de su vehículo con documento y placa, sin crear cuenta | Alta |
| RF-44 | El cliente debe registrarse con un código de verificación y ver su historial completo | Alta |
| RF-45 | El cliente debe aprobar o rechazar una cotización desde el portal | Alta |
| RF-46 | El cliente debe descargar sus comprobantes en PDF y consultar sus cotizaciones | Alta |
| RF-47 | El cliente debe solicitar una cita, responder la encuesta de satisfacción y pedir soporte | Media |

### 2.9 Módulo 9 — Reportes y administración

| Código | Requerimiento | Prioridad |
| :-- | :-- | :--: |
| RF-48 | El sistema debe mostrar indicadores, ingresos, clientes por día, servicios más pedidos y rendimiento de mecánicos | Alta |
| RF-49 | El sistema debe exportar los reportes a CSV y a Excel respetando el rol del usuario | Alta |
| RF-50 | El administrador debe gestionar el equipo, los gastos por categoría y el padrón de RUC | Media |

> **Nota de numeración.** La enumeración quedó en RF-50 porque el módulo 9 se separó en tres
> requerimientos: reportes, exportación y administración. El alcance no cambió: se separaron
> para que cada uno tenga una prueba y un rol propios.

---

## 3. Requerimientos no funcionales

| Código | Categoría | Requerimiento | Cómo se comprueba |
| :-- | :-- | :-- | :-- |
| RNF-01 | Rendimiento | Una consulta de listado debe responder en menos de 2 segundos con los datos de demostración | Medición sobre el stack local |
| RNF-02 | Rendimiento | La exportación de un reporte mensual debe completarse en menos de 10 segundos | Prueba con el mes completo |
| RNF-03 | Disponibilidad | Los tres contenedores deben levantarse con un comando y conservar los datos entre reinicios | `docker compose up -d` y reinicio |
| RNF-04 | Seguridad | Todo el tráfico debe viajar por HTTPS en producción y las cabeceras de seguridad deben estar presentes | Revisión de cabeceras |
| RNF-05 | Seguridad | Las contraseñas deben almacenarse con BCrypt, nunca en texto plano | Revisión de la entidad y del servicio |
| RNF-06 | Seguridad | El token debe poder revocarse antes de su expiración natural | Cerrar sesión y reintentar con el token anterior |
| RNF-07 | Seguridad | Toda entrada debe validarse en el servidor; el HTML se rechaza en los campos de texto libre | Suite de validación |
| RNF-08 | Seguridad | Los límites de intentos deben impedir la enumeración de documentos | Prueba de ráfaga sobre la consulta |
| RNF-09 | Privacidad | El sistema debe publicar su política de privacidad y registrar el consentimiento del cliente | Página de políticas y tabla de consentimiento |
| RNF-10 | Usabilidad | Un recepcionista sin entrenamiento previo debe registrar una recepción en menos de 2 minutos | Prueba con usuario nuevo |
| RNF-11 | Compatibilidad | El panel debe funcionar en Chrome, Edge y Firefox actuales; el portal en móvil | Revisión en navegadores |
| RNF-12 | Mantenibilidad | El código debe respetar capas controlador, servicio y repositorio, sin lógica de negocio en el controlador | Revisión de los 21 controladores |
| RNF-13 | Portabilidad | El despliegue no debe depender de un sistema operativo específico | Docker Compose |
| RNF-14 | Respaldo | Debe existir un procedimiento de respaldo y restauración de la base de datos | Procedimiento documentado y probado |

---

## 4. Trazabilidad

Cada requerimiento funcional se contrasta con el endpoint que lo implementa, la prueba que lo
cubre y la pantalla donde se usa. Los nombres de endpoint son los reales del código.

| RF | Endpoint | Prueba | Pantalla |
| :-- | :-- | :-- | :-- |
| RF-01 | `POST /api/auth/login` | `SecurityIT` | `index.html` |
| RF-02 | `POST /api/auth/logout` | `SecurityIT` | `dashboard.html` |
| RF-03 | Filtro `JwtAuthFilter` en toda la API | `SecurityIT`, `ErrorHandlingSecurityTest` | Todas |
| RF-04 | `POST /api/usuarios/{id}/restablecer-clave` | `UsuarioServiceTest` | `equipo.html` |
| RF-05 | `ConsultaDocumentoRateLimit` | `ConsultaDocumentoRateLimitTest` | Login y portal |
| RF-06 | Campos de auditoría en las entidades | `SchemaSmokeTest` | Varias |
| RF-07 | `POST /api/recepciones/completa` (cliente nuevo) | `ClienteServiceTest`, `DocumentoValidatorTest` | `recepcion.html` |
| RF-08 | `GET /api/clientes/buscar` | `ClienteServiceTest` | `clientes.html` |
| RF-09 | `PUT /api/clientes/{id}` | `ClienteServiceTest` | `clientes.html` |
| RF-10 | `PATCH /api/clientes/{id}/activo` | `ClienteServiceTest` | `clientes.html` |
| RF-11 | `GET /api/clientes/{id}/vehiculos` | `ClienteServiceTest` | `clientes.html` |
| RF-12 | `GET /api/clientes/{id}/resumen` | `ClienteServiceTest` | `clientes.html` |
| RF-13 | `POST /api/recepciones/completa` | `RecepcionServiceTest` | `recepcion.html` |
| RF-14 | Validación en `RecepcionService` | `RecepcionServiceTest` | `recepcion.html` |
| RF-15 | `GET /api/recepciones/{id}` | `RecepcionServiceTest` | `recepcionista.html` |
| RF-16 | `GET /api/diagnosticos/recepcion/{id}` | `RecepcionServiceTest` | `mecanico.html` |
| RF-17 | Estados de `EstadoRecepcion` | `RecepcionServiceTest` | `recepcionista.html` |
| RF-18 | `POST /api/cotizaciones/completa` | `CotizacionServiceTest` | `cotizacion.html` |
| RF-19 | Cálculo en `CotizacionService` | `CotizacionServiceTest` | `cotizacion.html` |
| RF-20 | `PUT /api/cotizaciones/{id}/aprobar` | `CotizacionServiceTest`, `CotizacionPortalTest` | `cotizacion.html` |
| RF-21 | `PUT /api/cotizaciones/{id}/rechazar` | `CotizacionServiceTest` | `cotizacion.html` |
| RF-22 | Migración `V10__cotizacion_vigente_unica.sql` | `SchemaSmokeTest` | `cotizacion.html` |
| RF-23 | `GET /api/cotizaciones/{id}/servicios` y `/productos` | `CotizacionServiceTest` | `cotizacion.html` |
| RF-24 | `PUT /api/solicitudes-cotizacion/{id}/atender` | `SolicitudCotizacionServiceTest` | `cotizacion.html`, portal |
| RF-25 | `POST /api/ordenes-trabajo/completa` | `OrdenTrabajoServiceTest` | `orden_trabajo.html` |
| RF-26 | `PUT /api/ordenes-trabajo/{id}/estado` | `OrdenTrabajoServiceTest` | `orden_trabajo.html` |
| RF-27 | `PUT /api/ordenes-trabajo/{id}/mecanico` | `OrdenTrabajoServiceTest` | `orden_trabajo.html` |
| RF-28 | `GET /api/ordenes-trabajo/mecanico/{id}` | `OrdenTrabajoServiceTest` | `mecanico.html` |
| RF-29 | `POST /api/ordenes-trabajo/{id}/productos-usados` | `OrdenTrabajoServiceTest`, `InventarioServiceTest` | `mecanico.html` |
| RF-30 | `GET /api/ordenes-trabajo/{id}/comprobante` | `ComprobanteListadoTest` | `orden_trabajo.html` |
| RF-31 | `POST /api/productos` | `InventarioServiceTest` | `inventario.html` |
| RF-32 | `PUT /api/productos/{id}` | `InventarioServiceTest` | `inventario.html` |
| RF-33 | `POST /api/inventario/movimientos` | `InventarioServiceTest` | `inventario.html` |
| RF-34 | `GET /api/inventario/alertas` | `InventarioServiceTest` | `inventario.html` |
| RF-35 | `GET /api/reportes/inventario/kardex/{id}` | `ReporteServiceTest` | `reportes.html` |
| RF-36 | `GET /api/proveedores/activos`, `PUT /api/proveedores/{id}` | `InventarioServiceTest` | `inventario.html` |
| RF-37 | `GET /api/ordenes-trabajo/{id}/monto` | `PagoEntregaServiceTest` | `pago_entrega.html` |
| RF-38 | `POST /api/pagos` | `PagoEntregaServiceTest` | `pago_entrega.html` |
| RF-39 | `POST /api/pago-entrega/completa` | `PagoEntregaServiceTest`, `ComprobanteServiceTest` | `pago_entrega.html` |
| RF-40 | `GET /api/comprobantes/{id}/pdf` | `TicketPdfTest`, `ComprobanteServiceTest` | `pago_entrega.html`, portal |
| RF-41 | `POST /api/comprobantes/{id}/anular` | `ComprobanteServiceTest` | `pago_entrega.html` |
| RF-42 | `POST /api/entregas/{ordenTrabajoId}` | `PagoEntregaServiceTest` | `pago_entrega.html` |
| RF-43 | `POST /api/public/portal/identificar` | `PortalServiceTest`, `PortalContextTest` | `estado.html` |
| RF-44 | `POST /api/public/portal/registro`, `GET /api/portal/historial` | `PortalServiceTest` | `cuenta.html`, `historial.html` |
| RF-45 | `POST /api/portal/cotizaciones/{id}/aprobar` y `/rechazar` | `CotizacionPortalTest` | `cotizacion.html` (portal) |
| RF-46 | `GET /api/portal/comprobantes/{id}/pdf` | `PortalServiceTest` | `comprobantes.html` |
| RF-47 | `POST /api/public/portal/registro`, `EncuestaController` | `EncuestaServiceTest` | `cita.html`, `encuesta.html`, `soporte.html` |
| RF-48 | `GET /api/reportes/indicadores` y derivados | `ReporteServiceTest`, `ReporteControllerSecurityTest` | `reportes.html` |
| RF-49 | `GET /api/reportes/clientes-por-dia/export` | `ReporteExportControllerTest`, `ReporteExportServiceTest` | `reportes.html` |
| RF-50 | `UsuarioController`, `GastoController`, `PadronRucController` | `UsuarioServiceTest`, `ReporteServiceTest` | `equipo.html`, `reportes.html` |

## 5. Fuera de alcance

Estos puntos se pidieron o se discutieron y quedaron explícitamente fuera. No son
requerimientos incumplidos: son decisiones de alcance registradas en el Charter.

| Punto | Motivo |
| :-- | :-- |
| Facturación electrónica ante SUNAT | Requiere certificado digital y homologación; el sistema emite el comprobante interno |
| Aplicación móvil nativa | El portal es web y responsive; una app no agrega valor en esta etapa |
| Pasarela de pago en línea | El taller cobra en caja; el sistema registra el pago, no lo procesa |
| Multi-sucursal y multi-empresa | El modelo actual asume un taller; cambiarlo afecta todo el esquema |
| Contabilidad, planillas y tesorería | Son sistemas distintos; el sistema registra gastos, no contabilidad formal |
| Lectura de código de barras | Requiere hardware; el registro es manual |
| Notificaciones por WhatsApp automáticas | Hoy se comparte el enlace; la API de WhatsApp Business tiene costo y trámite |

## 6. Supuestos y dependencias externas

| Dependencia | Uso | Si falla |
| :-- | :-- | :-- |
| Padrón reducido de SUNAT | Validar RUC y razón social sin conexión | Se carga desde el archivo publicado; el sistema mantiene el padrón local |
| Servicios de consulta de DNI | Rellenar nombres al registrar | Hay varias fuentes y modo manual; la recepción no se bloquea |
| Navegador del cliente | Acceso al portal | No hay alternativa: el portal es web por decisión de alcance |
| Docker en el servidor | Despliegue | Se puede desplegar con Java y Nginx instalados a mano, documentado en la guía |

---

## Anexo A. Figuras

Los gráficos son los mismos del expediente del Avance de Proyecto Final 3 y se incluyen aquí
porque cada bloque de requerimientos se apoya en uno: el modelo de datos define las entidades
que los RF registran, la arquitectura fija dónde se aplican los RNF de seguridad y el flujo
muestra el orden real de los módulos.

![Figura A.1. Modelo de datos del núcleo operativo, elaborado desde las migraciones Flyway V1 a V12](evidencia/anexo-c1-modelo-datos.png)

Las entidades de esta figura son las que los módulos 2 a 7 escriben: cliente, vehículo,
recepción, diagnóstico, cotización, orden de trabajo, comprobante y pago. Un requerimiento que
pida un dato que no está en el modelo no se puede cumplir sin una migración nueva.

![Figura A.2. Arquitectura por capas con el patrón Strategy de ProveedorDocumento y la seguridad transversal](evidencia/anexo-c2-arquitectura.png)

Los RNF de seguridad y mantenibilidad se cumplen en esta separación: el controlador no tiene
reglas, el servicio calcula y el repositorio consulta. El filtro JWT y `@RolesAllowed` actúan
antes de llegar al controlador.

![Figura A.3. Flujo del proceso central en BPMN simplificado, con el rol que ejecuta cada actividad](evidencia/anexo-c4-proceso.png)

El flujo ordena los módulos: no existe cotización sin recepción ni comprobante sin orden de
trabajo terminada. Cada actividad del diagrama corresponde a un requerimiento de la sección 2.
