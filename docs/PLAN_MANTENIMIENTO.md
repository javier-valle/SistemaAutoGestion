# Plan de mantenimiento — AutoGestión

| Campo | Detalle |
| :-- | :-- |
| **Documento** | Plan de mantenimiento correctivo, preventivo y evolutivo |
| **Curso** | Curso Integrador I: Sistemas Software — Sección 26318 |
| **Versión** | 1.0 — noviembre de 2026 |
| **Base** | Sistema en producción con Docker Compose y migraciones Flyway |

---

## 1. Principio

Un sistema no se termina cuando se despliega: empieza a envejecer. Este plan define qué se
hace para que siga funcionando sin que alguien tenga que recordarlo de memoria.

Tres tipos de mantenimiento, con disparadores distintos:

| Tipo | Se dispara cuando | Ejemplo en este sistema |
| :-- | :-- | :-- |
| Correctivo | Algo falla | El comprobante sale sin QR |
| Preventivo | Llega la fecha o el umbral | Respaldo diario, revisión mensual de dependencias |
| Evolutivo | Cambia una necesidad del taller | Agregar una forma de pago nueva |

## 2. Mantenimiento correctivo

### 2.1 Flujo de atención

```text
1. Reporte del usuario (qué hizo, qué esperaba, qué pasó)
2. Reproducir en un entorno aparte
3. Clasificar la severidad
4. Corregir en una rama
5. Prueba que demuestre el fallo y luego lo cubra
6. Revisión y despliegue
7. Aviso al usuario y registro del incidente
```

### 2.2 Severidades y plazos

| Severidad | Definición | Ejemplo | Plazo de corrección |
| :-- | :-- | :-- | :-- |
| S1 Crítica | El taller no puede operar | No se puede emitir comprobantes | 4 horas |
| S2 Alta | Una función principal falla, hay alternativa manual | El portal no muestra el estado | 1 día |
| S3 Media | Función secundaria o error de cálculo menor | Un reporte no ordena bien | 1 semana |
| S4 Baja | Detalle visual o texto | Una etiqueta mal escrita | Próxima versión |

### 2.3 Regla que no se rompe

Ninguna corrección se aplica directamente sobre la base de datos de producción. Todo cambio
de esquema va por una migración Flyway nueva (`V13`, `V14`, …). Las migraciones aplicadas no
se editan nunca: si una quedó mal, se corrige con otra.

## 3. Mantenimiento preventivo

### 3.1 Calendario

| Frecuencia | Actividad | Responsable | Cómo se verifica |
| :-- | :-- | :-- | :-- |
| Diario | Respaldo de la base de datos | Tarea programada | El archivo del día existe y pesa lo esperado |
| Diario | Revisar que el portal responda | Encargado del taller | Abre el portal y ve el dashboard |
| Semanal | Revisar espacio en disco y logs de error | Responsable técnico | `df -h` y búsqueda de 5xx |
| Semanal | Revisar alertas de stock | Almacenero | Pestaña de inventario |
| Mensual | Actualizar dependencias de seguridad del backend y del frontend | Responsable técnico | `mvn versions:display-dependency-updates` |
| Mensual | Revisar usuarios activos y claves del equipo | Administrador | Pantalla de equipo |
| Mensual | Revisar crecimiento de la base | Responsable técnico | Tamaño del volumen |
| Trimestral | Restaurar un respaldo en entorno de prueba | Responsable técnico | El sistema levanta con los datos |
| Trimestral | Revisar certificado TLS y su renovación | Responsable técnico | Fecha de vencimiento |
| Semestral | Revisar y actualizar la imagen base de Java y de Nginx | Responsable técnico | Nuevas etiquetas fijas |
| Anual | Revisar la política de privacidad y el registro de consentimientos | Administrador | Documento firmado |

### 3.2 Respaldo y restauración

Respaldo lógico diario, comprimido, fuera del volumen de datos y automatizado con
`scripts/backup.sh`:

```bash
# Respaldo diario: comprime, verifica gzip y cabecera, y aplica retención
bash scripts/backup.sh

# Ensayo de restauración en una base temporal (no toca producción)
CONFIRMAR=SI bash scripts/restore.sh --ensayo "$(ls -1t backups/diario/*.sql.gz | head -1)"
```

Reglas del respaldo:

- Se conservan los últimos 14 diarios, 8 semanales y 12 mensuales.
- El respaldo se guarda en otra máquina o en almacenamiento externo; un respaldo en el mismo
  disco no protege de la falla del disco.
- La restauración se prueba cada mes: el cron del día 1 ejecuta el ensayo sobre una base
  temporal. Un respaldo que nunca se restauró no es un respaldo: es una esperanza.
- El respaldo incluye la base, no el código: el código vive en Git y se puede reconstruir.

### 3.3 Automatización implementada

| Pieza | Qué hace | Cómo se usa |
| :-- | :-- | :-- |
| `scripts/backup.sh` | `pg_dump` comprimido, verificación de gzip y cabecera, copia semanal los domingos, mensual el día 1 y retención 14/8/12 | `bash scripts/backup.sh` (cron lo ejecuta a las 02:30) |
| `scripts/restore.sh` | Restaura un respaldo, verifica tablas y conteos, y detiene/levanta el backend | `CONFIRMAR=SI bash scripts/restore.sh <archivo>` |
| `scripts/restore.sh --ensayo` | Restaura en `autogestion_ensayo`, cuenta tablas y la elimina; no toca producción | `CONFIRMAR=SI bash scripts/restore.sh --ensayo <archivo>` |
| `scripts/crontab.autogestion` | Respaldo diario a las 02:30 y ensayo de restauración el día 1 a las 03:30 | `bash scripts/instalar-cron.sh` |
| `docs/herramientas/smoke-despliegue.sh` | 22 comprobaciones de humo sobre el stack | `bash docs/herramientas/smoke-despliegue.sh` |

Verificación del 2026-12-01: respaldo de 14 KB, restauración de ensayo con 29 tablas,
7 clientes, 19 órdenes y 16 comprobantes, y script de humo en 22 ok.

### 3.4 Gestión de dependencias

| Componente | Origen | Cómo se actualiza |
| :-- | :-- | :-- |
| Spring Boot y librerías Java | `backend/pom.xml` | Actualizar versión, compilar, correr las 160 pruebas |
| Imagen de Java | `backend/Dockerfile` | Cambiar la etiqueta fija, reconstruir y verificar |
| Imagen de Nginx | `frontend/Dockerfile` | Igual que la anterior |
| PostgreSQL | `database/Dockerfile` | Probar la migración de datos en un entorno aparte antes |
| Librerías del frontend | Sin gestor de paquetes | Se actualizan a mano si se agrega alguna |

Hoy las imágenes usan etiquetas flotantes (`nginx:alpine`, `eclipse-temurin:21-jre-alpine`,
frontend `latest`). Eso significa que una reconstrucción puede traer una versión distinta sin
que nadie lo decida. La corrección recomendada es fijar etiquetas por versión y digest.

## 4. Mantenimiento evolutivo

### 4.1 Cómo entra un cambio

Toda mejora nueva sigue el mismo camino que un requerimiento: se registra, se evalúa su
impacto en alcance, tiempo y datos, y se decide si entra en la siguiente versión. No se
implementa sobre la marcha porque "es rápido".

### 4.2 Candidatos ya identificados

| Mejora | Valor | Impacto técnico |
| :-- | :-- | :-- |
| Formulario de derechos ARCO en el portal | Cumple la política de privacidad sin depender del correo | Bajo |
| Notificación automática por WhatsApp | Avisa al cliente sin que el recepcionista copie el enlace | Medio, requiere API externa |
| Comparación entre periodos en reportes | El dueño ve si mejoró el mes | Bajo |
| Multi-sucursal | Permite crecer a más de un local | Alto, toca todo el modelo |
| Facturación electrónica ante SUNAT | Elimina el facturador aparte | Alto, requiere certificado y homologación |
| Lectura de código de barras | Acelera el inventario | Medio, requiere hardware |
| Modo sin conexión con sincronización | Recepción aunque se caiga el internet | Alto |

### 4.3 Versionado

Se usa versionado semántico con un registro en el `README.md` del repositorio:

| Cambio | Cuándo se sube |
| :-- | :-- |
| Corrección | `2.24.1` |
| Función nueva compatible | `2.25.0` |
| Cambio que rompe compatibilidad o de esquema | `3.0.0` |

Cada versión deja: qué cambió, por qué, qué migraciones trae y cómo revertir.

## 5. Procedimiento de actualización

```text
1. Respaldo de la base antes de tocar nada
2. Traer el código nuevo y revisar las migraciones incluidas
3. Compilar y correr la suite completa en local
4. Reconstruir las imágenes
5. Levantar el stack
6. Verificar con el script de humo (22 comprobaciones)
7. Revisar los logs de los primeros minutos
8. Avisar al taller qué cambió
```

Si algo falla en el paso 6, se vuelve a la imagen anterior y se restaura el respaldo solo si
la migración ya se aplicó. Las migraciones son la parte delicada: avanzar es fácil, volver
atrás requiere el respaldo.

## 6. Roles y responsabilidades

| Actividad | Encargado del taller | Responsable técnico | Administrador del sistema |
| :-- | :-- | :-- | :-- |
| Reportar fallos | Sí | — | — |
| Revisar el portal cada mañana | Sí | — | — |
| Respaldos y restauración | — | Sí | — |
| Actualizar dependencias | — | Sí | — |
| Gestionar usuarios y claves | — | — | Sí |
| Aprobar cambios de alcance | Sí | — | Sí |
| Revisar privacidad y consentimientos | — | — | Sí |

En un taller pequeño estas tres figuras pueden ser dos personas o incluso una. Lo importante
es que cada actividad tenga un nombre asignado, no que existan tres cargos.

## 7. Registro de mantenimiento

| Fecha | Tipo | Qué se hizo | Versión | Verificación |
| :-- | :-- | :-- | :-- | :-- |
| 2026-11 | Preventivo | Verificación del despliegue con script de humo | 2.24.0 | 22 ok, 0 fallos |
| 2026-11 | Preventivo | Suite completa de pruebas | 2.24.0 | 160 en verde |
| 2026-11 | Correctivo | Revisión de los cinco controles de seguridad | 2.24.0 | Sin hallazgos altos abiertos |
| 2026-12 | Preventivo | Respaldo automatizado y ensayo de restauración | 2.25.0 | 29 tablas restauradas en la base de ensayo |
| 2026-12 | Preventivo | Endurecimiento de Compose: restart, healthchecks y rotación de logs | 2.25.0 | 3 contenedores healthy; 30 MB máximo por log |

Las filas siguientes se agregan a medida que ocurren. Un registro vacío no significa que no
haya pasado nada: significa que nadie lo anotó.

## 8. Deuda técnica conocida

| Deuda | Riesgo | Prioridad |
| :-- | :-- | :-- |
| Respaldo en el mismo disco | Un fallo del disco se lleva datos y respaldos | Alta |
| Sin límites de memoria y CPU | Un pico afecta al host | Alta |
| Backend corriendo como root | Mayor daño ante una vulnerabilidad | Media |
| Imágenes con etiqueta flotante | Una reconstrucción cambia versiones sin control | Media |
| Actuator inaccesible para monitoreo | No se puede vigilar desde fuera | Media |
| Sin pruebas de interfaz automatizadas | Un cambio puede romper una pantalla | Media |
| Sin formulario ARCO en el portal | El derecho se ejerce solo por correo | Baja |

El detalle de estas brechas, con las mediciones que las sustentan, está en la sección 12 del
informe de [DESPLIEGUE.md](DESPLIEGUE.md).

---

## Anexo A. Figuras

El alcance del mantenimiento se entiende con dos gráficos: la arquitectura, que dice qué capa
toca cada cambio, y el modelo de datos, que dice qué se rompe si una migración sale mal.

![Figura A.1. Arquitectura por capas con el patrón Strategy de ProveedorDocumento y la seguridad transversal](evidencia/anexo-c2-arquitectura.png)

![Figura A.2. Modelo de datos del núcleo operativo, elaborado desde las migraciones Flyway V1 a V12](evidencia/anexo-c1-modelo-datos.png)
