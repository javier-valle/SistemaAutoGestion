# Lean Canvas — AutoGestión

| Sección | Contenido |
| :-- | :-- |
| **Proyecto** | AutoGestión: sistema de gestión para talleres mecánicos independientes |
| **Curso** | Curso Integrador I: Sistemas Software — Sección 26318 |
| **Versión del documento** | 1.0 — noviembre de 2026 |
| **Estado** | Validado contra el producto construido (versión 2.24.0 del repositorio) |

> Un Lean Canvas es un mapa de hipótesis, no un plan cerrado. Cada bloque se contrastó con lo que el sistema ya resuelve; los que siguen siendo suposición están marcados como **hipótesis a validar**.

---

## 1. Problema

| Nº | Problema | Cómo se manifiesta hoy en el taller |
| :--: | :-- | :-- |
| 1 | El ingreso del vehículo se anota en cuaderno o en un Excel suelto | Se pierde el historial del vehículo y no hay forma de saber en qué etapa está cada trabajo |
| 2 | La cotización se arma a mano y se envía por WhatsApp | El cliente no ve el detalle, aprueba de palabra y luego discute el precio |
| 3 | El stock de repuestos nadie lo controla | Se compra dos veces el mismo repuesto o se descubre el faltante con el vehículo desarmado |
| 4 | La boleta o factura se emite en otro sistema o a mano | Se duplican datos y el cierre del día no cuadra con lo cobrado |

**Alternativas actuales:** cuaderno, Excel, WhatsApp y un facturador aparte. Ninguna conecta el trabajo del mecánico con lo que el cliente ve.

---

## 2. Segmentos de clientes

| Segmento | Descripción | Prioridad |
| :-- | :-- | :--: |
| Taller mecánico independiente | 3 a 15 trabajadores, un dueño que además administra | **Principal** |
| Taller de servicios rápidos | Cambio de aceite, frenos, alineamiento; alto volumen y tickets bajos | Secundario |
| Cliente final del taller | Dueño del vehículo que quiere saber el estado sin llamar | Usuario del portal, no paga |

**Early adopters:** talleres de Lima con recepcionista y al menos dos mecánicos, que ya usan computadora para facturar.

---

## 3. Propuesta de valor única

> **El taller deja de trabajar de memoria: cada vehículo tiene su historial, cada repuesto su stock y cada cliente su portal para ver el avance sin llamar.**

Tres frases que resumen el valor:

- Para el dueño: sabe cuánto ganó, qué se cobró y qué falta cobrar, sin pedir cuadernos.
- Para el recepcionista: registra el ingreso en cuatro pasos y no repite datos del cliente.
- Para el cliente: consulta estado, cotización y comprobantes desde el celular, sin instalar nada.

---

## 4. Solución

| Problema | Función del sistema |
| :-- | :-- |
| Ingreso sin historial | Recepción guiada en 4 pasos, con cliente, vehículo y problema; historial por placa |
| Cotización informal | Diagnóstico, cotización con servicios y repuestos, aprobación registrada |
| Stock sin control | Inventario con movimientos, stock mínimo y alertas; consumo automático al usar repuestos en la OT |
| Cobro y comprobante | Boleta o factura con serie y correlativo, PDF con QR, pago y entrega registrados |
| Cliente que llama | Portal del cliente con estado, cotizaciones, comprobantes e historial |

---

## 5. Canales

| Canal | Uso |
| :-- | :-- |
| Demo presencial en el taller | Entrada principal: mostrar el flujo con datos del propio taller |
| Portal público del cliente | El taller comparte el enlace; el cliente entra con documento y placa |
| WhatsApp del taller | Envío del enlace de la cotización y del comprobante en PDF |
| Recomendación entre talleres | Boca a boca del gremio y de los proveedores de repuestos |

---

## 6. Fuentes de ingreso

| Modelo | Detalle | Estado |
| :-- | :-- | :-- |
| Suscripción mensual por taller | Precio único con usuarios ilimitados; incluye portal del cliente | **Hipótesis a validar** (S/ 89 a S/ 149 al mes según tamaño) |
| Implementación inicial | Carga de datos, capacitación de una sesión y puesta en marcha | **Hipótesis a validar** (pago único) |
| Servicios adicionales | Reportes personalizados, integración con facturación electrónica | Futuro |

El sistema no cobra por vehículo ni por comprobante: el taller ya paga bastante por su facturador.

---

## 7. Estructura de costos

| Costo | Naturaleza |
| :-- | :-- |
| Hosting y base de datos | Fijo mensual bajo (un servidor pequeño basta para decenas de talleres) |
| Dominio y certificado TLS | Anual |
| Desarrollo y mantenimiento | Horas del equipo; el stack es open source y no paga licencias |
| Soporte y capacitación | Variable, proporcional a talleres activos |
| Consultas de DNI/RUC | Variable y acotada; el padrón de SUNAT es gratuito y se carga local |

No hay costo por licencia de software: Java, Spring Boot, PostgreSQL, Nginx y las librerías usadas son de uso libre.

---

## 8. Métricas clave

| Métrica | Qué mide | Meta inicial |
| :-- | :-- | :-- |
| Talleres activos por mes | Tracción real | 3 talleres en 3 meses |
| Vehículos recepcionados por semana | Uso real del flujo | 20 por taller |
| Cotizaciones aprobadas por el portal | Adopción del cliente | 40 % de las enviadas |
| Tiempo de recepción | Ahorro frente al cuaderno | Menos de 2 minutos |
| Comprobantes emitidos sin corrección | Calidad del dato | 95 % |

---

## 9. Ventaja competitiva difícil de copiar

- **El flujo peruano está resuelto**: boleta y factura con serie, IGV, DNI de 8 dígitos, RUC con dígito verificador, padrón reducido de SUNAT y consulta de documento con caché y límites.
- **Portal del cliente sin aplicación**: se entra con documento y placa; no hay que instalar nada ni crear contraseña.
- **Un solo sistema para todo el ciclo**: recepción, diagnóstico, cotización, orden de trabajo, inventario, cobro y entrega comparten los mismos datos.
- **Reglas en el servidor, no en la pantalla**: permisos por rol y control de propiedad de la orden de trabajo aplicados en la API.

---

## 10. Canales de costo y riesgo

| Riesgo | Impacto | Mitigación ya aplicada |
| :-- | :-- | :-- |
| El taller no adopta el sistema | Alto | Flujo de 4 pasos y tutorial dentro de la aplicación |
| Datos cargados a mano al inicio | Medio | Importación de padrón y consulta automática de DNI/RUC |
| Dependencia de fuentes externas de documento | Medio | Varias fuentes con respaldo y modo manual |
| Fuga de datos del cliente | Alto | JWT, BCrypt, límites de intentos, control de propiedad y política de privacidad |

---

## 11. Supuestos a validar en la siguiente iteración

1. Un taller pequeño está dispuesto a pagar suscripción mensual en lugar de usar Excel gratis.
2. El cliente final usa el portal si el taller le manda el enlace por WhatsApp.
3. La recepción en 4 pasos es más rápida que el cuaderno para alguien con poca práctica.
4. El dueño revisa el dashboard al menos una vez al día.

Cada supuesto se puede probar con un taller piloto durante cuatro semanas, midiendo las métricas de la sección 8.
