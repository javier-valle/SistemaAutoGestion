# EDT / WBS — AutoGestión

| Campo | Detalle |
| :-- | :-- |
| **Proyecto** | AutoGestión: sistema de gestión de servicios e inventario para taller mecánico |
| **Curso** | Curso Integrador I: Sistemas Software — Sección 26318 |
| **Documento** | Estructura de Desglose del Trabajo (EDT) y diccionario de paquetes |
| **Versión** | 1.0 — noviembre de 2026 |
| **Base** | Producto construido, versión 2.24.0 del repositorio |

> La EDT descompone el trabajo en paquetes entregables, no en tareas sueltas. Cada paquete
> tiene un resultado verificable y un criterio de aceptación que se puede comprobar en el
> sistema o en el repositorio.

---

## 1. Criterio de descomposición

La estructura sigue el ciclo de vida del proyecto y no la organización del código, porque el
curso evalúa el proceso completo: planificar, diseñar, construir, probar, desplegar y
mantener. El nivel 2 agrupa por fase; el nivel 3 es cada paquete de trabajo. No se baja a
nivel 4 porque cada paquete ya produce un artefacto comprobable.

## 2. Árbol de la EDT

```text
1. AutoGestión
├── 1.1 Gestión del proyecto
│   ├── 1.1.1 Acta de constitución y alcance
│   ├── 1.1.2 Cronograma e hitos
│   ├── 1.1.3 Seguimiento y control de avances
│   └── 1.1.4 Gestión de riesgos y cambios
├── 1.2 Inicio y modelo de negocio
│   ├── 1.2.1 Lean Canvas
│   ├── 1.2.2 Estudio del proceso actual del taller
│   └── 1.2.3 Requerimientos funcionales y no funcionales
├── 1.3 Diseño
│   ├── 1.3.1 Modelo de datos y migraciones
│   ├── 1.3.2 Arquitectura de capas y decisiones técnicas
│   ├── 1.3.3 Prototipos de interfaz y sistema de diseño
│   └── 1.3.4 Modelado BPM del proceso
├── 1.4 Construcción del backend
│   ├── 1.4.1 Seguridad, sesión y permisos
│   ├── 1.4.2 Clientes, vehículos y recepción
│   ├── 1.4.3 Diagnóstico, cotización y órdenes de trabajo
│   ├── 1.4.4 Inventario, proveedores y gastos
│   ├── 1.4.5 Comprobantes, pagos y entrega
│   ├── 1.4.6 Portal del cliente
│   └── 1.4.7 Reportes y exportaciones
├── 1.5 Construcción del frontend
│   ├── 1.5.1 Sistema de diseño y componentes comunes
│   ├── 1.5.2 Panel administrativo por rol
│   └── 1.5.3 Portal público del cliente
├── 1.6 Calidad
│   ├── 1.6.1 Pruebas unitarias y de integración
│   ├── 1.6.2 Pruebas de seguridad
│   └── 1.6.3 Reporte de resultados y defectos
├── 1.7 Despliegue
│   ├── 1.7.1 Contenedores y orquestación
│   ├── 1.7.2 Configuración del servidor y TLS
│   └── 1.7.3 Verificación del despliegue
└── 1.8 Cierre
    ├── 1.8.1 Plan de monitoreo
    ├── 1.8.2 Plan de mantenimiento
    ├── 1.8.3 Documentación y manuales
    └── 1.8.4 Informe final y sustentación
```

Son **8 paquetes de nivel 2** y **28 paquetes de nivel 3**, que es lo que se documenta en el
diccionario.

## 3. Diccionario de paquetes de trabajo

### 1.1 Gestión del proyecto

| Código | Paquete | Resultado | Criterio de aceptación | Semana |
| :-- | :-- | :-- | :-- | :--: |
| 1.1.1 | Acta de constitución y alcance | Project Charter con objetivos, alcance y criterios de éxito | El docente revisa y no pide rehacer el alcance | 2 |
| 1.1.2 | Cronograma e hitos | EDT y cronograma con hitos por semana | Cada entregable tiene fecha y responsable | 3 |
| 1.1.3 | Seguimiento y control | Registro de avance semanal | Avances 60/70/80/90/100 % reportados en semanas 13–17 | 13–17 |
| 1.1.4 | Riesgos y cambios | Registro de riesgos y solicitudes de cambio | Cada riesgo tiene respuesta y responsable | Todo el ciclo |

### 1.2 Inicio y modelo de negocio

| Código | Paquete | Resultado | Criterio de aceptación | Semana |
| :-- | :-- | :-- | :-- | :--: |
| 1.2.1 | Lean Canvas | Lienzo con problema, segmento, propuesta y métricas | Contraste con el producto real y supuestos marcados | 3 |
| 1.2.2 | Proceso actual del taller | Descripción del flujo en cuaderno y sus fallas | Identifica al menos cuatro dolores concretos | 3 |
| 1.2.3 | Requerimientos | RF y RNF con trazabilidad a endpoint y prueba | 50 RF y 14 RNF aprobados en APF1 | 4 |

### 1.3 Diseño

| Código | Paquete | Resultado | Criterio de aceptación | Semana |
| :-- | :-- | :-- | :-- | :--: |
| 1.3.1 | Modelo de datos | Diagrama entidad-relación y migraciones Flyway V1–V12 | El esquema se crea desde cero sin errores | 5–6 |
| 1.3.2 | Arquitectura | Documento de capas controlador, servicio, repositorio y decisiones | Cada decisión tiene su justificación | 6 |
| 1.3.3 | Prototipos de interfaz | Inventario de pantallas, flujo por rol y sistema de diseño | Toda pantalla construida figura en el inventario | 7 |
| 1.3.4 | Modelado BPM | Diagrama del proceso de recepción a entrega | El diagrama coincide con los estados reales del sistema | 8 |

### 1.4 Backend

| Código | Paquete | Resultado | Criterio de aceptación | Semana |
| :-- | :-- | :-- | :-- | :--: |
| 1.4.1 | Seguridad y permisos | JWT revocable, BCrypt, roles, límites de intentos | Sin token responde 401 y el rol se valida en el servidor | 9 |
| 1.4.2 | Clientes, vehículos y recepción | CRUD de cliente, búsqueda, recepción en cuatro pasos | Recepción completa con cliente, vehículo y diagnóstico | 9–10 |
| 1.4.3 | Diagnóstico, cotización y OT | Cotización con servicios y repuestos, aprobación, estados de OT | Flujo completo sin salir del sistema | 10–11 |
| 1.4.4 | Inventario, proveedores y gastos | Productos, movimientos, alertas, proveedores, gastos | El consumo en la OT descuenta stock real | 11 |
| 1.4.5 | Comprobantes, pagos y entrega | Boleta y factura con serie, correlativo, PDF y QR; pago y entrega | Correlativo sin huecos ni duplicados | 11–12 |
| 1.4.6 | Portal del cliente | Identificación, registro, estado, cotizaciones, comprobantes, historial | El cliente entra con documento y placa, sin cuenta | 12 |
| 1.4.7 | Reportes y exportaciones | Indicadores, ingresos, inventario, gastos, mecánicos, CSV y Excel | Cada pestaña respeta los roles definidos | 12 |

### 1.5 Frontend

| Código | Paquete | Resultado | Criterio de aceptación | Semana |
| :-- | :-- | :-- | :-- | :--: |
| 1.5.1 | Sistema de diseño | Tokens de color, tipografía, componentes y utilidades comunes | Todas las páginas usan los mismos componentes | 8–9 |
| 1.5.2 | Panel administrativo | 14 páginas del panel con navegación por rol | El menú oculta lo que el rol no puede usar | 9–12 |
| 1.5.3 | Portal del cliente | 11 páginas del portal, responsive | Se usa desde el celular sin instalar nada | 12 |

### 1.6 Calidad

| Código | Paquete | Resultado | Criterio de aceptación | Semana |
| :-- | :-- | :-- | :-- | :--: |
| 1.6.1 | Pruebas unitarias y de integración | 36 clases de prueba, 160 pruebas | Suite en verde con `mvn test` | 13–14 |
| 1.6.2 | Pruebas de seguridad | Reporte con cinco controles y hallazgos | Todo hallazgo alto cerrado o con medida | 14 |
| 1.6.3 | Reporte de resultados | Documento con casos, resultados y defectos | Cobertura de los módulos del flujo | 14 |

### 1.7 Despliegue

| Código | Paquete | Resultado | Criterio de aceptación | Semana |
| :-- | :-- | :-- | :-- | :--: |
| 1.7.1 | Contenedores | Docker Compose con base de datos, backend y Nginx | `docker compose up -d` deja tres servicios arriba | 15 |
| 1.7.2 | Servidor y TLS | Configuración de puertos, variables y certificado | Solo se publica el puerto 80/443 del frontend | 15 |
| 1.7.3 | Verificación | Script de humo con 22 comprobaciones | 22 ok y 0 fallos | 15 |

### 1.8 Cierre

| Código | Paquete | Resultado | Criterio de aceptación | Semana |
| :-- | :-- | :-- | :-- | :--: |
| 1.8.1 | Plan de monitoreo | Métricas, umbrales, alertas y rutina diaria | Cada métrica tiene fuente y umbral numérico | 16 |
| 1.8.2 | Plan de mantenimiento | Correctivo, preventivo y evolutivo con calendario | Cada actividad tiene responsable y frecuencia | 17 |
| 1.8.3 | Documentación | Manual, guías, informes y expediente completo | Otra persona reproduce el entorno sin ayuda | 17–18 |
| 1.8.4 | Informe final | Documento de cierre y sustentación | Presentación de 15 minutos con demo funcionando | 18 |

## 4. Dependencias entre paquetes

| Paquete | Depende de | Motivo |
| :-- | :-- | :-- |
| 1.1.2 | 1.1.1 | No se planifica sin alcance aprobado |
| 1.2.3 | 1.2.1, 1.2.2 | Los requerimientos salen del problema y el proceso |
| 1.3.1 | 1.2.3 | El modelo de datos responde a las entidades del negocio |
| 1.3.2 | 1.3.1 | La arquitectura se decide sobre el modelo |
| 1.3.3 | 1.2.3 | Las pantallas cubren requerimientos, no ideas sueltas |
| 1.4.1 | 1.3.2 | La seguridad se implementa sobre la arquitectura definida |
| 1.4.2 | 1.4.1, 1.3.1 | Todo endpoint exige autenticación y tablas creadas |
| 1.4.3 | 1.4.2 | No hay cotización sin recepción |
| 1.4.4 | 1.4.3 | El consumo de repuestos depende de la orden de trabajo |
| 1.4.5 | 1.4.3, 1.4.4 | Se cobra una OT terminada y con repuestos valorizados |
| 1.4.6 | 1.4.3, 1.4.5 | El portal muestra datos que ya existen |
| 1.4.7 | 1.4.2 a 1.4.5 | Los reportes agregan datos de todo el flujo |
| 1.5.2 | 1.4.2 a 1.4.7, 1.5.1 | La pantalla consume la API y los componentes |
| 1.5.3 | 1.4.6, 1.5.1 | El portal consume la API pública y el diseño |
| 1.6.1 | 1.4.7 | Se prueba lo construido, no lo planeado |
| 1.6.2 | 1.6.1 | La seguridad se prueba sobre una suite estable |
| 1.7.1 | 1.6.1, 1.5.2, 1.5.3 | No se despliega lo que no compila ni pasa pruebas |
| 1.8.1 | 1.7.3 | Se monitorea lo que ya está desplegado |

## 5. Ruta crítica

La cadena más larga, que no admite retraso sin mover la entrega final:

```text
1.2.3 → 1.3.1 → 1.4.2 → 1.4.3 → 1.4.4 → 1.4.5 → 1.4.7 → 1.5.2 → 1.6.1 → 1.7.1 → 1.8.1 → 1.8.2
```

Nueve paquetes de la cadena están en el backend. Es la consecuencia de haber elegido que las
reglas del negocio vivan en el servidor: si la API no está, la pantalla no puede mostrar
nada real. El portal (1.4.6, 1.5.3) y los reportes (1.4.7) tienen holgura respecto de la
cadena porque consumen datos ya existentes.

**Holgura cero:** 1.4.2, 1.4.3, 1.4.5 y 1.6.1. Un día de retraso en cualquiera de ellos
mueve la fecha de despliegue.

## 6. Hitos y su relación con los paquetes

| Semana | Hito | Paquetes que lo cierran | Evaluación |
| :--: | :-- | :-- | :-- |
| 4 | Planificación aprobada | 1.1.1, 1.1.2, 1.2.1, 1.2.2, 1.2.3 | APF1 (20 %) |
| 8 | Diseño aprobado | 1.3.1, 1.3.2, 1.3.3, 1.3.4 | APF2 (20 %) |
| 12 | Flujo principal funcionando | 1.4.1 a 1.4.7, 1.5.1 a 1.5.3 | APF3 (20 %) |
| 14 | Pruebas y seguridad | 1.6.1, 1.6.2, 1.6.3 | Avance 70 % |
| 15 | Despliegue verificado | 1.7.1, 1.7.2, 1.7.3 | Avance 80 % |
| 16 | Monitoreo aprobado | 1.8.1 | Avance 90 % |
| 17 | Mantenimiento aprobado | 1.8.2 | Avance 100 % |
| 18 | Cierre y sustentación | 1.8.3, 1.8.4 | PROY (40 %) |

## 7. Estimación de esfuerzo

La estimación se expresa en persona-semana sobre un ciclo de 18 semanas con dos integrantes,
es decir 36 persona-semana de capacidad teórica. El reparto es una estimación, no una
medición del repositorio.

| Fase | Persona-semana | Porcentaje |
| :-- | --: | --: |
| 1.1 Gestión del proyecto | 3 | 8 % |
| 1.2 Inicio y modelo de negocio | 3 | 8 % |
| 1.3 Diseño | 4 | 11 % |
| 1.4 Backend | 12 | 33 % |
| 1.5 Frontend | 7 | 19 % |
| 1.6 Calidad | 4 | 11 % |
| 1.7 Despliegue | 2 | 6 % |
| 1.8 Cierre | 1 | 3 % |
| **Total** | **36** | **100 %** |

El backend concentra un tercio del esfuerzo, coherente con la ruta crítica: 21 controladores,
39 entidades y 12 migraciones frente a un frontend sin framework pesado.

### 7.1 Distribución por semana

| Semanas | Foco | Carga |
| :-- | :-- | :-- |
| 1–4 | Gestión, Lean Canvas, requerimientos | Baja |
| 5–8 | Modelo de datos, arquitectura, prototipos, BPM | Media |
| 9–12 | Backend y frontend del flujo completo | Alta |
| 13–14 | Pruebas y seguridad | Alta |
| 15 | Despliegue | Media |
| 16–17 | Monitoreo y mantenimiento | Baja |
| 18 | Informe final y sustentación | Media |

## 8. Control de cambios

Toda petición que no esté en el alcance del Charter se registra con cuatro datos: qué se
pide, por qué, qué paquete afecta y qué se sacrifica si se acepta. Se evalúa después de la
semana 18 salvo que bloquee un hito, en cuyo caso se decide en la reunión semanal. Las
funciones que ya quedaron fuera están listadas en el Charter y en el documento de
requerimientos.

---

## Anexo A. Figuras

La EDT se apoya en dos gráficos del expediente: el cronograma, que ubica los paquetes en las
18 semanas, y el flujo del proceso, que explica por qué la ruta crítica está en el backend.

![Figura A.1. Cronograma del proyecto: fases de desarrollo entre las versiones publicadas en el CHANGELOG](evidencia/anexo-c3-cronograma.png)

El cronograma cubre las versiones v1.0.0 a v2.14.0 del registro de cambios; las fases
posteriores (pruebas, despliegue y cierre) corresponden a los paquetes 1.6 a 1.8 del
diccionario y a las semanas 13 a 18 de la sección 6.

![Figura A.2. Flujo del proceso central en BPMN simplificado, con el rol que ejecuta cada actividad](evidencia/anexo-c4-proceso.png)

Cada actividad del flujo es un paquete del bloque 1.4. La dependencia en cadena que se ve en el
diagrama es la misma que produce la ruta crítica de la sección 5.
