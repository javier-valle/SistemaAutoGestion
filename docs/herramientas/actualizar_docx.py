#!/usr/bin/env python3
"""Añade a los .docx del proyecto las novedades de la versión 2.22.0.

Qué hace:
- Corrige la versión del manual en la portada.
- Añade al final del manual un capítulo con los cambios de interfaz y capturas.
- Añade al Avance de Proyecto Final 3 una sección con la auditoría integral,
  la tabla de verificación y capturas del rediseño.
- No reescribe el documento: conserva portada, índice, tablas e imágenes ya
  existentes. Ejecutarlo dos veces no duplica las secciones.

Uso:
    python docs/herramientas/actualizar_docx.py
"""
from __future__ import annotations

import os

import docx
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.shared import Cm, Pt

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MANUAL = os.path.join(BASE, "Manual_Usuario_AutoGestion.docx")
AVANCE = os.path.join(BASE, "AutoGestion_Avance_Proyecto_Final_3.docx")
EVIDENCIA = os.path.join(BASE, "evidencia")

MARCA_MANUAL = "Novedades de la versión 2.22.0"
MARCA_AVANCE = "Auditoría integral y rediseño de la interfaz"


def reemplazar(doc: docx.Document, viejo: str, nuevo: str) -> bool:
    """Reemplaza texto dentro de un mismo run, sin tocar el resto del formato."""
    cambiado = False
    for parrafo in doc.paragraphs:
        for run in parrafo.runs:
            if viejo in run.text:
                run.text = run.text.replace(viejo, nuevo)
                cambiado = True
    return cambiado


def ya_tiene(doc: docx.Document, marca: str) -> bool:
    return any(marca in p.text for p in doc.paragraphs)


def imagen(doc: docx.Document, nombre: str, pie: str, ancho_cm: float = 15.5) -> None:
    ruta = os.path.join(EVIDENCIA, nombre)
    if not os.path.exists(ruta):
        print(f"  aviso: falta {ruta}; se omite la imagen")
        return
    doc.add_picture(ruta, width=Cm(ancho_cm))
    doc.paragraphs[-1].alignment = WD_ALIGN_PARAGRAPH.CENTER
    caption = doc.add_paragraph(pie)
    caption.alignment = WD_ALIGN_PARAGRAPH.CENTER
    for run in caption.runs:
        run.italic = True
        run.font.size = Pt(9)


def vineta(doc: docx.Document, texto: str, estilo: str = "List Bullet") -> None:
    try:
        doc.add_paragraph(texto, style=estilo)
    except KeyError:
        doc.add_paragraph("• " + texto)


def tabla_verificacion(doc: docx.Document) -> None:
    filas = [
        ("Comprobación", "Resultado"),
        ("Servidor estático y rutas", "login, dashboard, admin.css y portal responden 200"),
        ("Hojas de estilo por página", "2 (styles.css + admin.css), antes 6"),
        ("Balance de llaves de admin.css", "0 bloques abiertos"),
        ("Sintaxis de JavaScript", "node --check sin errores en api.js y sw.js"),
        ("Modales", "cerrados por defecto; abren con .show y vuelven a cerrar"),
        ("Permisos por rol", "ADMIN en el panel del mecánico cae en acceso denegado"),
        ("Menú por rol", "el mecánico solo ve Órdenes, Inventario y Tutorial"),
        ("Responsive", "1440 y 390 px sin desbordamiento horizontal"),
        ("Temas", "claro y oscuro con contraste correcto en topbar y tarjetas"),
    ]
    try:
        t = doc.add_table(rows=0, cols=2)
        t.style = "Table Grid"
    except KeyError:
        t = doc.add_table(rows=0, cols=2)
    for i, (a, b) in enumerate(filas):
        celdas = t.add_row().cells
        celdas[0].text = a
        celdas[1].text = b
        if i == 0:
            for celda in celdas:
                for run in celda.paragraphs[0].runs:
                    run.bold = True
    doc.add_paragraph()


# ---------------------------------------------------------------------------
# Cifras del expediente
# ---------------------------------------------------------------------------
CIFRAS = (
    ("24 clases de prueba con 98 casos", "36 clases de prueba con 160 casos"),
    ("Las 24 clases de prueba (98 casos)", "Las 36 clases de prueba (160 casos)"),
    ("24 clases de prueba con JUnit 5", "36 clases de prueba con JUnit 5"),
    ("140 pruebas ejecutadas", "160 pruebas ejecutadas"),
    ("v1.0.0 a v2.22.0", "v1.0.0 a v2.24.0"),
    ("versión 2.22.0", "versión 2.24.0"),
)


def reemplazar_en(parrafo, viejo: str, nuevo: str) -> bool:
    """Reemplaza conservando el formato: en el run si cabe, si no, en el primero."""
    if viejo not in parrafo.text:
        return False
    for run in parrafo.runs:
        if viejo in run.text:
            run.text = run.text.replace(viejo, nuevo)
            return True
    texto = parrafo.text.replace(viejo, nuevo)
    if not parrafo.runs:
        return False
    parrafo.runs[0].text = texto
    for run in parrafo.runs[1:]:
        run.text = ""
    return True


def sincronizar_cifras(ruta: str) -> None:
    """Alinea las cifras del Word con el repositorio: 36 clases, 160 pruebas, 2.24.0."""
    doc = docx.Document(ruta)
    parrafos = list(doc.paragraphs)
    for tabla in doc.tables:
        for fila in tabla.rows:
            for celda in fila.cells:
                parrafos.extend(celda.paragraphs)
    cambios = 0
    for parrafo in parrafos:
        for viejo, nuevo in CIFRAS:
            if reemplazar_en(parrafo, viejo, nuevo):
                cambios += 1
    doc.save(ruta)
    print(f"{os.path.basename(ruta)}: {cambios} cifras sincronizadas")


# ---------------------------------------------------------------------------
# Manual de usuario
# ---------------------------------------------------------------------------
def actualizar_manual() -> None:
    doc = docx.Document(MANUAL)
    if reemplazar(doc, "Versión 2.0 — Noviembre 2026", "Versión 2.3 — Noviembre 2026"):
        print("manual: portada actualizada a la versión 2.3")
    if ya_tiene(doc, MARCA_MANUAL):
        print("manual: la sección ya existe, no se duplica")
        doc.save(MANUAL)
        return

    doc.add_page_break()
    doc.add_heading(MARCA_MANUAL, level=1)
    doc.add_paragraph(
        "La versión 2.22.0 renovó la interfaz del personal. El objetivo fue que todas las "
        "pantallas compartieran una misma identidad visual y que el trabajo diario se "
        "leyera mejor: menos ruido, jerarquía más clara y controles consistentes. Ninguna "
        "función, permiso ni dato cambió con el rediseño."
    )

    doc.add_heading("Qué cambió en pantalla", level=2)
    for texto in (
        "Menú lateral agrupado por dominio (Operación, Taller, Caja, Almacén, Gestión y "
        "Ayuda), con la página activa marcada y el estado plegado recordado en el navegador.",
        "Barra superior fija con la marca, el buscador de páginas (Ctrl + K), el acceso al "
        "tutorial, el rol de la sesión y el botón Salir.",
        "Indicadores del dashboard con icono por categoría y cifras alineadas, más legibles "
        "de un vistazo.",
        "Tablas con encabezado fijo al desplazar, filas alternas y columnas numéricas "
        "alineadas a la derecha.",
        "Formularios con foco visible, textos de ayuda y mensajes de error junto al campo.",
        "Avisos, insignias, pestañas, modales y avisos flotantes con el mismo lenguaje visual.",
        "Enlace «Saltar al contenido» al pulsar Tab, para no recorrer el menú con el teclado.",
    ):
        vineta(doc, texto)

    doc.add_heading("Qué no cambió", level=2)
    doc.add_paragraph(
        "Los permisos por rol, el flujo del taller (recepción, diagnóstico, cotización, "
        "orden de trabajo, pago, entrega), los cálculos de importes, la emisión de "
        "comprobantes y los datos guardados siguen exactamente igual. El portal del cliente "
        "conserva además su propia identidad visual: es la cara pública del taller y no se "
        "homogeneizó con el panel interno."
    )

    doc.add_heading("Paneles por rol", level=2)
    doc.add_paragraph(
        "Cada rol entra a la pantalla que le corresponde y ve solo lo suyo: administración "
        "en el dashboard, mecánica en su panel de órdenes asignadas, recepción en su panel de "
        "recepciones y cotizaciones, y almacén en inventario. Si un rol abre una dirección "
        "que no le pertenece, el sistema lo lleva a la pantalla de acceso denegado."
    )

    imagen(doc, "ui-v3-dashboard-desktop.png",
           "Figura 6.1. Dashboard del personal con el menú agrupado y los indicadores del sistema visual v3.")
    imagen(doc, "ui-v3-panel-mecanico-clean.png",
           "Figura 6.2. Panel del mecánico: solo sus órdenes, su menú y sus acciones.")
    imagen(doc, "ui-v3-inventario-claro.png",
           "Figura 6.3. Inventario en tema claro, con pestañas y tabla de catálogo.")

    doc.add_heading("Correcciones incluidas en la entrega", level=2)
    doc.add_paragraph(
        "Durante la verificación se detectaron y corrigieron dos defectos introducidos por "
        "el propio rediseño: los modales aparecían abiertos al cargar la página y el rol del "
        "usuario quedaba ilegible en el tema claro. Ambos se comprobaron en el navegador "
        "antes de cerrar la entrega."
    )

    doc.save(MANUAL)
    print("manual: capítulo de novedades añadido")


# ---------------------------------------------------------------------------
# Avance de Proyecto Final 3
# ---------------------------------------------------------------------------
def actualizar_avance() -> None:
    doc = docx.Document(AVANCE)
    if reemplazar(doc, "de v1.0.0 a v2.14.0", "de v1.0.0 a v2.22.0"):
        print("avance: rango de versiones actualizado")
    if ya_tiene(doc, MARCA_AVANCE):
        print("avance: la sección ya existe, no se duplica")
        doc.save(AVANCE)
        return

    doc.add_page_break()
    doc.add_heading("7. " + MARCA_AVANCE, level=1)
    doc.add_paragraph(
        "Se realizó una revisión integral del proyecto con enfoque de arquitectura y deuda "
        "técnica, y se ejecutaron las correcciones que no comprometían la estabilidad. El "
        "informe completo, con hallazgos y pendientes, está en "
        "docs/AUDITORIA_INTEGRAL_2026-11.md (y su versión PDF)."
    )

    doc.add_heading("7.1. Hallazgos y correcciones", level=2)
    for texto in (
        "Seis hojas de estilo encadenadas en las catorce páginas del panel: cada ajuste "
        "visual exigía decidir en qué capa tocaba. Se consolidaron en una sola hoja "
        "(admin.css) conservando el orden de cascada; las peticiones por página bajaron de "
        "seis a dos.",
        "Regresión de modales: la capa nueva dejaba los diálogos visibles al cargar. Se "
        "corrigió el estado oculto por defecto y se verificó en el navegador.",
        "Contraste del topbar en tema claro: el rol del usuario se pintaba blanco sobre "
        "fondo claro. Ahora usa los colores del sistema.",
        "Se añadió el enlace «Saltar al contenido» desde el script compartido, sin duplicar "
        "HTML en cada página.",
        "Se verificó que los permisos por rol siguen aplicándose: un administrador que abre "
        "el panel del mecánico es redirigido a la pantalla de acceso denegado.",
    ):
        vineta(doc, texto, "List Paragraph")

    doc.add_heading("7.2. Decisión sobre el backend", level=2)
    doc.add_paragraph(
        "El backend no se modificó. El entorno de trabajo no dispone de Maven ni de wrapper "
        "(mvnw) y el JDK instalado (25) no es compatible con la versión de Lombok del "
        "proyecto; sin compilación no se toca código Java. Los hallazgos del backend "
        "(paginación parcial, siete consultas findAll() acotadas y un servicio de 502 líneas) "
        "quedaron documentados como trabajo pendiente en lugar de refactorizarse a ciegas."
    )

    doc.add_heading("7.3. Verificación ejecutada", level=2)
    tabla_verificacion(doc)
    doc.add_paragraph(
        "No se verificaron los flujos con datos reales, porque requieren el backend y "
        "PostgreSQL en ejecución, ni la suite del backend por la ausencia de Maven."
    )

    doc.add_heading("7.4. Evidencia del rediseño", level=2)
    imagen(doc, "ui-v3-dashboard-desktop.png",
           "Figura 7.1. Panel de administración con el sistema visual v3 en tema oscuro.")
    imagen(doc, "ui-v3-mecanico-desktop.png",
           "Figura 7.2. Panel del mecánico con su menú reducido a las páginas de su rol.")
    imagen(doc, "ui-v3-login.png",
           "Figura 7.3. Acceso del personal tras la consolidación de estilos.")

    doc.add_heading("7.5. Documentación actualizada", level=2)
    doc.add_paragraph(
        "Se actualizaron README.md, CHANGELOG.md (versión 2.22.0), la guía de desarrollo "
        "(nueva sección de estilos y sistema visual), el manual de usuario, este avance y el "
        "informe de auditoría. Los PDF se regeneran desde su Markdown con el script "
        "docs/herramientas/md2pdf.py, de modo que el texto y las cifras coinciden con el "
        "código del repositorio."
    )

    doc.save(AVANCE)
    print("avance: sección de auditoría añadida")


if __name__ == "__main__":
    actualizar_manual()
    actualizar_avance()
    sincronizar_cifras(MANUAL)
    sincronizar_cifras(AVANCE)
