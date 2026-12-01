# Plan de monitoreo — AutoGestión

| Campo | Detalle |
| :-- | :-- |
| **Documento** | Plan de monitoreo de la aplicación desplegada |
| **Curso** | Curso Integrador I: Sistemas Software — Sección 26318 |
| **Versión** | 1.0 — noviembre de 2026 |
| **Base** | Stack desplegado con Docker Compose: `autogestion_db`, `autogestion_backend`, `autogestion_frontend` |

---

## 1. Qué se monitorea y por qué

El taller no tiene un área de sistemas. Por eso el monitoreo se limita a lo que una persona
puede revisar en cinco minutos al empezar el día y a lo que el sistema puede avisar solo.

Se monitorean cuatro cosas, en este orden de importancia:

1. **¿Está arriba?** Si el portal no responde, el taller no puede registrar ni cobrar.
2. **¿Responde rápido?** Una pantalla lenta se abandona y vuelve el cuaderno.
3. **¿Se está llenando el disco?** La base de datos crece con cada comprobante y cada foto.
4. **¿Alguien está intentando entrar sin permiso?** Los intentos fallidos repetidos son la
   señal más temprana de un ataque.

## 2. Estado actual medido

Antes de proponer métricas se midió lo que el despliegue entrega hoy. Estos son los datos
reales de la sesión de verificación, no una suposición:

| Aspecto | Estado medido | Consecuencia |
| :-- | :-- | :-- |
| Healthcheck de `db` | Configurado con `pg_isready` | El backend espera a la base antes de arrancar |
| Healthcheck de `backend` | Configurado contra `/actuator/health` | Docker reinicia el servicio si deja de responder |
| Healthcheck de `frontend` | Configurado contra `/offline.html` | Nginx caído se detecta y se reinicia |
| Reinicio automático | `restart=unless-stopped` en los tres servicios | El sistema vuelve solo tras reiniciar el servidor |
| Límite de memoria | `mem=0` (sin límite) | Un pico puede consumir toda la memoria del host |
| Límite de CPU | `nanoCpus=0` (sin límite) | Una consulta pesada puede acaparar el procesador |
| Rotación de logs | `json-file` con `max-size=10m` y `max-file=3` | Cada servicio conserva como máximo 30 MB de log |
| Usuario del backend | Proceso corriendo como `uid=0` | Un fallo en la aplicación corre con privilegios de root |
| Actuator | Directo en 8080, `health` responde 200; por Nginx, `/api/actuator/health` responde 401 | El health sirve para el chequeo interno, no aún para un monitor externo |
| HSTS | Ausente (el ambiente local es HTTP) | Se activa al publicar con TLS |

Estos huecos están registrados además en la sección 12 del informe de
[DESPLIEGUE.md](DESPLIEGUE.md).

## 3. Métricas propuestas

| Nº | Métrica | Fuente | Umbral de alerta | Frecuencia |
| :--: | :-- | :-- | :-- | :-- |
| M-01 | Disponibilidad del portal | Petición HTTP a la portada desde fuera | Falla 3 veces seguidas | 1 minuto |
| M-02 | Disponibilidad de la API | Petición a un endpoint público del portal | Código distinto de 200 | 1 minuto |
| M-03 | Latencia de la API | Tiempo de respuesta del endpoint público | Más de 2 s en promedio de 5 min | 5 minutos |
| M-04 | Tasa de error del servidor | Proporción de respuestas 5xx en Nginx | Más de 1 % en 15 min | 5 minutos |
| M-05 | Estado de la base de datos | `pg_isready` y consulta simple | Falla | 1 minuto |
| M-06 | Espacio en disco | Uso del volumen de datos | Más de 80 % | 15 minutos |
| M-07 | Crecimiento de la base | Tamaño del volumen `pgdata` | Más de 20 % en un mes | Diario |
| M-08 | Memoria por contenedor | `docker stats` | Más de 80 % del límite asignado | 5 minutos |
| M-09 | Reinicios inesperados | Contador de reinicio del contenedor | Cualquier incremento | Cada evento |
| M-10 | Intentos de login fallidos | Log del backend, códigos 401 | Más de 20 en 10 minutos desde una IP | 10 minutos |
| M-11 | Uso del límite de consulta de documento | Log del filtro de límites | Bloqueos repetidos en el mismo día | Diario |
| M-12 | Respaldo completado | Archivo de respaldo del día | No existe el respaldo de ayer | Diario |
| M-13 | Comprobantes emitidos | Consulta a la tabla de comprobantes | Caída a cero en un día hábil | Diario |
| M-14 | Alertas de stock | `GET /api/inventario/alertas` | Más de 10 productos en el mínimo | Semanal |

## 4. Cómo obtener cada métrica hoy

| Métrica | Comando o ruta | Nota |
| :-- | :-- | :-- |
| M-01, M-02 | `curl -o /dev/null -w "%{http_code} %{time_total}" http://localhost:5501/` | Se puede ejecutar desde fuera del servidor |
| M-03, M-04 | Log de acceso de Nginx y `docker logs autogestion_frontend` | Nginx registra código y tiempo por petición |
| M-05 | `docker exec autogestion_db pg_isready -U autogestion` | Ya lo usa el healthcheck |
| M-06, M-07 | `df -h` y `docker system df -v` | El volumen `pgdata` es el que más crece |
| M-08, M-09 | `docker stats --no-stream` y `docker inspect -f '{{.RestartCount}}'` | No hay agente; se revisa a mano |
| M-10, M-11 | `docker logs autogestion_backend` filtrando por código y ruta | Los logs no rotan todavía |
| M-12 | Listado del directorio de respaldos | Ver el plan de mantenimiento |
| M-13 | `GET /api/reportes/indicadores` con sesión ADMIN | Es la misma cifra que ve el dueño |

## 5. Rutina de revisión

| Momento | Quién | Qué hace | Tiempo |
| :-- | :-- | :-- | :-- |
| Cada mañana | Encargado del taller | Abre el portal, entra al panel y confirma que el dashboard carga con datos del día | 2 min |
| Cada mañana | Encargado del taller | Revisa que el respaldo de ayer exista | 1 min |
| Cada lunes | Responsable técnico | Revisa espacio en disco, reinicios y logs de error de la semana | 15 min |
| Cada mes | Responsable técnico | Revisa crecimiento de la base, alertas de stock y bloqueos por límite | 30 min |
| Cada mes | Responsable técnico | Revisa el ensayo de restauración que ejecuta el cron el día 1 | 10 min |
| Cada trimestre | Responsable técnico | Restauración completa en un entorno aparte | 1 hora |

## 6. Alertas y escalamiento

| Severidad | Ejemplo | Quién responde | Tiempo objetivo |
| :-- | :-- | :-- | :-- |
| Crítica | El portal no responde o la base no acepta conexiones | Responsable técnico | 30 minutos |
| Alta | Errores 5xx sostenidos, disco sobre 90 % | Responsable técnico | 2 horas |
| Media | Latencia sobre el umbral, reinicios repetidos | Responsable técnico | 1 día |
| Baja | Alertas de stock, bloqueos de consulta aislados | Encargado del taller | 1 semana |

Sin un servicio de alertas contratado, la vía es directa: el encargado avisa por teléfono y
el responsable revisa los comandos de la sección 4. Cuando el sistema crezca, el mismo cuadro
se puede conectar a un servicio de monitoreo externo.

## 7. Qué falta para un monitoreo automático

| Pendiente | Por qué importa | Esfuerzo |
| :-- | :-- | :-- |
| Exponer un endpoint de salud sin autenticación, restringido por IP | Hoy Actuator responde 401 y ningún monitor externo puede leerlo | Bajo |
| Healthchecks y reinicio automático | **Implementados en diciembre de 2026** (ver `PLAN_MANTENIMIENTO.md` §3.3) | Hecho |
| Limitar memoria y CPU por servicio | Evita que un pico tumbe el host | Bajo |
| Ejecutar el contenedor del backend con usuario sin privilegios | Reduce el daño de una vulnerabilidad | Medio |
| Activar HSTS y TLS | Requisito para producción real | Medio |
| Instalar un monitor externo con alertas | Detecta caídas sin que nadie mire | Medio |

Los healthchecks, el reinicio automático y la rotación de logs ya están aplicados en
`docker-compose.yml`. Quedan los límites de recursos, el usuario sin privilegios y el
monitor externo con alertas.

## 8. Indicadores de negocio que también se vigilan

El monitoreo no es solo técnico. Si el sistema está arriba pero nadie lo usa, algo falla en
la adopción.

| Indicador | Dónde se ve | Señal de alarma |
| :-- | :-- | :-- |
| Recepciones por día | Dashboard y reportes | Cae a cero en un día hábil |
| Cotizaciones aprobadas | Reportes | Menos del 40 % de las enviadas |
| Tiempo de recepción | Guion manual | Más de 2 minutos |
| Comprobantes anulados | Reportes | Más del 5 % del total |
| Consultas al portal | Log de acceso del portal | Nadie usa el portal en una semana |

## 9. Registro de incidentes

Cada incidente se anota con cinco datos, aunque sea en un cuaderno: qué se vio, cuándo, a
quién afectó, qué se hizo y qué se cambió para que no vuelva a pasar. Sin ese último dato el
incidente se repite.

| Campo | Ejemplo |
| :-- | :-- |
| Síntoma | El portal mostraba error al consultar una placa |
| Detección | Aviso del recepcionista a las 9:40 |
| Causa | La base había alcanzado el límite de conexiones |
| Acción | Reinicio del backend y ajuste del pool |
| Prevención | Alerta de conexiones y límite de memoria revisado |

---

## Anexo A. Figuras

Las métricas de este plan se leen en dos pantallas del sistema; se incluyen para que quien
monitorea sepa de dónde sale cada número antes de ir a la base de datos o al log.

![Figura A.1. Dashboard del personal: indicadores de órdenes, ingresos e inventario](evidencia/figura-8-dashboard.png)

![Figura A.2. Módulo de reportes por rango de fechas, con exportación a Excel y PDF](evidencia/figura-9-reportes.png)
