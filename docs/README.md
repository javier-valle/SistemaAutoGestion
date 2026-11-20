# Documentación — AutoGestión

Esta carpeta reúne la documentación de apoyo del sistema y el expediente del curso
integrador. Las capturas, diagramas y registros que lo respaldan están en `evidencia/`.

## Documentos

| Documento | Para qué sirve | A quién está dirigido |
| :-- | :-- | :-- |
| [LEAN_CANVAS.md](LEAN_CANVAS.md) | Modelo de negocio: problema, segmento, propuesta de valor, métricas y supuestos | Planificación y entrega académica |
| [PROJECT_CHARTER.md](PROJECT_CHARTER.md) | Acta de constitución: objetivos, alcance, entregables, hitos, riesgos y criterios de éxito | Planificación y entrega académica |
| [EDT_WBS.md](EDT_WBS.md) | Estructura de desglose del trabajo, diccionario de 28 paquetes, dependencias y ruta crítica | Planificación y seguimiento |
| [REQUERIMIENTOS.md](REQUERIMIENTOS.md) | Requerimientos funcionales y no funcionales con trazabilidad a endpoint, prueba y pantalla | Desarrollo, pruebas y auditoría |
| [PROTOTIPOS_UX.md](PROTOTIPOS_UX.md) | Inventario de pantallas del panel y del portal, flujo por rol y sistema de diseño | Diseño y desarrollo |
| [GUIA_DESARROLLO.md](GUIA_DESARROLLO.md) | Arquitectura, capas, decisiones técnicas y cómo extender el código | Quien mantiene el sistema |
| [GUIA_SISTEMA_DISENO.md](GUIA_SISTEMA_DISENO.md) | Sistema de diseño aplicado: tokens, componentes y reglas de la interfaz | Diseño y desarrollo |
| [MANUAL_USUARIO.md](MANUAL_USUARIO.md) | Manual vigente: qué es el sistema, cómo entrar y qué hace cada rol | Personal del taller |
| [PLAN_PRUEBAS.md](PLAN_PRUEBAS.md) | Estrategia por niveles, inventario de las 36 clases de prueba, 30 casos y guion manual | Pruebas y auditoría |
| [DESPLIEGUE.md](DESPLIEGUE.md) | Informe de despliegue: construcción con Maven, JAR frente a WAR, requisitos del servidor, problemas, verificación y medidas de seguridad | Desarrollo, operación y entrega académica |
| [GUIA_DESPLIEGUE_SERVIDOR.md](GUIA_DESPLIEGUE_SERVIDOR.md) | Pasos para publicar en un servidor real: Docker, dominio, TLS, respaldos y actualización | Operación |
| [PLAN_MONITOREO.md](PLAN_MONITOREO.md) | Métricas, umbrales, rutina diaria y estado medido del monitoreo actual | Operación |
| [PLAN_MANTENIMIENTO.md](PLAN_MANTENIMIENTO.md) | Mantenimiento correctivo, preventivo y evolutivo, calendario, respaldos y deuda técnica | Operación |
| [AUDITORIA_INTEGRAL_2026-11.md](AUDITORIA_INTEGRAL_2026-11.md) | Auditoría integral de noviembre: arquitectura, deuda técnica, correcciones aplicadas, verificación y pendientes | Desarrollo y auditoría |
| [permisos.md](permisos.md) | Matriz de permisos por rol y dónde se aplican | Desarrollo y auditoría |
| [politicas-README.md](politicas-README.md) | Marco legal de datos personales y estado técnico | Administración del taller |
| [INFORME_FINAL.md](INFORME_FINAL.md) | Informe de cierre: resultados, cumplimiento de objetivos, lecciones y recomendaciones | Entrega académica y dirección del proyecto |

## PDF del expediente

Los diecisiete documentos tienen su versión PDF, generada desde el Markdown. Todas incluyen
portada, índice con números de página, marcadores en el panel lateral del lector y las figuras
del expediente.

| PDF | Markdown | Páginas |
| :-- | :-- | --: |
| [Lean_Canvas_AutoGestion.pdf](Lean_Canvas_AutoGestion.pdf) | `LEAN_CANVAS.md` | 6 |
| [Project_Charter_AutoGestion.pdf](Project_Charter_AutoGestion.pdf) | `PROJECT_CHARTER.md` | 7 |
| [EDT_WBS_AutoGestion.pdf](EDT_WBS_AutoGestion.pdf) | `EDT_WBS.md` | 10 |
| [Requerimientos_AutoGestion.pdf](Requerimientos_AutoGestion.pdf) | `REQUERIMIENTOS.md` | 11 |
| [Prototipos_UX_AutoGestion.pdf](Prototipos_UX_AutoGestion.pdf) | `PROTOTIPOS_UX.md` | 9 |
| [Guia_Desarrollo_AutoGestion.pdf](Guia_Desarrollo_AutoGestion.pdf) | `GUIA_DESARROLLO.md` | 6 |
| [Guia_Sistema_Diseno_AutoGestion.pdf](Guia_Sistema_Diseno_AutoGestion.pdf) | `GUIA_SISTEMA_DISENO.md` | 9 |
| [Manual_Usuario_AutoGestion.pdf](Manual_Usuario_AutoGestion.pdf) | `MANUAL_USUARIO.md` | 27 |
| [Manual_Usuario_AutoGestion.docx](Manual_Usuario_AutoGestion.docx) | El manual en Word, con portada, índice, tablas e imágenes | — |
| [Plan_Pruebas_AutoGestion.pdf](Plan_Pruebas_AutoGestion.pdf) | `PLAN_PRUEBAS.md` | 8 |
| [Despliegue_AutoGestion.pdf](Despliegue_AutoGestion.pdf) | `DESPLIEGUE.md` | 12 |
| [Guia_Despliegue_Servidor_AutoGestion.pdf](Guia_Despliegue_Servidor_AutoGestion.pdf) | `GUIA_DESPLIEGUE_SERVIDOR.md` | 7 |
| [Plan_Monitoreo_AutoGestion.pdf](Plan_Monitoreo_AutoGestion.pdf) | `PLAN_MONITOREO.md` | 7 |
| [Plan_Mantenimiento_AutoGestion.pdf](Plan_Mantenimiento_AutoGestion.pdf) | `PLAN_MANTENIMIENTO.md` | 8 |
| [Auditoria_Integral_AutoGestion.pdf](Auditoria_Integral_AutoGestion.pdf) | `AUDITORIA_INTEGRAL_2026-11.md` | 8 |
| [Informe_Final_AutoGestion.pdf](Informe_Final_AutoGestion.pdf) | `INFORME_FINAL.md` | 10 |
| [Permisos_AutoGestion.pdf](Permisos_AutoGestion.pdf) | `permisos.md` | 4 |
| [Politicas_Datos_AutoGestion.pdf](Politicas_Datos_AutoGestion.pdf) | `politicas-README.md` | 4 |

## Cómo se generan los PDF y los Word

Los PDF se generan desde su Markdown con `docs/herramientas/md2pdf.py` (reportlab), el mismo
que usa el proyecto para no depender de Word ni de LibreOffice. Para rehacer todo el
expediente de una vez:

```bash
cd docs
while read -r md pdf; do python herramientas/md2pdf.py "$md" "$pdf"; done <<'EOF'
LEAN_CANVAS.md Lean_Canvas_AutoGestion.pdf
PROJECT_CHARTER.md Project_Charter_AutoGestion.pdf
EDT_WBS.md EDT_WBS_AutoGestion.pdf
REQUERIMIENTOS.md Requerimientos_AutoGestion.pdf
PROTOTIPOS_UX.md Prototipos_UX_AutoGestion.pdf
GUIA_DESARROLLO.md Guia_Desarrollo_AutoGestion.pdf
GUIA_SISTEMA_DISENO.md Guia_Sistema_Diseno_AutoGestion.pdf
MANUAL_USUARIO.md Manual_Usuario_AutoGestion.pdf
PLAN_PRUEBAS.md Plan_Pruebas_AutoGestion.pdf
DESPLIEGUE.md Despliegue_AutoGestion.pdf
GUIA_DESPLIEGUE_SERVIDOR.md Guia_Despliegue_Servidor_AutoGestion.pdf
PLAN_MONITOREO.md Plan_Monitoreo_AutoGestion.pdf
PLAN_MANTENIMIENTO.md Plan_Mantenimiento_AutoGestion.pdf
AUDITORIA_INTEGRAL_2026-11.md Auditoria_Integral_AutoGestion.pdf
INFORME_FINAL.md Informe_Final_AutoGestion.pdf
permisos.md Permisos_AutoGestion.pdf
politicas-README.md Politicas_Datos_AutoGestion.pdf
EOF
```

Un solo documento:

```bash
python docs/herramientas/md2pdf.py docs/PLAN_PRUEBAS.md docs/Plan_Pruebas_AutoGestion.pdf
```

Qué hace el generador:

- Arma el índice con los `#` y `##`, con los números de página definitivos y marcadores en el
  lector. Si el documento no repite `#`, los `##` son el primer nivel.
- Ajusta el ancho de cada columna al contenido, parte los identificadores largos por sus
  separadores (`/`, `-`, `_`, `.`) y respeta la alineación que marca el Markdown (`--:`,
  `:--:`), de modo que ninguna tabla se sale del marco.
- Inserta las figuras con `![pie](ruta.png)` relativa al Markdown y no las separa de su pie
  de foto.

Los `.docx` se actualizan con `python-docx` mediante
`docs/herramientas/actualizar_docx.py`, que añade las novedades al final del documento,
mantiene las imágenes ya incluidas y sincroniza las cifras (36 clases de prueba, 160 pruebas,
versión 2.24.0). El Markdown es la fuente; si cambia un dato, se cambia ahí y se regeneran las
versiones. Las capturas que usa el manual están en `assets/capturas/`.

## Pruebas de humo del despliegue

Con el stack levantado (`docker compose up -d`), este script comprueba disponibilidad,
cabeceras de seguridad, autenticación, exposición de Actuator, CORS y límites de tamaño.
Solo lee y devuelve código 1 si algo falla:

```bash
bash docs/herramientas/smoke-despliegue.sh
```

## Evidencia del informe

`docs/evidencia/` guarda las capturas y los registros que respaldan el Avance de Proyecto
Final 3: Javadoc, salida de la suite de pruebas, diagramas (modelo de datos, arquitectura,
cronograma, flujo del proceso), capturas de pantalla y evidencia del repositorio en GitHub.
Se versiona en Git a propósito: es parte del entregable, no material temporal.
