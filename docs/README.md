# Documentación — AutoGestión

Esta carpeta reúne la documentación de apoyo del sistema y el informe del Avance de
Proyecto Final 3. Las capturas, diagramas y registros que lo respaldan están en
`evidencia/`.

| Documento | Para qué sirve | A quién está dirigido |
| :-- | :-- | :-- |
| [GUIA_DESARROLLO.md](GUIA_DESARROLLO.md) | Arquitectura, capas, decisiones técnicas y cómo extender el código | Quien mantiene el sistema |
| [MANUAL_USUARIO.md](MANUAL_USUARIO.md) | Manual vigente: qué es el sistema, cómo entrar y qué hace cada rol | Personal del taller |
| [Manual_Usuario_AutoGestion.docx](Manual_Usuario_AutoGestion.docx) | El mismo manual en Word, con portada, índice, tablas e imágenes para imprimir o entregar | Personal del taller y entrega académica |
| [Manual_Usuario_AutoGestion.pdf](Manual_Usuario_AutoGestion.pdf) | Versión PDF del mismo manual, para enviar o imprimir sin depender de Word | Personal del taller y entrega académica |
| [Auditoria_Seguridad_AutoGestion.pdf](Auditoria_Seguridad_AutoGestion.pdf) | Informe de la auditoría de seguridad: las 5 pruebas, hallazgos, evidencia y correcciones de noviembre 2026 | Desarrollo, auditoría y entrega académica |
| [AUDITORIA_SEGURIDAD.md](AUDITORIA_SEGURIDAD.md) | Fuente en Markdown del informe anterior (se exporta a PDF) | Desarrollo y auditoría |
| [AUDITORIA_INTEGRAL_2026-11.md](AUDITORIA_INTEGRAL_2026-11.md) | Auditoría integral de noviembre: arquitectura, deuda técnica, correcciones aplicadas, verificación y pendientes | Desarrollo y auditoría |
| [Auditoria_Integral_AutoGestion.pdf](Auditoria_Integral_AutoGestion.pdf) | El mismo informe integral en PDF | Desarrollo, auditoría y entrega académica |
| [permisos.md](permisos.md) | Matriz de permisos por rol y dónde se aplican | Desarrollo y auditoría |
| [politicas-README.md](politicas-README.md) | Marco legal de datos personales y estado técnico | Administración del taller |

## Cómo se generan los PDF y los Word

Los PDF se generan desde su Markdown con `docs/herramientas/md2pdf.py` (reportlab), el mismo
que usa el proyecto para no depender de Word ni de LibreOffice:

```bash
python docs/herramientas/md2pdf.py docs/AUDITORIA_INTEGRAL_2026-11.md docs/Auditoria_Integral_AutoGestion.pdf
python docs/herramientas/md2pdf.py docs/AUDITORIA_SEGURIDAD.md docs/Auditoria_Seguridad_AutoGestion.pdf
python docs/herramientas/md2pdf.py docs/MANUAL_USUARIO.md docs/Manual_Usuario_AutoGestion.pdf
```

Los `.docx` se actualizan con `python-docx` mediante
`docs/herramientas/actualizar_docx.py`, que añade las novedades al final del documento y
mantiene las imágenes ya incluidas. El Markdown es la fuente; si cambia un dato, se cambia
ahí y se regeneran las tres versiones. Las capturas que usa el manual están en
`assets/capturas/`.

## Evidencia del informe

`docs/evidencia/` guarda las capturas y los registros que respaldan el Avance de Proyecto
Final 3: Javadoc, salida de la suite de pruebas, diagramas (modelo de datos, arquitectura,
cronograma, flujo del proceso), capturas de pantalla y evidencia del repositorio en GitHub.
Se versiona en Git a propósito: es parte del entregable, no material temporal.
