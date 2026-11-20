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
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import cm, mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    BaseDocTemplate, Frame, Image, KeepTogether, PageBreak, PageTemplate,
    Paragraph, Spacer, Table, TableStyle, XPreformatted,
)
from reportlab.platypus.tableofcontents import TableOfContents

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

# Monosespaciada con dibujo de líneas (los árboles de la EDT usan ├── y │).
for mono in ("C:/Windows/Fonts/consola.ttf", "C:/Windows/Fonts/lucon.ttf"):
    if os.path.exists(mono):
        pdfmetrics.registerFont(TTFont("DocMono", mono))
        FONT_MONO = "DocMono"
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
REEMPLAZOS_ARBOL = {
    "\u251c": "|", "\u2514": "`", "\u2502": "|", "\u2500": "-", "\u251d": "|",
}
EMOJI = re.compile("[\U0001F300-\U0001FAFF\u2600-\u27BF\uFE0F]")


def limpiar(texto: str) -> str:
    tabla = dict(REEMPLAZOS)
    if FONT == "Helvetica":  # las fuentes base no cubren flechas ni comillas tipográficas
        tabla.update(REEMPLAZOS_BASE)
    if FONT_MONO == "Courier":  # Courier no dibuja las líneas del árbol
        tabla.update(REEMPLAZOS_ARBOL)
    for origen, destino in tabla.items():
        texto = texto.replace(origen, destino)
    return EMOJI.sub("", texto)


# ---------------------------------------------------------------------------
# Markdown en línea
# ---------------------------------------------------------------------------
def inline(texto: str) -> str:
    """Convierte **negrita**, *cursiva*, `código` y enlaces al marcado de reportlab.

    El código se aparta antes de aplicar negrita y cursiva: un `*Test` o un
    `/api/portal/**` dentro de acentos graves no es formato, es texto, y si se
    procesara dejaría etiquetas mal anidadas que reportlab rechaza.
    """
    texto = limpiar(texto)
    texto = texto.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    texto = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", r"\1", texto)

    codigos: list[str] = []

    def apartar(m) -> str:
        codigos.append(m.group(1))
        return f"\x00{len(codigos) - 1}\x00"

    texto = re.sub(r"`([^`]+)`", apartar, texto)
    texto = re.sub(r"\*\*([^*]+)\*\*", r"<b>\1</b>", texto)
    texto = re.sub(r"(?<!\*)\*([^*\n]+)\*(?!\*)", r"<i>\1</i>", texto)

    def devolver(m) -> str:
        contenido = codigos[int(m.group(1))]
        return ('<font face="%s" size="8.5" backColor="#f2f4f7">%s</font>'
                % (FONT_MONO, contenido))

    return re.sub(r"\x00(\d+)\x00", devolver, texto)


def es_separador_tabla(fila: str) -> bool:
    return bool(re.fullmatch(r"\|?[\s:|-]+\|?", fila.strip())) and "-" in fila


def celdas(fila: str) -> list[str]:
    fila = fila.strip()
    if fila.startswith("|"):
        fila = fila[1:]
    if fila.endswith("|"):
        fila = fila[:-1]
    return [c.strip() for c in fila.split("|")]


def alineacion_de(separadores: list[str]) -> list[str | None]:
    """Lee los :-- / --: / :--: del separador para alinear cada columna."""
    valores: list[str | None] = []
    for separador in separadores:
        separador = separador.strip()
        if separador.startswith(":") and separador.endswith(":"):
            valores.append("CENTER")
        elif separador.endswith(":"):
            valores.append("RIGHT")
        else:
            valores.append(None)
    return valores


# ---------------------------------------------------------------------------
# Medidas de tabla: sin esto, un endpoint largo ensancha su columna y la
# tabla se sale del marco de la página.
# ---------------------------------------------------------------------------
ANCHO_UTIL = 17 * cm
PADDING_CELDA = 10  # 5 pt de relleno a cada lado
SALTO = "\u2028"  # se convierte en <br/> después del marcado


def texto_plano(marcado: str) -> str:
    """Quita el marcado de reportlab para poder medir el texto real."""
    plano = re.sub(r"<[^>]+>", "", marcado)
    return (plano.replace("&amp;", "&").replace("&lt;", "<").replace("&gt;", ">")
            .replace(SALTO, " "))


def ancho_de(texto: str, fuente: str, tamano: float) -> float:
    return pdfmetrics.stringWidth(texto, fuente, tamano)


def tramos(celda: str) -> list[tuple[str, str, float]]:
    """Parte la celda en tramos y dice con qué fuente se dibuja cada uno.

    Lo que va entre acentos graves se imprime en monoespaciada, que mide distinto:
    si se midiera todo con la fuente del cuerpo, una columna de endpoints se queda
    corta y el nombre de la prueba se parte por la mitad.
    """
    salida: list[tuple[str, str, float]] = []
    for indice, trozo in enumerate(celda.split("`")):
        if indice % 2:
            salida.append((trozo, FONT_MONO, 8.5))
        else:
            salida.append((trozo, FONT, 8.4))
    return salida


def puntos_de_corte(token: str) -> list[int]:
    """Lugares donde un identificador se puede partir sin destruirlo."""
    cortes = []
    for posicion in range(len(token) - 1):
        caracter, siguiente = token[posicion], token[posicion + 1]
        if caracter in "/-_.":
            cortes.append(posicion + 1)
        elif caracter.islower() and siguiente.isupper():  # camelCase
            cortes.append(posicion + 1)
    return cortes


def partir_token(token: str, disponible: float, fuente: str, tamano: float) -> str:
    """Parte un token más ancho que su columna, como hace un navegador con una URL."""
    if disponible <= 0 or ancho_de(token, fuente, tamano) <= disponible:
        return token
    limites = [0] + puntos_de_corte(token) + [len(token)]
    tramos_token = [token[a:b] for a, b in zip(limites, limites[1:]) if a != b]
    piezas: list[str] = []
    actual = ""
    for tramo in tramos_token:
        if ancho_de(actual + tramo, fuente, tamano) <= disponible:
            actual += tramo
            continue
        if actual:
            piezas.append(actual)
            actual = ""
        if ancho_de(tramo, fuente, tamano) <= disponible:
            actual = tramo
            continue
        for caracter in tramo:  # ni el tramo cabe: se corta por caracteres
            if actual and ancho_de(actual + caracter, fuente, tamano) > disponible:
                piezas.append(actual)
                actual = caracter
            else:
                actual += caracter
    if actual:
        piezas.append(actual)
    return SALTO.join(piezas)


def envolver(linea: str, ancho: float, fuente: str, tamano: float) -> list[str]:
    """Envuelve una línea de código que no cabe, sin salirse del marco."""
    if ancho_de(linea, fuente, tamano) <= ancho:
        return [linea]
    salida: list[str] = []
    actual = ""
    for palabra in linea.split(" "):
        candidata = palabra if not actual else actual + " " + palabra
        if ancho_de(candidata, fuente, tamano) <= ancho:
            actual = candidata
            continue
        if actual:
            salida.append(actual)
        if ancho_de(palabra, fuente, tamano) > ancho:
            piezas = partir_token(palabra, ancho, fuente, tamano).split(SALTO)
            salida.extend(piezas[:-1])
            actual = piezas[-1]
        else:
            actual = palabra
    salida.append(actual)
    return salida


def romper_celdas(fila: list[str], anchos: list[float], padding: float) -> list[str]:
    salida = []
    for indice, celda in enumerate(fila):
        disponible = anchos[indice] - padding
        trozos = []
        for parte, letra, tamano in tramos(celda):
            trozos.append(" ".join(partir_token(t, disponible, letra, tamano)
                                   for t in parte.split(" ")))
        # los acentos graves son justamente los separadores que se quitaron
        salida.append("`".join(trozos))
    return salida


def anchos_de_columna(filas: list[list[str]], columnas: int, total: float,
                      fuente: str, fuente_cab: str, tamano: float,
                      padding: float) -> list[float]:
    """Reparte el ancho según el contenido: lo largo recibe más, lo corto no se estira.

    Primero se reserva lo que necesita la palabra más larga de cada columna: así un
    identificador o un nombre de prueba no se parte por la mitad. Solo si entre todas
    no caben se reparte a prorrata y el texto se corta donde haga falta.
    """
    minimo: list[float] = []
    natural: list[float] = []
    for columna in range(columnas):
        palabras: list[float] = []
        lineas: list[float] = []
        for indice, fila in enumerate(filas):
            ancho_linea = 0.0
            for trozo, letra, tamano_trozo in tramos(fila[columna]):
                if indice == 0:
                    letra = fuente_cab
                plano = texto_plano(trozo)
                ancho_linea += ancho_de(plano, letra, tamano_trozo)
                palabras.extend(ancho_de(p, letra, tamano_trozo) for p in plano.split())
            lineas.append(ancho_linea)
        # 3 % de holgura: la negrita del encabezado mide un poco más.
        minimo.append((max(palabras) if palabras else 0) * 1.03 + padding)
        natural.append((max(lineas) if lineas else 0) + padding)

    minimo = [max(m, 1.5 * cm) for m in minimo]
    suma = sum(minimo)
    if suma >= total:  # no cabe ni lo indispensable: se reparte y se parte el texto
        factor = total / suma
        return [m * factor for m in minimo]

    resto = total - suma
    peso = [max(n - m, 4) for n, m in zip(natural, minimo)]
    anchos = [m + resto * p / sum(peso) for m, p in zip(minimo, peso)]

    # Una columna no necesita más que su contenido: lo que sobra pasa a las demás.
    for _ in range(3):
        holgura = [max(a - n, 0) for a, n in zip(anchos, natural)]
        if sum(holgura) < 2:
            break
        anchos = [a - h for a, h in zip(anchos, holgura)]
        libre = sum(holgura)
        peso = [max(n - a, 4) for a, n in zip(anchos, natural)]
        anchos = [a + libre * p / sum(peso) for a, p in zip(anchos, peso)]
    return anchos


# ---------------------------------------------------------------------------
# Construcción del documento
# ---------------------------------------------------------------------------
class Documento(BaseDocTemplate):
    """Plantilla que avisa a la tabla de contenido cada vez que pasa por un título."""

    nivel_h2 = 1  # 0 cuando el documento no usa # para sus secciones

    def __init__(self, *args, **kwargs):
        BaseDocTemplate.__init__(self, *args, **kwargs)
        self._titulos = 0
        self._lienzo = None
        self._nivel_previa = -1

    def afterFlowable(self, flowable):
        if not isinstance(flowable, Paragraph):
            return
        estilo = flowable.style.name
        if estilo not in ("H1", "H2"):
            return
        nivel = 0 if estilo == "H1" else self.nivel_h2
        texto = flowable.getPlainText()
        # El índice enlaza a un destino con nombre: se crea aquí, junto con el
        # marcador del panel lateral. El contorno no admite saltos de nivel
        # (un documento que empieza en ## no puede abrir en nivel 1).
        if self._lienzo is not self.canv:  # cada pasada de multiBuild estrena lienzo
            self._lienzo = self.canv
            self._nivel_previa = -1
            self._titulos = 0  # las claves deben ser iguales en cada pasada
        nivel_contorno = nivel if nivel <= self._nivel_previa + 1 else self._nivel_previa + 1
        nivel_contorno = max(nivel_contorno, 0)
        self._nivel_previa = nivel_contorno
        self._titulos += 1
        clave = f"titulo-{self._titulos}"
        self.canv.bookmarkPage(clave)
        self.canv.addOutlineEntry(texto, clave, level=nivel_contorno, closed=False)
        self.notify("TOCEntry", (nivel, texto, self.page, clave))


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
        Paragraph(f"Noviembre 2026 - version 2.24.0", ParagraphStyle(
            "PortadaFecha", parent=cuerpo, fontSize=9, textColor=MUTED)),
        PageBreak(),
    ]

    # --- Índice ------------------------------------------------------------
    # Si el documento no repite # para sus secciones, los ## son el primer nivel
    # y no deben aparecer sangrados como si colgaran de algo.
    varios_h1 = sum(1 for l in lineas if re.match(r"#\s", l)) > 1
    nivel_h2 = 1 if varios_h1 else 0
    estilo_toc1 = ParagraphStyle("TOCNivel1", parent=cuerpo, fontName=FONT_BOLD,
                                 fontSize=9.6, leading=14, textColor=INK)
    estilo_toc2 = ParagraphStyle("TOCNivel2", parent=cuerpo, fontSize=9.2,
                                 leading=12.6, leftIndent=14, textColor=INK_SOFT)
    indice = TableOfContents()
    indice.levelStyles = [estilo_toc1] if nivel_h2 == 0 else [estilo_toc1, estilo_toc2]
    indice.dotsMinLevel = 0

    historia: list = list(portada) + [
        Paragraph("Contenido", ParagraphStyle("TituloIndice", parent=h1, fontSize=17)),
        Spacer(1, 8),
        indice,
        PageBreak(),
    ]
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
            lineas_codigo: list[str] = []
            for linea_codigo in limpiar("\n".join(bloque)).split("\n"):
                lineas_codigo.extend(
                    envolver(linea_codigo, ANCHO_UTIL - 14, FONT_MONO, 8.2))
            historia.append(XPreformatted(
                "\n".join(lineas_codigo).replace("&", "&amp;").replace("<", "&lt;"),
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
                ancho = min(16.2 * cm, ancho_px * 0.35)
                alto = ancho * alto_px / ancho_px
                if alto > 11 * cm:
                    alto = 11 * cm
                    ancho = alto * ancho_px / alto_px
                figura = [Spacer(1, 4), Image(ruta, width=ancho, height=alto)]
                figura[-1].hAlign = "CENTER"
                if m.group(1):
                    figura.append(Paragraph(limpiar(m.group(1)), ParagraphStyle(
                        "PieFoto", parent=cuerpo, fontSize=8, textColor=MUTED,
                        alignment=1, spaceBefore=5, spaceAfter=14)))
                else:
                    figura.append(Spacer(1, 8))
                # La imagen no se separa de su pie: o caben las dos o pasa la página.
                historia.append(KeepTogether(figura))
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
            alineaciones = alineacion_de(celdas(lineas[i + 1]))
            i += 2
            while i < len(lineas) and lineas[i].strip().startswith("|"):
                filas.append(celdas(lineas[i]))
                i += 1
            columnas = max(len(f) for f in filas)
            filas = [f + [""] * (columnas - len(f)) for f in filas]
            anchos = anchos_de_columna(filas, columnas, ANCHO_UTIL, FONT, FONT_BOLD,
                                       8.4, PADDING_CELDA)
            # La alineación de una celda la decide el párrafo, no la tabla: con
            # Paragraph dentro de la celda, TableStyle(ALIGN) no tiene efecto.
            estilos_columna: dict[int, ParagraphStyle] = {}
            for columna, alineacion in enumerate(alineaciones[:columnas]):
                if alineacion == "RIGHT":
                    estilos_columna[columna] = ParagraphStyle(
                        f"CeldaDer{columna}", parent=celda, alignment=TA_RIGHT)
                elif alineacion == "CENTER":
                    estilos_columna[columna] = ParagraphStyle(
                        f"CeldaCentro{columna}", parent=celda, alignment=TA_CENTER)
            datos = []
            for indice, fila in enumerate(filas):
                partes = romper_celdas(fila, anchos, PADDING_CELDA)
                datos.append([
                    Paragraph(inline(c).replace(SALTO, "<br/>"),
                              celda_cab if indice == 0 else estilos_columna.get(columna, celda))
                    for columna, c in enumerate(partes)])
            tabla = Table(datos, colWidths=anchos, repeatRows=1, hAlign="LEFT")
            comandos = [
                ("BACKGROUND", (0, 0), (-1, 0), NAVY),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("GRID", (0, 0), (-1, -1), 0.4, RULE),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#fafbfc")]),
                ("LEFTPADDING", (0, 0), (-1, -1), 5),
                ("RIGHTPADDING", (0, 0), (-1, -1), 5),
                ("TOPPADDING", (0, 0), (-1, -1), 4),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
            ]
            tabla.setStyle(TableStyle(comandos))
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
            canvas.drawRightString(A4[0] - 2 * cm, A4[1] - 1.15 * cm, "AutoGestion 2.24.0")
            canvas.setStrokeColor(RULE)
            canvas.setLineWidth(0.5)
            canvas.line(2 * cm, A4[1] - 1.35 * cm, A4[0] - 2 * cm, A4[1] - 1.35 * cm)
            canvas.line(2 * cm, 1.5 * cm, A4[0] - 2 * cm, 1.5 * cm)
            canvas.setFont(FONT, 7.6)
            canvas.drawCentredString(A4[0] / 2, 1.05 * cm, f"Pagina {doc.page}")
        canvas.restoreState()

    documento = Documento(
        pdf_path, pagesize=A4, title=limpiar(titulo), author="AutoGestion",
        leftMargin=2 * cm, rightMargin=2 * cm, topMargin=2 * cm, bottomMargin=2 * cm,
    )
    documento.nivel_h2 = nivel_h2
    marco = Frame(2 * cm, 2 * cm, A4[0] - 4 * cm, A4[1] - 4 * cm, id="cuerpo")
    documento.addPageTemplates([PageTemplate(id="pagina", frames=[marco], onPage=decorar)])
    # Varias pasadas: el índice necesita los números de página definitivos.
    documento.multiBuild(historia)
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
