# Prototipos UX/UI — AutoGestión

| Campo | Detalle |
| :-- | :-- |
| **Documento** | Inventario de pantallas, flujo por rol y sistema de diseño |
| **Curso** | Curso Integrador I: Sistemas Software — Sección 26318 |
| **Versión** | 1.0 — noviembre de 2026 |
| **Base** | Frontend construido: 14 páginas del panel, 11 del portal |

> Los prototipos no son dibujos aparte del producto: son las pantallas reales construidas. Por
> eso este documento funciona como inventario y como especificación: cada pantalla figura con
> su archivo, su propósito, su rol y la captura que la respalda.

---

## 1. Criterio de diseño

El sistema tiene dos públicos con necesidades opuestas y por eso dos lenguajes visuales que
comparten la misma base:

| Público | Contexto de uso | Decisión de diseño |
| :-- | :-- | :-- |
| Personal del taller | Computadora en recepción o taller, uso repetido todo el día, prisa | Panel denso, atajos, tablas, acciones en una sola pantalla, tema oscuro por defecto |
| Cliente del taller | Celular, una vez cada varios meses, sin entrenamiento | Portal con tarjetas grandes, un dato por pantalla, letra legible, sin menús profundos |

Reglas que se aplicaron en todo el sistema:

1. **Un objetivo por pantalla.** Cada página responde una pregunta concreta: qué vehículo
   entró, cuánto cuesta, qué falta cobrar.
2. **El estado siempre visible.** La etapa del trabajo (recepción, diagnóstico, cotización,
   orden, entrega) se muestra como pasos, no como un texto que hay que interpretar.
3. **Nada de callejones sin salida.** Todo formulario guarda, cancela y vuelve sin perder lo
   escrito.
4. **El error dice qué hacer.** Los mensajes nombran el campo y la corrección, no el código
   técnico.
5. **La pantalla no decide permisos.** El menú oculta lo que el rol no usa, pero el servidor
   vuelve a comprobar. Ocultar un botón no es seguridad.

## 2. Sistema de diseño

| Elemento | Definición |
| :-- | :-- |
| Tipografía | Una sola familia sans serif en tres pesos; números tabulares en tablas y montos |
| Color base | Grafito profundo para el panel, ámbar para la acción principal |
| Color de estado | Verde para aprobado y pagado, ámbar para pendiente, rojo para rechazado y anulado, gris para cerrado |
| Espaciado | Escala de 4 px; las tarjetas comparten el mismo radio y borde |
| Componentes | Botón, campo, selector, tabla, tarjeta, insignia de estado, aviso, diálogo, pestaña, esqueleto de carga |
| Iconografía | Trazo simple, un solo grosor, sin colores propios: heredan el color del texto |
| Logo | Monograma A en grafito sobre losa ámbar; se usa en login, panel y comprobante |
| Accesibilidad | Contraste sobre fondo oscuro, foco visible, etiqueta en todo campo, navegación con teclado |
| Tema | Oscuro por defecto en el panel, con variante clara; el portal usa tema claro |

Los componentes viven en `frontend/assets/ui-kit.js` y las utilidades comunes en
`frontend/assets/`; ninguna página inventa su propio botón.

## 3. Inventario de pantallas del panel

| Nº | Pantalla | Archivo | Propósito | Roles |
| :--: | :-- | :-- | :-- | :-- |
| 1 | Acceso | `frontend/index.html` | Iniciar sesión y elegir panel o portal | Todos |
| 2 | Panel principal | `admin/pages/dashboard.html` | Indicadores del día y accesos rápidos | ADMIN, RECEPCIONISTA, MECÁNICO, ALMACENERO |
| 3 | Recepción | `admin/pages/recepcion.html` | Registrar el ingreso en cuatro pasos | ADMIN, RECEPCIONISTA |
| 4 | Recepcionista | `admin/pages/recepcionista.html` | Bandeja de recepciones y estados | ADMIN, RECEPCIONISTA |
| 5 | Clientes | `admin/pages/clientes.html` | Buscar, registrar y ver historial del cliente | ADMIN, RECEPCIONISTA |
| 6 | Cotización | `admin/pages/cotizacion.html` | Armar, aprobar y rechazar cotizaciones | ADMIN, RECEPCIONISTA, MECÁNICO |
| 7 | Orden de trabajo | `admin/pages/orden_trabajo.html` | Crear la orden y seguir su avance | ADMIN, RECEPCIONISTA |
| 8 | Mecánico | `admin/pages/mecanico.html` | Órdenes asignadas, diagnóstico y repuestos usados | ADMIN, MECÁNICO |
| 9 | Inventario | `admin/pages/inventario.html` | Productos, movimientos, alertas y proveedores | ADMIN, ALMACENERO |
| 10 | Pago y entrega | `admin/pages/pago_entrega.html` | Cobrar, emitir comprobante y entregar | ADMIN, RECEPCIONISTA |
| 11 | Reportes | `admin/pages/reportes.html` | Indicadores, ingresos, inventario, gastos y exportación | Según pestaña |
| 12 | Equipo | `admin/pages/equipo.html` | Usuarios, roles, claves y especialidades | ADMIN |
| 13 | Comentarios | `admin/pages/comentarios.html` | Observaciones del taller y del cliente | ADMIN, RECEPCIONISTA |
| 14 | Tutorial | `admin/pages/tutorial.html` | Guía de uso dentro de la aplicación | Todos |
| 15 | Acceso denegado | `admin/pages/acceso_denegado.html` | Explicar por qué el rol no puede entrar | Todos |
| 16 | Políticas | `admin/pages/politicas/index.html` | Privacidad y tratamiento de datos | Todos |

El panel carga las páginas dentro de `admin/index.html`, que aporta la barra lateral, el
menú por rol y el cierre de sesión.

## 4. Inventario de pantallas del portal

| Nº | Pantalla | Archivo | Propósito |
| :--: | :-- | :-- | :-- |
| 1 | Estado del vehículo | `portal/estado.html` | Consultar con documento y placa, sin cuenta |
| 2 | Cuenta | `portal/cuenta.html` | Registro con código y datos de contacto |
| 3 | Cotizaciones | `portal/cotizacion.html` | Ver y aprobar o rechazar la cotización |
| 4 | Comprobantes | `portal/comprobantes.html` | Descargar boleta o factura en PDF |
| 5 | Historial | `portal/historial.html` | Servicios anteriores del vehículo |
| 6 | Cita | `portal/cita.html` | Solicitar una cita de mantenimiento |
| 7 | Mantenimiento | `portal/mantenimiento.html` | Recordatorios por kilometraje |
| 8 | Encuesta | `portal/encuesta.html` | Calificar la atención recibida |
| 9 | Soporte | `portal/soporte.html` | Consulta o reclamo al taller |
| 10 | Ayuda | `portal/ayuda.html` | Preguntas frecuentes |
| 11 | Políticas | `portal/politicas.html` | Privacidad y derechos del cliente |

## 5. Flujo por rol

### 5.1 Recepcionista: del cliente a la orden

```text
1. Dashboard
2. Recepción (4 pasos)
   2.1 Buscar o registrar cliente
   2.2 Elegir o registrar vehículo
   2.3 Describir el problema
   2.4 Diagnóstico inicial y confirmación
3. Cotización
   3.1 Agregar servicios del catálogo
   3.2 Agregar repuestos del inventario
   3.3 Revisar totales con IGV
   3.4 Enviar al cliente o aprobar en mostrador
4. Orden de trabajo
5. Pago y entrega
```

Tres decisiones de interfaz sostienen este flujo:

- La recepción no obliga a crear el cliente antes: se busca y, si no existe, se registra en
  el mismo paso sin salir.
- El vehículo se elige por placa; si ya tiene historial, se muestra antes de continuar.
- La cotización avisa cuando el repuesto no tiene stock suficiente antes de aprobarla, no
  después.

### 5.2 Mecánico: solo su trabajo

```text
1. Dashboard con sus órdenes del día
2. Mecánico
   2.1 Ver la orden asignada
   2.2 Registrar diagnóstico
   2.3 Consumir repuestos
   2.4 Avanzar el estado
```

El mecánico no ve montos globales, gastos, equipo ni comprobantes de otras órdenes. La lista
se filtra en el servidor con `GET /api/ordenes-trabajo/mecanico/{id}`, no en la pantalla.

### 5.3 Almacenero: stock confiable

```text
1. Dashboard con alertas
2. Inventario
   2.1 Productos y stock mínimo
   2.2 Registrar compra (entrada)
   2.3 Registrar merma o ajuste
   2.4 Revisar alertas
3. Reportes de inventario
```

### 5.4 Administrador: control del negocio

```text
1. Dashboard con ingresos del día
2. Reportes por pestaña
3. Gastos por categoría
4. Equipo y claves
5. Exportación consolidada
```

### 5.5 Cliente: sin instalar nada

```text
1. Enlace del taller por WhatsApp
2. Estado del vehículo con documento y placa
3. Si quiere historial: registro con código de verificación
4. Cotización: aprobar o rechazar
5. Comprobantes en PDF
```

## 6. Mapeo de reportes

La pantalla de reportes usa pestañas y cada una corresponde a endpoints reales.

| Pestaña | Endpoint | Roles | Qué responde |
| :-- | :-- | :-- | :-- |
| Resumen | `GET /api/reportes/indicadores` | ADMIN | Cuántos vehículos, cuánto se cobró, qué falta |
| Clientes | `GET /api/reportes/clientes-por-dia` | ADMIN, RECEPCIONISTA | Cuántos clientes nuevos por día |
| Ingresos | `GET /api/reportes/ingresos` | ADMIN | Cuánto entró por periodo y por tipo de comprobante |
| Inventario | `GET /api/reportes/inventario/resumen` | ADMIN, ALMACENERO | Valor del stock, consumo y alertas |
| Gastos | `GET /api/reportes/gastos` | ADMIN | Cuánto se gastó por categoría |
| Resultado | `GET /api/reportes/comprobantes-resumen` | ADMIN | Ingresos menos gastos del periodo |
| Mecánicos | `GET /api/reportes/rendimiento-mecanicos` | ADMIN | Órdenes y tiempo por mecánico |
| Exportación | `GET /api/reportes/clientes-por-dia/export` | ADMIN | Descarga en CSV y Excel |

Otras consultas que alimentan pantallas: `servicios-mas-pedidos`, `recepciones-por-estado`,
`stock-bajo`, `inventario/consumo`, `inventario/kardex/{id}` e `inventario/entradas`.

## 7. Estados y su representación visual

| Entidad | Estados | Cómo se ve |
| :-- | :-- | :-- |
| Recepción | Registrada, en diagnóstico, cotizada, cerrada | Insignia gris al inicio, ámbar mientras avanza |
| Cotización | Pendiente, aprobada, rechazada | Ámbar, verde, rojo |
| Orden de trabajo | Creada, en proceso, terminada, entregada | Barra de pasos con el paso actual resaltado |
| Comprobante | Emitido, anulado | Verde y rojo tachado |
| Solicitud de cotización | Pendiente, atendida, rechazada | Ámbar, verde, gris |

Un estado nunca se comunica solo por color: siempre lleva texto, para que se entienda en
escala de grises y con daltonismo.

## 8. Evidencia visual

Las capturas de las pantallas construidas están en `docs/assets/capturas/`:

| Captura | Pantalla |
| :-- | :-- |
| `portada-autogestion.png` | Acceso con el logo |
| `dashboard.png`, `dashboard-admin.png`, `dashboard-tema-claro.png` | Panel en tema oscuro y claro |
| `recepcion-panel.png`, `recepcion-nueva.png` | Recepción y su formulario |
| `diagnostico-cotizacion.png`, `cotizacion-aprobada.png` | Diagnóstico y cotización aprobada |
| `mecanico-panel.png`, `mecanico-ordenes.png` | Vista del mecánico |
| `inventario-stock.png`, `inventario-compra.png` | Inventario y compra |
| `pago-entrega.png` | Cobro y entrega |
| `reportes.png` | Reportes |
| `equipo.png` | Gestión del equipo |
| `portal-cliente.png`, `portal-cliente-login.png` | Portal del cliente |
| `portal-cliente-panel.png`, `portal-cliente-cotizaciones.png` | Sesión del cliente |
| `portal-trabajador-login.png` | Acceso del personal |

## 9. Decisiones que se descartaron

| Idea | Por qué no se hizo |
| :-- | :-- |
| Asistente paso a paso con ventanas modales encadenadas | El recepcionista lo cerraba; una sola pantalla con secciones resultó más rápida |
| Tablero kanban de órdenes | El taller tiene pocas órdenes simultáneas; la tabla con filtro por estado es suficiente |
| Menú por aplicación con muchas secciones | Se agrupó por proceso, no por entidad de base de datos |
| Iconos de colores por módulo | Competían con el color de estado, que es el que importa |
| Portal con contraseña | El cliente la olvida; documento, placa y código de verificación resolvieron el acceso |

## 10. Pendientes de diseño

- Formulario de derechos ARCO dentro del portal; hoy se ejerce por correo.
- Vista de comparación entre periodos en reportes.
- Indicador de sincronización cuando el navegador está sin conexión.
- Revisión de contraste con herramienta automática en todas las pantallas.
