# Plan de pruebas — AutoGestión

| Campo | Detalle |
| :-- | :-- |
| **Documento** | Plan de pruebas de software y de seguridad |
| **Curso** | Curso Integrador I: Sistemas Software — Sección 26318 |
| **Versión** | 1.0 — noviembre de 2026 |
| **Base** | Suite del repositorio: 36 clases, 160 pruebas en verde |

---

## 1. Objetivo

Comprobar que el sistema hace lo que dicen los requerimientos, que falla de forma controlada
cuando recibe datos incorrectos o peticiones sin permiso, y que el despliegue se puede
verificar sin mirar el código.

El plan no busca cobertura total: busca cubrir el flujo que el taller usa todos los días y los
cinco controles de seguridad que, si fallan, exponen datos de clientes.

## 2. Alcance

| Se prueba | No se prueba en esta etapa |
| :-- | :-- |
| Reglas de negocio de los servicios | Carga con cientos de usuarios concurrentes |
| Seguridad de los endpoints (rol, token, origen) | Compatibilidad con navegadores antiguos |
| Generación de PDF y Excel | Pruebas de penetración formales |
| Esquema de base de datos y migraciones | Recuperación ante desastre del proveedor |
| Despliegue con contenedores y cabeceras | Aplicación móvil (no existe) |

## 3. Estrategia por niveles

| Nivel | Qué comprueba | Herramienta | Dónde vive |
| :-- | :-- | :-- | :-- |
| Unitario | Una regla aislada: cálculo de totales, validación de documento, numeración a letras | JUnit 5 y Mockito | `backend/src/test/java/com/autogestion/service` y `util` |
| Integración | Varias capas juntas: controlador, servicio y repositorio con contexto de Spring | Spring Boot Test | Clases que terminan en `IT` o `Test` de paquete raíz |
| Seguridad | Que el endpoint rechace lo que debe rechazar | MockMvc y pruebas de filtro | `security/` y `*SecurityTest` |
| Esquema | Que las migraciones Flyway creen el esquema esperado | `SchemaSmokeTest` | Paquete raíz |
| Humo del despliegue | Que el sistema arriba responda y no exponga de más | Script bash con curl | `docs/herramientas/smoke-despliegue.sh` |
| Manual | Que el flujo completo se pueda recorrer con las credenciales demo | Guion de sesión | Este documento, sección 8 |

## 4. Inventario de la suite

Resultado de la última ejecución completa: **160 pruebas, 0 fallos, 0 errores, 0 omitidas**.

| Clase | Pruebas | Qué cubre |
| :-- | --: | :-- |
| `SecurityIT` | Integración | Autenticación, roles y acceso a endpoints protegidos |
| `ErrorHandlingSecurityTest` | Seguridad | Respuestas de error sin filtrar detalles internos |
| `SinHtmlValidatorTest` | Validación | Rechazo de HTML en campos de texto libre |
| `SchemaSmokeTest` | 1 | Esquema creado por las migraciones |
| `ComprobanteListadoTest` | 3 | Listado y consulta de comprobantes |
| `PortalContextTest` | 1 | Contexto del portal del cliente |
| `DniPeruProviderTest` | 7 | Proveedor de consulta de DNI |
| `OpenRucProviderTest` | 6 | Proveedor de consulta de RUC |
| `ScrallDniProviderTest` | 4 | Proveedor alterno de DNI |
| `SunatDniProviderTest` | 6 | Consulta contra padrón de SUNAT |
| `ReporteControllerSecurityTest` | 3 | Roles por pestaña de reportes |
| `ReporteExportControllerTest` | 2 | Exportación CSV y Excel por HTTP |
| `ReporteFlujoIT` | 1 | Flujo completo de reportes |
| `ClienteServiceTest` | 4 | Registro, búsqueda, edición y activación |
| `ComprobanteServiceTest` | 3 | Emisión, correlativo y anulación |
| `ConsultaDocumentoRateLimitTest` | 3 | Límite de intentos y bloqueo |
| `ConsultaDocumentoServiceTest` | 8 | Validación y caché de documentos |
| `CotizacionPortalTest` | 3 | Aprobación desde el portal |
| `CotizacionServiceTest` | 3 | Creación, totales y estado |
| `EncuestaServiceTest` | 2 | Registro de encuesta |
| `InventarioServiceTest` | 6 | Productos, movimientos y alertas |
| `OrdenTrabajoServiceTest` | 6 | Creación, estados, mecánico y repuestos |
| `PagoEntregaServiceTest` | 8 | Monto, pago, comprobante y entrega |
| `PortalServiceTest` | 11 | Identificación, registro, historial y sesión |
| `RecepcionServiceTest` | 7 | Recepción completa y validaciones |
| `ReporteExportServiceTest` | 3 | Generación de archivos de exportación |
| `ReporteServiceTest` | 2 | Agregados de indicadores |
| `SolicitudCotizacionServiceTest` | 5 | Atender y rechazar solicitudes |
| `UsuarioServiceTest` | 7 | Alta, roles, clave y activación |
| `DocumentoValidatorTest` | 8 | DNI de 8 dígitos y RUC con dígito verificador |
| `NumeroALetrasTest` | 2 | Monto en letras del comprobante |
| `RangosTest` | 4 | Series y correlativos por tipo |
| `ReporteExcelGeneratorTest` | 2 | Archivo Excel bien formado |
| `ReportePdfGeneratorTest` | 1 | PDF de reporte |
| `TicketPdfTest` | 8 | PDF del comprobante con QR |
| `TestSecurityController` | Apoyo | Controlador auxiliar, no es un caso de prueba |

La última corrida completa quedó registrada en `docs/evidencia/mvn-test-completo.txt` y
resumida en `docs/evidencia/mvn-test-resumen.txt`: **160 pruebas, 0 fallos, 0 errores,
0 omitidas**, incluidas `SecurityIT` (8), `ErrorHandlingSecurityTest` (4) y
`SinHtmlValidatorTest` (5).

## 5. Casos de prueba del flujo principal

| ID | Caso | Datos | Resultado esperado |
| :-- | :-- | :-- | :-- |
| CP-01 | Iniciar sesión con credenciales válidas | `admin@sanmartin.pe` | 200 y token con rol ADMIN |
| CP-02 | Iniciar sesión con contraseña incorrecta | Correo válido, clave falsa | 401 sin revelar cuál campo falló |
| CP-03 | Llamar a la API sin token | `GET /api/clientes/buscar` | 401 |
| CP-04 | Llamar con token manipulado | Token con firma alterada | 401 |
| CP-05 | Cerrar sesión y reutilizar el token | Login, logout, reintento | 401 por revocación |
| CP-06 | Registrar recepción completa | Cliente nuevo, vehículo nuevo, problema | Recepción creada con los cuatro pasos |
| CP-07 | Registrar recepción sin vehículo | Solo cliente | 400 con mensaje del campo faltante |
| CP-08 | Crear cotización con servicio y repuesto | Servicio de 120 y repuesto de 80 | Subtotal 200, IGV 36, total 236 |
| CP-09 | Aprobar cotización | Cotización pendiente | Estado aprobada y una sola vigente |
| CP-10 | Crear segunda cotización vigente | Recepción ya cotizada | Rechazo por regla de vigente única |
| CP-11 | Crear orden de trabajo desde cotización | Cotización aprobada | Orden creada con el detalle |
| CP-12 | Asignar orden a mecánico | Orden sin mecánico | Mecánico asignado y visible en su lista |
| CP-13 | Mecánico consulta órdenes de otro | Token de mecánico 2 | Solo ve las propias |
| CP-14 | Consumir repuesto en la orden | Producto con stock 10, consumo 3 | Stock 7 y movimiento registrado |
| CP-15 | Consumir más que el stock | Stock 2, consumo 5 | Rechazo, sin movimiento |
| CP-16 | Emitir boleta | Orden terminada | Comprobante con serie y correlativo siguiente |
| CP-17 | Emitir segunda boleta | Misma orden | Correlativo siguiente, sin repetir |
| CP-18 | Anular comprobante | Comprobante emitido | Estado anulado y correlativo no reutilizado |
| CP-19 | Descargar PDF del comprobante | Comprobante emitido | PDF con QR y monto en letras |
| CP-20 | Registrar pago y entrega | Orden terminada | Pago y entrega con fecha y receptor |
| CP-21 | Cliente consulta estado sin cuenta | Documento y placa correctos | Estado de la orden, sin datos de otros |
| CP-22 | Cliente consulta con placa de otro | Documento propio, placa ajena | Sin resultados, no error que confirme la placa |
| CP-23 | Cliente aprueba cotización | Sesión del portal | Estado aprobada por el cliente |
| CP-24 | Consulta masiva de documentos | Ráfaga de peticiones | Bloqueo por límite, sin enumerar |
| CP-25 | Exportar reporte de clientes | Sesión ADMIN | Archivo CSV y Excel con el periodo |
| CP-26 | Exportar sin rol | Sesión de mecánico | 403 |
| CP-27 | Enviar JSON inválido | Cuerpo mal formado | 400 sin traza de pila |
| CP-28 | Enviar cuerpo de 12 MB | Petición sobredimensionada | 413 |
| CP-29 | Petición desde origen ajeno | Cabecera Origin de otro dominio | 403 y sin cabecera de CORS |
| CP-30 | Consultar Actuator sin token | `GET /api/actuator/health` | 401 |

## 6. Pruebas de seguridad

Cinco controles, cada uno con su comprobación:

| Control | Qué se verificó | Resultado |
| :-- | :-- | :-- |
| Autenticación | Sin token 401; token falso 401; login 200 | Correcto |
| Autorización por rol | Mecánico no accede a gastos, equipo ni exportación | Correcto |
| Revocación de sesión | Token anterior deja de servir tras logout | Correcto |
| Exposición de Actuator | `health`, `info`, `env`, `beans`, `prometheus` responden 401 | Correcto |
| CORS y cabeceras | Origen ajeno sin cabecera de permiso y preflight 403 | Correcto |

Además se comprobó el manejo de errores: JSON inválido devuelve 400 sin trazas, cuerpo
sobredimensionado devuelve 413 y el método no permitido devuelve 405.

Hallazgos abiertos y su tratamiento están en la sección 9 del informe de
[DESPLIEGUE.md](DESPLIEGUE.md).

## 7. Prueba de humo del despliegue

```bash
bash docs/herramientas/smoke-despliegue.sh
```

22 comprobaciones de solo lectura sobre el stack levantado: disponibilidad de los tres
servicios, cabeceras de seguridad, autenticación, exposición de Actuator, CORS y límites de
tamaño. Devuelve código 1 si algo falla, para poder usarlo en una rutina automática.

Última ejecución: **22 ok, 0 fallos**.

## 8. Guion de prueba manual

Se ejecuta con el stack arriba y las credenciales de demostración. Dura unos 15 minutos.

| Paso | Acción | Se considera bien si |
| :--: | :-- | :-- |
| 1 | Entrar como recepcionista | El menú no muestra gastos ni equipo |
| 2 | Registrar un cliente con DNI de 8 dígitos | El documento se acepta y el nombre se puede completar |
| 3 | Intentar con DNI de 7 dígitos | El campo lo rechaza con un mensaje claro |
| 4 | Registrar vehículo y recepción | La recepción aparece en la bandeja con su estado |
| 5 | Armar cotización con dos servicios y un repuesto | Los totales coinciden con el cálculo a mano |
| 6 | Aprobar y crear la orden | La orden muestra el mismo detalle |
| 7 | Entrar como mecánico | Solo aparecen sus órdenes |
| 8 | Consumir un repuesto | El stock baja en inventario |
| 9 | Entrar como almacenero | Ve la alerta del producto en el mínimo |
| 10 | Volver a recepción, cobrar y entregar | Se emite el comprobante con correlativo |
| 11 | Abrir el PDF | El QR y el monto en letras son correctos |
| 12 | Entrar al portal con documento y placa | Se ve el estado sin pedir contraseña |
| 13 | Aprobar la cotización desde el portal | El panel del taller refleja la aprobación |
| 14 | Exportar el reporte de clientes | El archivo abre en Excel sin errores |

## 9. Criterios de entrada y salida

**Entrada:** el proyecto compila, el stack levanta y las migraciones aplican sin error.

**Salida:** suite en verde, script de humo en 22 ok, guion manual completo sin bloqueos y
ningún hallazgo de seguridad alto abierto sin medida.

## 10. Riesgos de la estrategia

| Riesgo | Consecuencia | Mitigación |
| :-- | :-- | :-- |
| Probar solo con datos de demostración | Un caso real rompe una regla no prevista | Guion manual con datos distintos cada vez |
| No hay pruebas de carga | El rendimiento con muchos talleres es una incógnita | Medición pendiente, registrada como hueco |
| Dependencia de servicios externos de documento | La prueba falla por la red, no por el código | Pruebas de proveedor con respuestas simuladas |
| Sin pruebas de interfaz automatizadas | Un cambio en el panel puede romper una pantalla sin que la suite avise | Guion manual antes de cada entrega |
