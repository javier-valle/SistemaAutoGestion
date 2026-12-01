#!/usr/bin/env python3
"""Genera el diagrama de arquitectura por capas del expediente.

Uso:
    python docs/herramientas/generar_diagrama_arquitectura.py

Escribe docs/evidencia/anexo-c2-arquitectura.png. Las cifras se toman del
código (controladores, servicios y repositorios) y de la suite (36 archivos de
prueba, 160 casos). Si cambian, actualiza las constantes de abajo y vuelve a
ejecutar el script.
"""
from __future__ import annotations

import os

from PIL import Image, ImageDraw, ImageFont

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SALIDA = os.path.join(BASE, "evidencia", "anexo-c2-arquitectura.png")

CONTROLADORES = 21
SERVICIOS = 20          # clases con @Service
COMPONENTES = 4         # rate limit y apoyo, con @Component
REPOSITORIOS = 25
ARCHIVOS_PRUEBA = 36
CASOS_PRUEBA = 160

ANCHO, ALTO = 1600, 1000
INK = "#0f172a"
INK_SOFT = "#475467"
MUTED = "#7a8699"
AZUL = "#e8f0fb"
AZUL_BORDE = "#2f5f9e"
AMBAR = "#fdf1e3"
AMBAR_BORDE = "#b45309"
FONDO = "#f7f8fa"
LINEA = "#475467"

FUENTE = "C:/Windows/Fonts/segoeui.ttf"
FUENTE_BOLD = "C:/Windows/Fonts/segoeuib.ttf"


def fuente(tamano: int, negrita: bool = False) -> ImageFont.FreeTypeFont:
    ruta = FUENTE_BOLD if negrita else FUENTE
    return ImageFont.truetype(ruta, tamano)


def envolver(draw, texto: str, fnt, ancho: int) -> list[str]:
    lineas, actual = [], ""
    for palabra in texto.split():
        prueba = f"{actual} {palabra}".strip()
        if draw.textlength(prueba, font=fnt) <= ancho:
            actual = prueba
        else:
            if actual:
                lineas.append(actual)
            actual = palabra
    if actual:
        lineas.append(actual)
    return lineas


def caja(draw, x, y, w, h, titulo, subtitulo, relleno, borde, tam_titulo=26, tam_sub=16):
    draw.rounded_rectangle([x, y, x + w, y + h], radius=14, fill=relleno, outline=borde, width=2)
    # El título se encoge hasta caber: los nombres largos no deben salir del recuadro.
    while tam_titulo > 16 and draw.textlength(titulo, font=fuente(tam_titulo, True)) > w - 28:
        tam_titulo -= 1
    f_titulo = fuente(tam_titulo, True)
    f_sub = fuente(tam_sub)
    lineas_sub = envolver(draw, subtitulo, f_sub, w - 32)
    alto_total = tam_titulo + 8 + len(lineas_sub) * (tam_sub + 4)
    cursor = y + (h - alto_total) / 2
    ancho_titulo = draw.textlength(titulo, font=f_titulo)
    draw.text((x + (w - ancho_titulo) / 2, cursor), titulo, font=f_titulo, fill=INK)
    cursor += tam_titulo + 8
    for linea in lineas_sub:
        ancho_linea = draw.textlength(linea, font=f_sub)
        draw.text((x + (w - ancho_linea) / 2, cursor), linea, font=f_sub, fill=INK_SOFT)
        cursor += tam_sub + 4


def flecha(draw, x1, y1, x2, y2, punteada=False, etiqueta=None):
    if punteada:
        pasos = 18
        for i in range(0, pasos, 2):
            xa = x1 + (x2 - x1) * i / pasos
            ya = y1 + (y2 - y1) * i / pasos
            xb = x1 + (x2 - x1) * (i + 1) / pasos
            yb = y1 + (y2 - y1) * (i + 1) / pasos
            draw.line([xa, ya, xb, yb], fill=LINEA, width=2)
    else:
        draw.line([x1, y1, x2, y2], fill=LINEA, width=3)
    # Cabeza de la flecha orientada al destino.
    import math
    ang = math.atan2(y2 - y1, x2 - x1)
    largo, ancho = 14, 7
    p1 = (x2 - largo * math.cos(ang) + ancho * math.sin(ang),
          y2 - largo * math.sin(ang) - ancho * math.cos(ang))
    p2 = (x2 - largo * math.cos(ang) - ancho * math.sin(ang),
          y2 - largo * math.sin(ang) + ancho * math.cos(ang))
    draw.polygon([(x2, y2), p1, p2], fill=LINEA)
    if etiqueta:
        f = fuente(15, True)
        draw.text(((x1 + x2) / 2 - 14, (y1 + y2) / 2 - 22), etiqueta, font=f, fill=AMBAR_BORDE)


def main() -> None:
    img = Image.new("RGB", (ANCHO, ALTO), FONDO)
    draw = ImageDraw.Draw(img)

    draw.text((50, 44), "AutoGestión — Arquitectura por capas (MVC + DAO + SOLID)",
              font=fuente(36, True), fill=INK)
    draw.text((50, 96), "Seguridad transversal: JWT, BCrypt y límite de consultas por IP",
              font=fuente(18), fill=INK_SOFT)

    y1, h1 = 200, 150
    ancho_caja = 300
    xs = [50, 400, 750, 1100]

    caja(draw, xs[0], y1, ancho_caja, h1, "Vista (frontend)",
         "HTML + CSS + JS · Nginx", AZUL, AZUL_BORDE)
    caja(draw, xs[1], y1, ancho_caja, h1, f"Controller ({CONTROLADORES})",
         "@RestController · @Valid", AZUL, AZUL_BORDE)
    caja(draw, xs[2], y1, ancho_caja, h1, f"Service ({SERVICIOS})",
         "reglas de negocio · @Transactional", AZUL, AZUL_BORDE)
    caja(draw, xs[3], y1, ancho_caja, h1, f"Repository / DAO ({REPOSITORIOS})",
         "Spring Data JPA", AZUL, AZUL_BORDE)

    for i in range(3):
        flecha(draw, xs[i] + ancho_caja, y1 + h1 // 2, xs[i + 1], y1 + h1 // 2)

    y2, h2 = 460, 150
    caja(draw, xs[0], y2, ancho_caja, h2, "JWT + SecurityConfig",
         "filtros por ruta y rol", AMBAR, AMBAR_BORDE, tam_titulo=24)
    caja(draw, xs[2], y2, ancho_caja, h2, "ProveedorDocumento (Strategy)",
         "interfaz común · 6 implementaciones de DNI y RUC", AMBAR, AMBAR_BORDE, tam_titulo=26)
    caja(draw, xs[3], y2, ancho_caja, h2, "PostgreSQL 16",
         "Flyway V1–V12", AMBAR, AMBAR_BORDE, tam_titulo=24)

    # Seguridad aplicada al controller, Strategy resuelto por DIP y persistencia.
    flecha(draw, xs[0] + ancho_caja - 20, y2 + 10, xs[1] + 120, y1 + h1, punteada=True)
    flecha(draw, xs[2] + ancho_caja // 2, y2, xs[2] + ancho_caja // 2, y1 + h1, etiqueta="DIP")
    flecha(draw, xs[3] + ancho_caja // 2, y1 + h1, xs[3] + ancho_caja // 2, y2)

    draw.text((62, 636), "BCrypt para contraseñas · rate limit 12/10 min por IP · documentos enmascarados en logs",
              font=fuente(16), fill=INK_SOFT)

    # Banda de pruebas.
    banda_y, banda_h = 690, 120
    draw.rounded_rectangle([50, banda_y, 1550, banda_y + banda_h], radius=14,
                           fill=AZUL, outline=AZUL_BORDE, width=2)
    titulo = f"Tests: {ARCHIVOS_PRUEBA} archivos de prueba · {CASOS_PRUEBA} casos"
    f_titulo = fuente(26, True)
    draw.text(((ANCHO - draw.textlength(titulo, font=f_titulo)) / 2, banda_y + 24),
              titulo, font=f_titulo, fill=INK)
    detalle = "Unitarios con Mockito · integración con H2 y las mismas migraciones · flujo recepción → OT → comprobante"
    f_detalle = fuente(17)
    draw.text(((ANCHO - draw.textlength(detalle, font=f_detalle)) / 2, banda_y + 66),
              detalle, font=f_detalle, fill=INK_SOFT)

    draw.text((50, 864), "El backend se empaqueta con Maven (mvn package) en un JAR ejecutable de ~75 MB con todas sus dependencias.",
              font=fuente(17), fill=INK_SOFT)
    draw.text((50, 896), "Se ejecuta con Java 21 (java -jar autogestion-backend-1.0.0.jar) o con docker compose up --build.",
              font=fuente(17), fill=INK_SOFT)

    os.makedirs(os.path.dirname(SALIDA), exist_ok=True)
    img.save(SALIDA, optimize=True)
    print(f"Diagrama generado: {SALIDA}")


if __name__ == "__main__":
    main()
