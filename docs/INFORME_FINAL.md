# Informe final — AutoGestión

| Campo | Detalle |
| :-- | :-- |
| **Proyecto** | AutoGestión: sistema de gestión de servicios e inventario para taller mecánico |
| **Curso** | Curso Integrador I: Sistemas Software — Sección 26318 |
| **Documento** | Informe final de cierre del proyecto |
| **Versión del producto** | 2.24.0 |
| **Periodo** | Agosto a noviembre de 2026, 18 semanas |
| **Integrantes** | Dos, según el historial del repositorio |

---

## 1. Resumen ejecutivo

AutoGestión es un sistema web para talleres mecánicos independientes que cubre el ciclo
completo de un trabajo: el vehículo entra, se diagnostica, se cotiza, se ejecuta, se cobra y
se entrega, y el cliente puede seguir el avance desde su celular sin llamar.

El proyecto se completó en las 18 semanas del ciclo. El resultado medible:

| Indicador | Resultado |
| :-- | :-- |
| Módulos del flujo operativo funcionando | 7 de 7 |
| Endpoints con autorización en el servidor | 105 rutas sobre 21 controladores |
| Pruebas automatizadas en verde | 160 de 160, sin fallos ni omitidas |
| Comprobaciones del script de despliegue | 22 ok, 0 fallos |
| Contenedores del stack | 3, levantados con un comando |
| Commits en el repositorio | 118, con dos autores |
| Documentos del expediente | 17, más anexos y capturas |

Lo que el sistema no hace está en la sección 6, con su motivo. No se presenta como pendiente
lo que se decidió no hacer.

## 2. El problema y la respuesta

El taller trabajaba con cuaderno, Excel suelto y WhatsApp. Eso producía cuatro pérdidas
concretas: historial del vehículo inexistente, cotización discutida de palabra, stock sin
control y cierre del día que no cuadraba con lo cobrado.

La respuesta fue un sistema único donde cada dato se escribe una vez y sirve para todo lo
demás: el cliente registrado en recepción alimenta la cotización, la cotización aprobada crea
la orden, la orden consume inventario, y el comprobante sale del mismo registro. El cliente
ve el resultado por el portal.

La decisión de arquitectura que sostiene todo: **las reglas viven en el servidor**. El
navegador muestra y pide; no decide permisos ni calcula totales. Por eso un mecánico no puede
operar la orden de otro aunque manipule la página.

## 3. Lo que se construyó

### 3.1 Backend

| Aspecto | Detalle |
| :-- | :-- |
| Lenguaje y framework | Java 21 con Spring Boot |
| Construcción | Maven, empaquetado en JAR ejecutable |
| Base de datos | PostgreSQL con migraciones Flyway V1 a V12 |
| Persistencia | Spring Data JPA sobre 39 entidades y 28 tablas |
| Seguridad | JWT revocable, BCrypt, roles con `@RolesAllowed`, límite de intentos |
| Documentos | PDF de comprobante con QR, PDF de reportes, Excel y CSV |
| API | 21 controladores y 105 rutas, agrupadas por proceso |

Módulos: autenticación y equipo, clientes y vehículos, recepción, diagnóstico, cotización,
órdenes de trabajo, inventario y proveedores, pagos, comprobantes y entrega, gastos, reportes
y portal del cliente.

### 3.2 Frontend

| Aspecto | Detalle |
| :-- | :-- |
| Tecnología | HTML, CSS y JavaScript sin framework pesado |
| Panel | 14 páginas dentro de un contenedor con menú por rol |
| Portal | 11 páginas responsive para el cliente |
| Diseño | Sistema propio con tokens, componentes comunes y tema oscuro y claro |
| Marca | Logo propio: monograma A en grafito sobre losa ámbar |
| Servicio | Nginx sirve los archivos y hace de proxy hacia la API |

### 3.3 Operación

| Aspecto | Detalle |
| :-- | :-- |
| Despliegue | Docker Compose con base, backend y frontend |
| Verificación | Script de humo con 22 comprobaciones |
| Monitoreo | Plan con 14 métricas y rutina diaria de cinco minutos |
| Mantenimiento | Plan correctivo, preventivo y evolutivo con calendario |

## 4. Cumplimiento de los objetivos

Los objetivos del Project Charter, contrastados con lo que existe:

| Nº | Objetivo | Meta | Resultado | Estado |
| :--: | :-- | :-- | :-- | :--: |
| 1 | Cubrir el flujo operativo | 7 de 7 módulos | 7 de 7 | Cumplido |
| 2 | Autorización por rol en el servidor | 100 % de endpoints | 105 rutas protegidas, verificado con 401 y 403 | Cumplido |
| 3 | Calidad | 160 pruebas en verde | 160 en verde, 36 clases | Cumplido |
| 4 | Despliegue reproducible | 3 contenedores con un comando | `docker compose up -d` deja 3 servicios arriba | Cumplido |
| 5 | Documentación | Expediente completo | 17 documentos más anexos y capturas | Cumplido |

## 5. Evidencia de la verificación

Todo lo siguiente se midió sobre el sistema real, no se estimó:

| Comprobación | Resultado |
| :-- | :-- |
| Petición sin token | 401 |
| Petición con token falso | 401 |
| Login con credenciales válidas | 200 |
| Actuator (`health`, `info`, `env`, `beans`, `prometheus`) | 401 por Nginx; `health` interno responde 200 en 8080 |
| CORS desde un origen ajeno | Sin cabecera de permiso |
| Preflight desde origen ajeno | 403 |
| JSON mal formado | 400 sin traza de pila |
| Cuerpo de 12 MB | 413 |
| Método no permitido | 405 |
| Suite completa | 160 pruebas, 0 fallos (35 clases con casos + 1 auxiliar) |
| Respaldo y restauración | Respaldo verificado y ensayo con 29 tablas restauradas |
| Script de humo | 22 ok, 0 fallos |

## 6. Lo que no se hizo y por qué

| Punto | Motivo | Consecuencia aceptada |
| :-- | :-- | :-- |
| Facturación electrónica ante SUNAT | Requiere certificado digital y homologación | El taller sigue usando su facturador para el comprobante tributario |
| Aplicación móvil nativa | El portal web cubre la necesidad | El cliente entra por el navegador |
| Pasarela de pago en línea | El taller cobra en caja | El pago se registra, no se procesa |
| Multi-sucursal | El modelo asume un taller | Cambiarlo afecta todo el esquema |
| Notificaciones automáticas por WhatsApp | La API tiene costo y trámite | Se comparte el enlace a mano |
| Lectura de código de barras | Requiere hardware | El registro es manual |

Estas decisiones están en el Charter y en la sección 5 del documento de requerimientos. No son
deuda: son alcance excluido.

## 7. Deuda técnica asumida

Es distinto de lo anterior: esto sí conviene resolverlo y se identificó con mediciones.

| Deuda | Riesgo | Prioridad |
| :-- | :-- | :-- |
| Respaldo en el mismo disco | Un fallo del disco se lleva datos y respaldos | Alta |
| Sin límites de memoria y CPU | Un pico afecta al servidor | Alta |
| Backend corriendo como root | Mayor daño ante una vulnerabilidad | Media |
| Imágenes con etiqueta flotante | Reconstrucciones no reproducibles | Media |
| Actuator inaccesible para monitoreo | No se puede vigilar desde fuera | Media |
| Sin pruebas de interfaz automatizadas | Un cambio puede romper una pantalla | Media |
| Sin formulario ARCO en el portal | El derecho se ejerce solo por correo | Baja |

El respaldo fuera del disco y los límites de recursos se corrigen con configuración del
servidor, sin tocar el código, y deberían cerrarse antes de una puesta en producción real.

## 8. Lecciones aprendidas

**Lo que funcionó.**

1. **Poner las reglas en el servidor desde el inicio.** Cuando la pantalla dejó de calcular y
   solo pidió datos, los errores de permisos desaparecieron y las pruebas se volvieron
   posibles.
2. **Una migración por cambio de esquema.** Poder levantar la base desde cero en cualquier
   momento hizo que desplegar dejara de ser un evento riesgoso.
3. **Documentar lo que se mide.** Las 22 comprobaciones del script y los cinco controles de
   seguridad convirtieron "creo que está bien" en un número.
4. **Un solo componente de interfaz.** Al compartir botones, campos y tablas, cambiar un color
   o un comportamiento fue una edición y no quince.

**Lo que costó.**

1. **El alcance creció más rápido que el tiempo.** Se resolvió priorizando el flujo y dejando
   lo demás como solicitud de cambio, pero la conversación llegó tarde.
2. **Los servicios externos de documento son frágiles.** Se terminó con varias fuentes, caché
   y modo manual porque ninguna era confiable sola.
3. **Probar la interfaz a mano no escala.** La suite cubre el backend; el panel depende de una
   revisión manual antes de cada entrega.
4. **El despliegue se dejó para el final.** Funcionó, pero los huecos de configuración
   detectados entonces se podían haber cerrado en la semana 15.

## 9. Conclusiones

1. El sistema resuelve el problema que se planteó: un taller puede registrar, cotizar,
   ejecutar, cobrar y entregar sin salir del sistema, y el cliente puede consultar sin llamar.
2. La calidad es verificable, no declarada: 160 pruebas, 22 comprobaciones de despliegue y
   cinco controles de seguridad con resultado medido.
3. El despliegue es reproducible: tres contenedores, un comando y un script que confirma que
   el sistema responde.
4. La documentación permite que otra persona reproduzca el entorno, entienda las decisiones y
   sepa qué falta, sin depender de quien lo construyó.
5. El proyecto deja una base extensible: el flujo funciona y las mejoras identificadas tienen
   impacto y esfuerzo estimados.

## 10. Recomendaciones

| Nº | Recomendación | Plazo sugerido |
| :--: | :-- | :-- |
| 1 | Mover los respaldos a almacenamiento externo y fijar límites de recursos | Antes de publicar |
| 2 | Probar con un taller piloto durante cuatro semanas y medir las métricas del Lean Canvas | Después de publicar |
| 3 | Agregar el formulario de derechos ARCO en el portal | Primer trimestre |
| 4 | Instalar un monitor externo con alertas | Primer trimestre |
| 5 | Evaluar la facturación electrónica solo si el taller lo pide y asume el trámite | Cuando haya demanda |
| 6 | Agregar pruebas de interfaz automatizadas al flujo principal | Siguiente ciclo |

## 11. Entregables del expediente

| Documento | Contenido |
| :-- | :-- |
| `LEAN_CANVAS.md` | Modelo de negocio y supuestos |
| `PROJECT_CHARTER.md` | Acta, alcance, hitos y riesgos |
| `EDT_WBS.md` | Desglose del trabajo, diccionario y ruta crítica |
| `REQUERIMIENTOS.md` | 50 requerimientos funcionales, 14 no funcionales y trazabilidad |
| `PROTOTIPOS_UX.md` | Inventario de 27 pantallas y sistema de diseño |
| `GUIA_DESARROLLO.md` | Arquitectura y cómo extender el código |
| `GUIA_SISTEMA_DISENO.md` | Sistema de diseño aplicado |
| `MANUAL_USUARIO.md` | Manual para el personal del taller, en Markdown, Word y PDF |
| `PLAN_PRUEBAS.md` | Estrategia, casos y resultados de la suite |
| `DESPLIEGUE.md` | Informe de despliegue y seguridad |
| `GUIA_DESPLIEGUE_SERVIDOR.md` | Pasos para publicar en un servidor real |
| `PLAN_MONITOREO.md` | Métricas, umbrales y rutina de revisión |
| `PLAN_MANTENIMIENTO.md` | Correctivo, preventivo y evolutivo |
| `AUDITORIA_INTEGRAL_2026-11.md` | Auditoría técnica del mes |
| `permisos.md` | Matriz de permisos por rol |
| `politicas-README.md` | Marco legal de datos personales |
| `INFORME_FINAL.md` | Este documento |
| `INFORME_PRUEBAS_SEGURIDAD.md` | Herramientas, controles, hallazgos y su estado |
| `AutoGestion_Presentacion_Final.pptx` | Presentación de 15 minutos, con demo en vivo y guion cronometrado |

Los anexos gráficos y las capturas están en `docs/evidencia/` y `docs/assets/capturas/`.

## 12. Cierre

El proyecto empezó con un cuaderno y un Excel. Termina con un sistema que el taller puede
usar, verificar y mantener, y con la documentación suficiente para que otra persona lo
entienda sin preguntar. Lo que falta está escrito, con nombre y prioridad, que es la
diferencia entre un pendiente y un olvido.

| Rol | Nombre | Firma | Fecha |
| :-- | :-- | :-- | :-- |
| Docente del curso | | | |
| Líder de proyecto | | | |
| Patrocinador (taller) | | | |

---

## Anexo A. Figuras del sistema

Los gráficos que respaldan este informe son los del expediente del Avance de Proyecto Final 3:
la arquitectura y el modelo de datos explican lo construido, y las capturas muestran el sistema
en ejecución.

![Figura A.1. Arquitectura por capas con el patrón Strategy de ProveedorDocumento y la seguridad transversal](evidencia/anexo-c2-arquitectura.png)

![Figura A.2. Modelo de datos del núcleo operativo, elaborado desde las migraciones Flyway V1 a V12](evidencia/anexo-c1-modelo-datos.png)

![Figura A.3. Dashboard del personal con los indicadores del taller](evidencia/figura-8-dashboard.png)

![Figura A.4. Reportes por rango, con exportación a Excel y PDF](evidencia/figura-9-reportes.png)

![Figura A.5. Portal del cliente: acceso con documento y placa, sin crear cuenta](evidencia/figura-7-portal-cliente.png)
