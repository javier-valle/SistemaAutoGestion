#!/usr/bin/env python3
"""Convierte un Markdown del proyecto en un PDF con formato de entrega.

Uso:
    python docs/herramientas/md2pdf.py docs/MANUAL_USUARIO.md docs/Manual_Usuario_AutoGestion.pdf

Soporta lo que usan los documentos del repositorio: títulos (#, ##, ###),
párrafos, listas con viñeta y numeradas, tablas con alineación, bloques de
código, citas, imágenes locales y separadores. No pretende ser un conversor
Markdown completo: si aparece una construcción nueva, se amplía aquí.

Se apoya en reportlab (instalado en el entorno del proyecto).
"""
from __future__ import annotations

import os
import re
import sys
from datetime import date

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import cm, mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    BaseDocTemplate, Frame, Image, KeepTogether, PageBreak, PageTemplate,
    Paragraph, Spacer, Table, TableStyle, XPreformatted,
)

# ---------------------------------------------------------------------------
# Paleta y tipografía
# ---------------------------------------------------------------------------
INK = colors.HexColor("#101828")
INK_SOFT = colors.HexColor("#475467")
MUTED = colors.HexColor("#7a8699")
ACCENT = colors.HexColor("#c2410c")
ACCENT_SOFT = colors.HexColor("#fff4ee")
RULE = colors.HexColor("#e4e7ec")
CODE_BG = colors.HexColor("#f7f8fa")
NAVY = colors.HexColor("#0c1118")

# Fuentes: se intenta una TTF del sistema con cobertura amplia; si no hay,
# Helvetica cubre el español con acentos y signos de apertura.
FONT, FONT_BOLD, FONT_MONO = "Helvetica", "Helvetica-Bold", "Courier"
for regular, bold in (
    ("C:/Windows/Fonts/segoeui.ttf", "C:/Windows/Fonts/segoeuib.ttf"),
    ("C:/Windows/Fonts/arial.ttf", "C:/Windows/Fonts/arialbd.ttf"),
):
    if os.path.exists(regular) and os.path.exists(bold):
        pdfmetrics.registerFont(TTFont("DocBody", regular))
        pdfmetrics.registerFont(TTFont("DocBold", bold))
        FONT, FONT_BOLD = "DocBody", "DocBold"
        break

# Caracteres que las fuentes base no dibujan: se reemplazan por equivalentes.
# Con una TTF del sistema (Segoe UI/Arial) solo se limpian los emoji; las flechas,
# comillas tipográficas y guiones largos se conservan tal cual.
REEMPLAZOS = {
    "\u2705": "[ok]", "\u274c": "[x]", "\u2b50": "*", "\u2022": "-",
    "\u00a0": " ", "\u2702": "", "\u2709": "",
}
REEMPLAZOS_BASE = {
    "\u2192": "->", "\u2190": "<-", "\u21d2": "=>", "\u26a0": "!",
    "\u2713": "v", "\u2717": "x", "\u2014": " - ", "\u2013": "-",
    "\u2026": "...", "\u201c": '"', "\u201d": '"', "\u2018": "'", "\u2019": "'",
}
EMOJI = re.compile("[\U0001F300-\U0001FAFF\u2600-\u27BF\uFE0F]")


def limpiar(texto: str) -> str:
    tabla = dict(REEMPLAZOS)
    if FONT == "Helvetica":  # las fuentes base no cubren flechas ni comillas tipográficas
        tabla.update(REEMPLAZOS_BASE)
    for origen, destino in tabla.items():
        texto = texto.replace(origen, destino)
    return EMOJI.sub("", texto)


# ---------------------------------------------------------------------------
# Markdown en línea
# ---------------------------------------------------------------------------
def inline(texto: str) -> str:
    """Convierte **negrita**, *cursiva*, `código` y enlaces al marcado de reportlab."""
    texto = limpiar(texto)
    texto = texto.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    texto = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", r"\1", texto)
    texto = re.sub(r"\*\*([^*]+)\*\*", r"<b>\1</b>", texto)
    texto = re.sub(r"(?<!\*)\*([^*\n]+)\*(?!\*)", r"<i>\1</i>", texto)
    texto = re.sub(r"`([^`]+)`", r'<font face="%s" size="8.5" backColor="#f2f4f7">\1</font>' % FONT_MONO, texto)
    return texto


def es_separador_tabla(fila: str) -> bool:
    return bool(re.fullmatch(r"\|?[\s:|-]+\|?", fila.strip())) and "-" in fila


def celdas(fila: str) -> list[str]:
    fila = fila.strip()
    if fila.startswith("|"):
        fila = fila[1:]
    if fila.endswith("|"):
        fila = fila[:-1]
    return [c.strip() for c in fila.split("|")]


# ---------------------------------------------------------------------------
# Construcción del documento
# ---------------------------------------------------------------------------
def construir(md_path: str, pdf_path: str, titulo: str | None = None) -> int:
    with open(md_path, encoding="utf-8") as fh:
        lineas = fh.read().replace("\r\n", "\n").split("\n")

    base_dir = os.path.dirname(os.path.abspath(md_path))
    if titulo is None:
        titulo = next((l.lstrip("# ").strip() for l in lineas if l.startswith("# ")), "Documento")

    estilos = getSampleStyleSheet()
    cuerpo = ParagraphStyle(
        "Cuerpo", parent=estilos["BodyText"], fontName=FONT, fontSize=9.6,
        leading=14.4, textColor=INK_SOFT, spaceAfter=7, alignment=TA_LEFT,
    )
    h1 = ParagraphStyle(
        "H1", parent=cuerpo, fontName=FONT_BOLD, fontSize=19, leading=24,
        textColor=INK, spaceBefore=6, spaceAfter=4, keepWithNext=True,
    )
    h2 = ParagraphStyle(
        "H2", parent=cuerpo, fontName=FONT_BOLD, fontSize=13.5, leading=18,
        textColor=INK, spaceBefore=16, spaceAfter=5, keepWithNext=True,
    )
    h3 = ParagraphStyle(
        "H3", parent=cuerpo, fontName=FONT_BOLD, fontSize=11, leading=15,
        textColor=ACCENT, spaceBefore=11, spaceAfter=3, keepWithNext=True,
    )
    vineta = ParagraphStyle(
        "Vineta", parent=cuerpo, leftIndent=14, bulletIndent=4, spaceAfter=3,
    )
    celda = ParagraphStyle(
        "Celda", parent=cuerpo, fontSize=8.4, leading=11.4, spaceAfter=0,
    )
    celda_cab = ParagraphStyle(
        "CeldaCab", parent=celda, fontName=FONT_BOLD, fontSize=8.2,
        textColor=colors.white,
    )
    codigo = ParagraphStyle(
        "Codigo", parent=cuerpo, fontName=FONT_MONO, fontSize=8.2, leading=11.5,
        textColor=INK, backColor=CODE_BG, borderPadding=6, spaceBefore=2, spaceAfter=10,
    )
    cita = ParagraphStyle(
        "Cita", parent=cuerpo, fontName=FONT, fontSize=9.2, leading=13.6,
        textColor=ACCENT, leftIndent=10, backColor=ACCENT_SOFT, borderPadding=7,
        spaceBefore=3, spaceAfter=10,
    )
    pie_estilo = ParagraphStyle(
        "Pie", parent=cuerpo, fontSize=7.6, textColor=MUTED, alignment=1,
    )

    # --- Portada -----------------------------------------------------------
    portada = [
        Spacer(1, 5.4 * cm),
        Paragraph(limpiar(titulo), ParagraphStyle(
            "PortadaTitulo", parent=h1, fontSize=30, leading=36, textColor=NAVY)),
        Spacer(1, 6 * mm),
        Table([[""]], colWidths=[7 * cm], rowHeights=[3],
              style=TableStyle([("BACKGROUND", (0, 0), (-1, -1), ACCENT)])),
        Spacer(1, 10 * mm),
        Paragraph("AutoGestion - Taller San Martin", ParagraphStyle(
            "PortadaSub", parent=cuerpo, fontSize=12, textColor=INK_SOFT)),
        Paragraph("Documentacion del sistema", ParagraphStyle(
            "PortadaSub2", parent=cuerpo, fontSize=9.5, textColor=MUTED)),
        Spacer(1, 9 * cm),
        Paragraph(f"Noviembre 2026 - version 2.23.0", ParagraphStyle(
            "PortadaFecha", parent=cuerpo, fontSize=9, textColor=MUTED)),
        PageBreak(),
    ]

    historia: list = list(portada)
    i = 0
    primer_h1 = True
    while i < len(lineas):
        linea = lineas[i]
        limpia = linea.strip()

        if not limpia:
            i += 1
            continue

        # Separador horizontal
        if re.fullmatch(r"(-{3,}|\*{3,}|_{3,})", limpia):
            historia.append(Spacer(1, 4))
            historia.append(Table([[""]], colWidths=[17 * cm], rowHeights=[0.6],
                                  style=TableStyle([("BACKGROUND", (0, 0), (-1, -1), RULE)])))
            historia.append(Spacer(1, 8))
            i += 1
            continue

        # Bloques de código
        if limpia.startswith("```"):
            i += 1
            bloque = []
            while i < len(lineas) and not lineas[i].strip().startswith("```"):
                bloque.append(lineas[i])
                i += 1
            i += 1
            historia.append(XPreformatted(
                limpiar("\n".join(bloque)).replace("&", "&amp;").replace("<", "&lt;"),
                codigo))
            continue

        # Imágenes
        m = re.match(r"!\[([^\]]*)\]\(([^)]+)\)", limpia)
        if m:
            ruta = m.group(2)
            if not os.path.isabs(ruta):
                ruta = os.path.join(base_dir, ruta)
            if os.path.exists(ruta):
                from reportlab.lib.utils import ImageReader
                ancho_px, alto_px = ImageReader(ruta).getSize()
                ancho = min(15.5 * cm, ancho_px * 0.35)
                alto = ancho * alto_px / ancho_px
                if alto > 11 * cm:
                    alto = 11 * cm
                    ancho = alto * ancho_px / alto_px
                historia.append(Spacer(1, 3))
                historia.append(Image(ruta, width=ancho, height=alto))
                if m.group(1):
                    historia.append(Paragraph(limpiar(m.group(1)), ParagraphStyle(
                        "PieFoto", parent=cuerpo, fontSize=8, textColor=MUTED,
                        alignment=1, spaceBefore=3, spaceAfter=10)))
                else:
                    historia.append(Spacer(1, 8))
            i += 1
            continue

        # Títulos
        m = re.match(r"(#{1,4})\s+(.*)", limpia)
        if m:
            nivel, texto = len(m.group(1)), m.group(2)
            if nivel == 1:
                if primer_h1:
                    primer_h1 = False  # el título ya está en la portada
                else:
                    historia.append(Spacer(1, 6))
                    historia.append(Paragraph(inline(texto), h1))
                i += 1
                continue
            historia.append(Paragraph(inline(texto), h2 if nivel == 2 else h3))
            i += 1
            continue

        # Tablas
        if limpia.startswith("|") and i + 1 < len(lineas) and es_separador_tabla(lineas[i + 1]):
            filas = [celdas(limpia)]
            i += 2
            while i < len(lineas) and lineas[i].strip().startswith("|"):
                filas.append(celdas(lineas[i]))
                i += 1
            ancho_total = 17 * cm
            columnas = max(len(f) for f in filas)
            # Primera columna algo más ancha: los documentos usan "concepto | detalle".
            if columnas == 2:
                anchos = [5.6 * cm, ancho_total - 5.6 * cm]
            else:
                anchos = [ancho_total / columnas] * columnas
            datos = []
            for indice, fila in enumerate(filas):
                fila = fila + [""] * (columnas - len(fila))
                estilo = celda_cab if indice == 0 else celda
                datos.append([Paragraph(inline(c), estilo) for c in fila])
            tabla = Table(datos, colWidths=anchos, repeatRows=1, hAlign="LEFT")
            tabla.setStyle(TableStyle([
                ("BACKGROUND", (0, 0), (-1, 0), NAVY),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("GRID", (0, 0), (-1, -1), 0.4, RULE),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#fafbfc")]),
                ("LEFTPADDING", (0, 0), (-1, -1), 5),
                ("RIGHTPADDING", (0, 0), (-1, -1), 5),
                ("TOPPADDING", (0, 0), (-1, -1), 4),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
            ]))
            historia.append(KeepTogether(tabla) if len(filas) <= 12 else tabla)
            historia.append(Spacer(1, 10))
            continue

        # Citas
        if limpia.startswith(">"):
            bloque = []
            while i < len(lineas) and lineas[i].strip().startswith(">"):
                bloque.append(lineas[i].strip().lstrip(">").strip())
                i += 1
            historia.append(Paragraph(inline(" ".join(bloque)), cita))
            continue

        # Listas
        m = re.match(r"([-*+])\s+(.*)", limpia)
        if m:
            texto_item = m.group(2)
            i += 1
            # Las listas del proyecto continúan en líneas indentadas: se unen.
            while i < len(lineas) and re.match(r"\s{2,}\S", lineas[i]) and not re.match(r"\s*[-*+]\s", lineas[i]):
                texto_item += " " + lineas[i].strip()
                i += 1
            historia.append(Paragraph(inline(texto_item), vineta, bulletText="\u2022"))
            continue
        m = re.match(r"(\d+)[.)]\s+(.*)", limpia)
        if m:
            texto_item = m.group(2)
            i += 1
            while i < len(lineas) and re.match(r"\s{2,}\S", lineas[i]) and not re.match(r"\s*[-*+]\s", lineas[i]):
                texto_item += " " + lineas[i].strip()
                i += 1
            historia.append(Paragraph(inline(texto_item), vineta, bulletText=f"{m.group(1)}."))
            continue

        # Párrafo: se acumula hasta la línea en blanco
        parrafo = [limpia]
        i += 1
        while i < len(lineas):
            siguiente = lineas[i].strip()
            if (not siguiente or siguiente.startswith(("#", "|", ">", "```", "![", "- ", "* ", "+ "))
                    or re.match(r"\d+[.)]\s", siguiente) or re.fullmatch(r"(-{3,}|\*{3,}|_{3,})", siguiente)):
                break
            parrafo.append(siguiente)
            i += 1
        historia.append(Paragraph(inline(" ".join(parrafo)), cuerpo))

    # --- Plantilla con encabezado y pie -----------------------------------
    def decorar(canvas, doc):
        canvas.saveState()
        if doc.page > 1:
            canvas.setFillColor(MUTED)
            canvas.setFont(FONT, 7.4)
            canvas.drawString(2 * cm, A4[1] - 1.15 * cm, limpiar(titulo))
            canvas.drawRightString(A4[0] - 2 * cm, A4[1] - 1.15 * cm, "AutoGestion 2.23.0")
            canvas.setStrokeColor(RULE)
            canvas.setLineWidth(0.5)
            canvas.line(2 * cm, A4[1] - 1.35 * cm, A4[0] - 2 * cm, A4[1] - 1.35 * cm)
            canvas.line(2 * cm, 1.5 * cm, A4[0] - 2 * cm, 1.5 * cm)
            canvas.setFont(FONT, 7.6)
            canvas.drawCentredString(A4[0] / 2, 1.05 * cm, f"Pagina {doc.page}")
        canvas.restoreState()

    documento = BaseDocTemplate(
        pdf_path, pagesize=A4, title=limpiar(titulo), author="AutoGestion",
        leftMargin=2 * cm, rightMargin=2 * cm, topMargin=2 * cm, bottomMargin=2 * cm,
    )
    marco = Frame(2 * cm, 2 * cm, A4[0] - 4 * cm, A4[1] - 4 * cm, id="cuerpo")
    documento.addPageTemplates([PageTemplate(id="pagina", frames=[marco], onPage=decorar)])
    documento.build(historia)
    return documento.page


def main(argv: list[str]) -> int:
    if len(argv) < 3:
        print(__doc__)
        return 1
    md_path, pdf_path = argv[1], argv[2]
    titulo = argv[3] if len(argv) > 3 else None
    paginas = construir(md_path, pdf_path, titulo)
    print(f"{pdf_path}: {paginas} paginas")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))
