# Project Charter — AutoGestión

| Campo | Detalle |
| :-- | :-- |
| **Nombre del proyecto** | AutoGestión: sistema de gestión de servicios e inventario para taller mecánico |
| **Curso** | Curso Integrador I: Sistemas Software — Sección 26318 |
| **Patrocinador** | Taller San Martín S.A.C. (cliente simulado del proyecto académico) |
| **Autoridad del proyecto** | Equipo de desarrollo del curso |
| **Fecha de inicio** | Agosto de 2026 (ciclo 2) |
| **Fecha de cierre** | Semana 18 del ciclo |
| **Versión** | 1.0 — noviembre de 2026 |

---

## 1. Propósito y justificación

El taller mecánico gestiona hoy sus ingresos en cuaderno, arma cotizaciones a mano y no controla el stock de repuestos. Eso provoca pérdida de historial por vehículo, discusiones de precio con el cliente y compras duplicadas.

El proyecto construye **un sistema web único** que cubre el ciclo completo del taller —recepción, diagnóstico, cotización, orden de trabajo, inventario, cobro y entrega— y da al cliente final un portal para consultar el avance sin llamar. Se justifica porque:

- Reduce el tiempo de recepción de un vehículo a menos de dos minutos.
- Conecta el consumo de repuestos con el stock real.
- Emite boleta o factura con serie y correlativo desde el mismo sistema.
- Deja trazabilidad de quién hizo cada paso, con roles diferenciados.

---

## 2. Objetivos del proyecto (SMART)

| Nº | Objetivo | Indicador | Meta | Plazo |
| :--: | :-- | :-- | :-- | :-- |
| 1 | Cubrir el flujo operativo completo | Módulos del flujo funcionando | 7 de 7 | Semana 12 |
| 2 | Asegurar el acceso por rol | Endpoints con autorización en el servidor | 100 % | Semana 12 |
| 3 | Asegurar la calidad | Pruebas automatizadas en verde | 160 de 160 | Semana 15 |
| 4 | Desplegar la aplicación | Stack reproducible con un comando | 3 contenedores arriba | Semana 16 |
| 5 | Documentar la entrega | Documentos del expediente completos | 100 % | Semana 18 |

---

## 3. Alcance

### 3.1 Dentro del alcance

| Área | Incluye |
| :-- | :-- |
| Personal del taller | Login, dashboard, recepción, clientes y vehículos, diagnóstico, cotización, órdenes de trabajo, inventario, proveedores, gastos, equipo, comentarios, reportes, tutorial |
| Portal del cliente | Identificación con documento y placa, registro, estado del vehículo, cotizaciones, comprobantes, historial, encuesta, soporte |
| Documentos | Boleta y factura en PDF con QR, reportes en pantalla, CSV y Excel |
| Seguridad | Roles, JWT revocable, contraseñas con BCrypt, límites de intentos, validación de entradas |
| Despliegue | Docker Compose con base de datos, backend y Nginx |
| Documentación | Manual de usuario, guía de desarrollo, guía de diseño, informe de despliegue y este expediente |

### 3.2 Fuera del alcance

- Facturación electrónica ante SUNAT (solo se emite el comprobante interno en PDF).
- Aplicación móvil nativa (el portal es web y responsive).
- Contabilidad general, planillas o tesorería.
- Integración con pasarelas de pago en línea.
- Multi-sucursal y multi-empresa.
- Lectura de códigos de barras o hardware especializado.

Cualquier pedido fuera de esta lista se registra como solicitud de cambio y se evalúa después de la semana 18.

---

## 4. Entregables

| Nº | Entregable | Semana | Evaluación |
| :--: | :-- | :--: | :-- |
| 1 | Lean Canvas, Project Charter, EDT y requerimientos | 4 | APF1 (20 %) |
| 2 | BPM del proceso, diseño de base de datos, prototipos y documentación | 8 | APF2 (20 %) |
| 3 | Arquitectura MVC/DAO/SOLID, pruebas, librerías Java y repositorio Git | 12 | APF3 (20 %) |
| 4 | Reporte de pruebas de software y de seguridad | 14 | Avance 70 % |
| 5 | Aplicación desplegada con Docker y guía de despliegue | 15 | Avance 80 % |
| 6 | Plan de monitoreo | 16 | Avance 90 % |
| 7 | Plan de mantenimiento e informe final | 18 | PROY (40 %) |

---

## 5. Hitos

| Hito | Fecha | Criterio de aceptación |
| :-- | :-- | :-- |
| H1 — Planificación aprobada | Semana 4 | Lean Canvas, Charter y requerimientos revisados por el docente |
| H2 — Diseño aprobado | Semana 8 | BPM, modelo de datos y prototipos con observaciones levantadas |
| H3 — Desarrollo al 40 % | Semana 12 | Flujo principal funcionando y repositorio con historial |
| H4 — Pruebas y seguridad | Semana 14 | Suite en verde y reporte de seguridad con hallazgos cerrados |
| H5 — Despliegue | Semana 15 | Aplicación accesible y verificada por HTTP |
| H6 — Monitoreo y mantenimiento | Semana 17 | Ambos planes aprobados |
| H7 — Cierre | Semana 18 | Informe final y sustentación |

---

## 6. Interesados

| Interesado | Rol | Interés | Influencia |
| :-- | :-- | :-- | :-- |
| Docente del curso | Evaluador | Cumplimiento de la rúbrica y calidad técnica | Alta |
| Dueño del taller | Patrocinador | Control del negocio y rentabilidad | Alta |
| Recepcionista | Usuario clave | Registrar rápido y no repetir datos | Media |
| Mecánico | Usuario | Ver solo sus órdenes y avanzar el estado | Media |
| Almacenero | Usuario | Stock confiable y alertas | Media |
| Cliente del taller | Usuario del portal | Saber el estado sin llamar | Baja |
| Equipo de desarrollo | Ejecutor | Entregar a tiempo y con calidad | Alta |

---

## 7. Equipo y responsabilidades

| Rol | Responsabilidad |
| :-- | :-- |
| Líder de proyecto | Planificación, seguimiento de hitos y coordinación con el docente |
| Desarrollador backend | API REST, seguridad, base de datos y migraciones |
| Desarrollador frontend | Panel, portal y sistema de diseño |
| Responsable de pruebas | Suite automatizada, pruebas de seguridad y reporte |
| Responsable de documentación | Manual, guías, informes y anexos |

En el repositorio figuran dos integrantes según el historial de Git; los roles se reparten entre ambos y se documentan en el acta de constitución del grupo.

---

## 8. Supuestos

1. El taller cuenta con internet y al menos una computadora en recepción.
2. Los trabajadores saben usar un navegador web.
3. Los datos de clientes y vehículos se pueden cargar de forma progresiva.
4. El servidor puede ser local (una PC del taller) o un hosting pequeño.
5. El docente evalúa con la rúbrica publicada en el sílabo.

---

## 9. Restricciones

| Tipo | Restricción |
| :-- | :-- |
| Tiempo | 18 semanas, con entregas fijas en las semanas 4, 8, 12 y 18 |
| Tecnología | Java 21 y Spring Boot, Maven, PostgreSQL; frontend sin framework pesado |
| Equipo | Dos integrantes; el alcance se ajusta a esa capacidad |
| Presupuesto | Sin licencias pagadas: todo el stack es open source |
| Infraestructura | Un solo servidor; Docker Compose como mecanismo de despliegue |
| Legal | Datos personales tratados según la política de privacidad del sistema |

---

## 10. Riesgos preliminares

| Nº | Riesgo | Probabilidad | Impacto | Respuesta |
| :--: | :-- | :--: | :--: | :-- |
| 1 | Alcance mayor que el tiempo disponible | Alta | Alto | Priorizar el flujo principal; lo demás como solicitud de cambio |
| 2 | Pérdida de avance por falta de control de versiones | Media | Alto | Git con commits frecuentes y ramas por funcionalidad |
| 3 | Fallo de fuentes externas de DNI/RUC | Media | Medio | Varias fuentes, caché y modo manual |
| 4 | Defectos de seguridad detectados tarde | Media | Alto | Revisión de los cinco controles antes de la semana 14 |
| 5 | Dificultad para desplegar en el servidor del taller | Media | Medio | Despliegue con Docker reproducible y guía paso a paso |
| 6 | Datos de demostración confundidos con reales | Baja | Medio | Semilla demo desactivable y credenciales separadas |

---

## 11. Criterios de éxito

- El flujo Recepción → Diagnóstico → Cotización → OT → Pago/Entrega se completa sin salir del sistema.
- Un mecánico no puede operar la orden de otro ni ver comprobantes ajenos.
- El cliente consulta su vehículo con documento y placa, sin contraseña.
- El stack se levanta desde cero con un comando y conserva los datos entre reinicios.
- La documentación permite a otra persona reproducir el entorno sin ayuda del equipo.

---

## 12. Aprobación

| Rol | Nombre | Firma | Fecha |
| :-- | :-- | :-- | :-- |
| Docente del curso | | | |
| Líder de proyecto | | | |
| Patrocinador (taller) | | | |
