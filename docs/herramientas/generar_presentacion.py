#!/usr/bin/env python3
"""Genera la presentación de sustentación de AutoGestión.

Uso:
    python docs/herramientas/generar_presentacion.py

Salida: docs/AutoGestion_Presentacion_Final.pptx
18 diapositivas visibles para una exposición de 15 minutos, con el tiempo objetivo de
cada una en sus notas del expositor, y diapositivas ocultas de ampliación: al hacer clic
en un diagrama o captura se abre a pantalla completa y otro clic vuelve a la original.
"""
from __future__ import annotations

import os

from PIL import Image
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.oxml.ns import qn
from pptx.util import Inches, Pt

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CAPTURAS = os.path.join(BASE, "assets", "capturas")
EVIDENCIA = os.path.join(BASE, "evidencia")
SALIDA = os.path.join(BASE, "AutoGestion_Presentacion_Final.pptx")

ANCHO, ALTO = 13.333, 7.5
FONDO = RGBColor(0x0B, 0x0F, 0x14)
PANEL = RGBColor(0x12, 0x1A, 0x23)
BORDE = RGBColor(0x22, 0x30, 0x3F)
BLANCO = RGBColor(0xF2, 0xF5, 0xF9)
GRIS = RGBColor(0x94, 0xA3, 0xB8)
AMBAR = RGBColor(0xF5, 0x9E, 0x0B)
VERDE = RGBColor(0x10, 0xB9, 0x81)
ROJO = RGBColor(0xF8, 0x71, 0x71)
FUENTE = "Segoe UI"

prs = Presentation()
prs.slide_width = Inches(ANCHO)
prs.slide_height = Inches(ALTO)
BLANK = prs.slide_layouts[6]


VISIBLES = []


def _base():
    """Diapositiva con fondo y transición suave; no lleva numeración por sí sola."""
    slide = prs.slides.add_slide(BLANK)
    fondo = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, prs.slide_width, prs.slide_height)
    fondo.name = "Fondo"
    fondo.fill.solid()
    fondo.fill.fore_color.rgb = FONDO
    fondo.line.fill.background()
    fondo.shadow.inherit = False
    # Transición fade para que el salto al zoom no sea un corte seco.
    trans = slide._element.makeelement(qn("p:transition"), {"spd": "med"})
    trans.append(slide._element.makeelement(qn("p:fade"), {}))
    slide._element.append(trans)
    return slide


def nueva():
    slide = _base()
    VISIBLES.append(slide)
    return slide


def nueva_zoom():
    """Diapositiva oculta a la que se salta por hipervínculo desde una imagen."""
    slide = _base()
    slide._element.set("show", "0")
    return slide


def texto(slide, x, y, w, h, contenido, tam=14, negrita=False, color=BLANCO,
          alinear=PP_ALIGN.LEFT, espacio=1.0):
    caja = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = caja.text_frame
    tf.word_wrap = True
    tf.margin_left = 0
    tf.margin_right = 0
    tf.margin_top = 0
    tf.margin_bottom = 0
    # Cada línea es un párrafo real, no un salto dentro del mismo run.
    for i, linea in enumerate(contenido.split("\n")):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = alinear
        p.line_spacing = espacio
        run = p.add_run()
        run.text = linea
        run.font.name = FUENTE
        run.font.size = Pt(tam)
        run.font.bold = negrita
        run.font.color.rgb = color
    return caja


def parrafos(slide, x, y, w, h, items, tam=14, color=BLANCO, prefijo="•  ",
             color_prefijo=AMBAR, espacio=10):
    caja = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = caja.text_frame
    tf.word_wrap = True
    tf.margin_left = 0
    tf.margin_right = 0
    tf.margin_top = 0
    tf.margin_bottom = 0
    for i, item in enumerate(items):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.space_after = Pt(espacio)
        p.line_spacing = 1.05
        run = p.add_run()
        run.text = prefijo
        run.font.name = FUENTE
        run.font.size = Pt(tam)
        run.font.bold = True
        run.font.color.rgb = color_prefijo
        run2 = p.add_run()
        run2.text = item
        run2.font.name = FUENTE
        run2.font.size = Pt(tam)
        run2.font.color.rgb = color
    return caja


def tarjeta(slide, x, y, w, h, titulo, cuerpo, acento=AMBAR, tam_titulo=16, tam_cuerpo=12):
    forma = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(x), Inches(y), Inches(w), Inches(h))
    forma.adjustments[0] = 0.06
    forma.fill.solid()
    forma.fill.fore_color.rgb = PANEL
    forma.line.color.rgb = BORDE
    forma.line.width = Pt(0.75)
    forma.shadow.inherit = False
    barra = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(x), Inches(y), Inches(0.055), Inches(h))
    barra.fill.solid()
    barra.fill.fore_color.rgb = acento
    barra.line.fill.background()
    texto(slide, x + 0.32, y + 0.24, w - 0.55, 0.4, titulo, tam_titulo, True, BLANCO)
    texto(slide, x + 0.32, y + 0.78, w - 0.55, h - 0.95, cuerpo, tam_cuerpo, False, GRIS, espacio=1.1)


def imagen(slide, ruta, x, y, w, h, borde=True):
    with Image.open(ruta) as im:
        iw, ih = im.size
    escala = min(w / iw, h / ih)
    nw, nh = iw * escala, ih * escala
    izq = x + (w - nw) / 2
    sup = y + (h - nh) / 2
    pic = slide.shapes.add_picture(ruta, Inches(izq), Inches(sup), Inches(nw), Inches(nh))
    if borde:
        pic.line.color.rgb = BORDE
        pic.line.width = Pt(0.75)
    return pic


def crear_zoom(original, ruta, pic):
    """Crea una diapositiva oculta con la imagen a pantalla completa y vuelta al original."""
    zs = nueva_zoom()
    fondo = zs.shapes[0]
    fondo.click_action.target_slide = original

    grande = imagen(zs, ruta, 0, 0, ANCHO, ALTO - 0.34, borde=False)
    grande.click_action.target_slide = original

    # Barra fina a todo el ancho: no tapa el contenido de la captura ampliada.
    boton = zs.shapes.add_shape(
        MSO_SHAPE.RECTANGLE, 0, Inches(ALTO - 0.34), prs.slide_width, Inches(0.34),
    )
    boton.fill.solid()
    boton.fill.fore_color.rgb = PANEL
    boton.line.color.rgb = BORDE
    boton.line.width = Pt(0.75)
    boton.shadow.inherit = False
    boton.click_action.target_slide = original
    tf = boton.text_frame
    tf.word_wrap = False
    tf.margin_left = 0
    tf.margin_right = 0
    tf.margin_top = 0
    tf.margin_bottom = 0
    tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    p = tf.paragraphs[0]
    p.alignment = PP_ALIGN.CENTER
    run = p.add_run()
    run.text = "↩  Clic en cualquier parte para volver a la diapositiva"
    run.font.name = FUENTE
    run.font.size = Pt(10)
    run.font.bold = True
    run.font.color.rgb = BLANCO

    pic.click_action.target_slide = zs


def ampliable(slide, ruta, x, y, w, h, borde=True):
    """Imagen normal que, al hacer clic en presentación, abre su versión a pantalla completa."""
    pic = imagen(slide, ruta, x, y, w, h, borde)
    crear_zoom(slide, ruta, pic)
    return pic


def pie(slide, x, y, w, texto_pie):
    texto(slide, x, y, w, 0.28, texto_pie, 10, False, GRIS, PP_ALIGN.CENTER)


def cabecera(slide, kicker, titulo, subtitulo=None):
    texto(slide, 0.62, 0.48, 9.0, 0.28, kicker.upper(), 11, True, AMBAR)
    texto(slide, 0.62, 0.82, 11.8, 0.6, titulo, 30, True, BLANCO)
    if subtitulo:
        texto(slide, 0.62, 1.36, 11.8, 0.32, subtitulo, 13, False, GRIS)


def grilla_capturas(slide, celdas):
    """Cuatro capturas ampliables en una grilla de 2 × 2, cada una con su leyenda."""
    x0, y0, w, h, gap = 0.62, 1.95, 5.95, 2.25, 0.22
    for i, (archivo, leyenda) in enumerate(celdas):
        x = x0 + (i % 2) * (w + gap)
        y = y0 + (i // 2) * (h + 0.45)
        ampliable(slide, os.path.join(CAPTURAS, archivo), x, y, w, h - 0.25)
        pie(slide, x, y + h - 0.2, w, leyenda)


def pie_pagina(slide, numero):
    linea = slide.shapes.add_connector(1, Inches(0.62), Inches(7.02), Inches(12.71), Inches(7.02))
    linea.line.color.rgb = BORDE
    linea.line.width = Pt(0.75)
    texto(slide, 0.62, 7.10, 8.0, 0.25, "AutoGestión · Curso Integrador I · Sistemas Software", 9, False, GRIS)
    texto(slide, 11.7, 7.10, 1.0, 0.25, f"{numero:02d}", 9, True, AMBAR, PP_ALIGN.RIGHT)


def notas(slide, texto_notas):
    slide.notes_slide.notes_text_frame.text = texto_notas


def stat(slide, x, y, valor, etiqueta, color=AMBAR):
    texto(slide, x, y, 2.7, 0.9, valor, 44, True, color)
    texto(slide, x, y + 0.92, 2.7, 0.5, etiqueta, 12, False, GRIS, espacio=1.05)


# ---------------------------------------------------------------------------
# 1. Portada
# ---------------------------------------------------------------------------
s = nueva()
imagen(s, os.path.join(EVIDENCIA, "logo-autogestion.png"), 0.75, 1.05, 1.1, 1.25, borde=False)
texto(s, 2.15, 0.98, 9.8, 0.3, "CURSO INTEGRADOR I · SISTEMAS SOFTWARE", 12, True, AMBAR)
texto(s, 2.15, 1.38, 10.2, 1.0, "AutoGestión", 56, True, BLANCO)
texto(s, 2.15, 2.42, 10.0, 0.5, "Sistema de autogestión para taller mecánico", 22, False, GRIS)
linea = s.shapes.add_connector(1, Inches(2.15), Inches(3.12), Inches(11.9), Inches(3.12))
linea.line.color.rgb = AMBAR
linea.line.width = Pt(2)
texto(s, 2.15, 3.42, 10.2, 0.9,
      "Recepción · cotización · órdenes de trabajo · inventario · caja · portal del cliente",
      14, False, BLANCO)
texto(s, 0.78, 5.02, 6.2, 1.5,
      "Benites Moran, Anthony Jordan\nKung Bobadilla, Wenglian\nValle Cobeñas, Carlos Javier\nZapata Sanchez, Eduar Trinidad\nZegarra Requejo, Juan David",
      11.5, False, GRIS, espacio=1.25)
texto(s, 7.1, 5.02, 5.4, 1.5,
      "Docente: Denny John Fuentes Adrianzen\nRepositorio: github.com/javier-valle/SistemaAutoGestion\nJava 21 · Spring Boot 3 · PostgreSQL 16 · Docker\nDiciembre de 2026",
      11.5, False, GRIS, espacio=1.25)
notas(s, "Buenos días. Somos el equipo de AutoGestión y en 15 minutos presentamos el problema, "
         "las alternativas, el alcance, la arquitectura, el producto, las pruebas, el despliegue "
         "y la operación. La demostración en vivo va antes del cierre. El guion está cronometrado: "
         "cada diapositiva trae su tiempo objetivo en las notas. Un clic en cualquier diagrama o "
         "captura lo abre a pantalla completa; otro clic vuelve.")

# ---------------------------------------------------------------------------
# 2. Problema
# ---------------------------------------------------------------------------
s = nueva()
cabecera(s, "Contexto", "Un taller que vive en el cuaderno",
         "El problema que resuelve el sistema, antes de hablar de tecnología.")
tarjeta(s, 0.62, 1.95, 4.0, 2.6, "Registro disperso",
        "Cuaderno, Excel y WhatsApp. El historial del vehículo no está en un solo lugar y "
        "cada consulta se responde de memoria.")
tarjeta(s, 4.72, 1.95, 4.0, 2.6, "Stock sin control",
        "Repuestos consumidos sin kardex. Compras, mermas y costos no se pueden reconstruir "
        "ni cuadrar contra la caja.")
tarjeta(s, 8.82, 1.95, 4.0, 2.6, "Cliente sin visibilidad",
        "Estado de la orden, cotización y comprobante exigen una llamada. El cliente no tiene "
        "un canal directo ni trazable.")
texto(s, 0.62, 5.05, 12.2, 0.8,
      "AutoGestión une el flujo completo —recepción, diagnóstico, cotización, OT, inventario, "
      "cobro y entrega— con un portal para el cliente.",
      17, False, BLANCO, espacio=1.15)
notas(s, "El taller trabaja con cuaderno y Excel. Eso genera tres dolores concretos: no hay un "
         "historial único del vehículo, el stock no cuadra y el cliente depende de una llamada. "
         "La solución debía cubrir el flujo completo sin sumar complejidad al taller.")

# ---------------------------------------------------------------------------
# 3. Alternativas
# ---------------------------------------------------------------------------
s = nueva()
cabecera(s, "Alternativas", "Tres caminos, una decisión",
         "Se evaluó costo, encaje con el proceso y tiempo de puesta en marcha.")
tarjeta(s, 0.62, 1.95, 3.95, 3.35, "ERP genérico",
        "Cubre de más y cobra de más. La mayoría de módulos no aplica a un taller y la "
        "parametrización retrasa la entrega.", ROJO, 18, 12.5)
texto(s, 0.95, 4.65, 3.3, 0.3, "Descartado: costo y sobredimensionamiento", 10.5, True, ROJO)
tarjeta(s, 4.72, 1.95, 3.95, 3.35, "Excel + WhatsApp",
        "Barato al inicio, pero sin permisos, sin trazabilidad y sin una sola fuente de verdad "
        "para caja e inventario.", ROJO, 18, 12.5)
texto(s, 5.05, 4.65, 3.3, 0.3, "Descartado: no escala ni audita", 10.5, True, ROJO)
tarjeta(s, 8.82, 1.95, 3.95, 3.35, "Desarrollo a medida",
        "Java 21 + Spring Boot + PostgreSQL. Alcance del taller, roles reales, despliegue "
        "reproducible y código propio.", VERDE, 18, 12.5)
texto(s, 9.15, 4.65, 3.3, 0.3, "Elegido: encaje y control del alcance", 10.5, True, VERDE)
texto(s, 0.62, 5.55, 12.2, 0.6,
      "La decisión mantiene una sola fuente de datos y permite crecer sin reescribir el núcleo.",
      15, False, GRIS)
notas(s, "Evaluamos tres alternativas. Un ERP genérico era caro y sobredimensionado; Excel con "
         "WhatsApp no daba permisos ni trazabilidad; el desarrollo a medida encajaba con el "
         "proceso y con el tiempo del curso. Se eligió Java con Spring Boot y PostgreSQL.")

# ---------------------------------------------------------------------------
# 4. Requerimientos y alcance
# ---------------------------------------------------------------------------
s = nueva()
cabecera(s, "Alcance", "Cincuenta requerimientos, un solo sistema",
         "Nueve módulos, cuatro roles de personal y un portal; cada requisito tiene endpoint, prueba y pantalla.")
stat(s, 0.75, 1.95, "50", "requerimientos funcionales", AMBAR)
stat(s, 3.55, 1.95, "14", "no funcionales verificables", AMBAR)
stat(s, 6.35, 1.95, "9", "módulos en producción", VERDE)
stat(s, 9.15, 1.95, "27", "pantallas entre panel y portal", VERDE)
tarjeta(s, 0.62, 3.42, 5.9, 2.65, "Trazabilidad, no promesas",
        "Cada RF apunta al endpoint real que lo implementa, la prueba que lo cubre y la pantalla "
        "donde se usa.\n"
        "El documento marca lo que el sistema hace; lo que no hace está en «fuera de alcance».\n"
        "50 RF y 14 RNF revisados contra el código, no contra la intención.",
        VERDE, 15, 11.5)
tarjeta(s, 6.72, 3.42, 5.98, 2.65, "Fuera de alcance, decidido",
        "Facturación electrónica ante SUNAT, app móvil nativa, pasarela de pago, multi-sucursal, "
        "contabilidad y planillas, lector de código de barras y WhatsApp automático.\n"
        "Son decisiones registradas en el Charter, no requisitos incumplidos.",
        ROJO, 15, 11.5)
texto(s, 0.62, 6.35, 12.1, 0.35,
      "docs/REQUERIMIENTOS.md · tabla de trazabilidad RF → endpoint → prueba → pantalla",
      10.5, False, GRIS)
notas(s, "El alcance se cerró en 50 requerimientos funcionales y 14 no funcionales repartidos en "
         "nueve módulos y 27 pantallas. Lo importante no es el número: cada RF está amarrado a un "
         "endpoint que existe, a una prueba que lo cubre y a la pantalla donde se usa. También está "
         "escrito lo que el sistema no hace —SUNAT, app nativa, pasarela, multi-sucursal— porque un "
         "límite declarado no es un requisito incumplido.")

# ---------------------------------------------------------------------------
# 5. Arquitectura
# ---------------------------------------------------------------------------
s = nueva()
cabecera(s, "Diseño de la solución", "Arquitectura por capas: MVC + DAO + SOLID",
         "El control vive en el servidor; la vista solo presenta datos. Clic en el diagrama para ampliarlo.")
ampliable(s, os.path.join(EVIDENCIA, "anexo-c2-arquitectura.png"), 0.62, 1.78, 12.1, 4.95)
pie(s, 0.62, 6.78, 12.1, "Controller → Service → Repository/DAO · Strategy en ProveedorDocumento · seguridad transversal")
notas(s, "La arquitectura es MVC en cuatro capas. Los controladores validan y delegan; los "
         "servicios aplican las reglas y transacciones; los repositorios Spring Data son la capa "
         "DAO. El patrón Strategy permite sumar fuentes de DNI o RUC sin tocar el servicio: eso "
         "es OCP y DIP en concreto. La seguridad —JWT, BCrypt y rate limit— es transversal.")

# ---------------------------------------------------------------------------
# 6. Modelo de datos
# ---------------------------------------------------------------------------
s = nueva()
cabecera(s, "Diseño de datos", "Veintinueve tablas y un solo dueño del esquema",
         "Flyway aplica las migraciones; Hibernate solo valida. Clic en el modelo para ampliarlo.")
ampliable(s, os.path.join(EVIDENCIA, "anexo-c1-modelo-datos.png"), 0.62, 1.78, 7.55, 4.82)
parrafos(s, 8.45, 1.95, 4.3, 4.7, [
    "29 tablas en tercera forma normal, con claves foráneas e índices por placa, documento y fecha.",
    "Una sola cotización vigente por diagnóstico: índice parcial en la migración V10.",
    "Comprobante con serie y correlativo por tipo; anular no reutiliza el número.",
    "Stock y pagos con bloqueo de fila: el doble clic ya no descuadra nada.",
    "token_version en el usuario: cerrar sesión revoca el token de verdad.",
    "Auditoría en tablas sensibles: quién creó, quién modificó y cuándo.",
], 12.5, espacio=9)
pie(s, 0.62, 6.78, 7.55, "docs/evidencia/anexo-c1-modelo-datos.png · 29 tablas · V1–V12 inmutables")
notas(s, "El modelo tiene 29 tablas y un único dueño del esquema: Flyway. Hibernate no crea ni "
         "cambia nada, solo valida al arrancar. Las reglas que el negocio no perdona viven en la "
         "base: una cotización vigente por diagnóstico con un índice parcial, correlativos que no "
         "se reutilizan al anular, bloqueo de fila en stock y pagos para que el doble clic no "
         "descuadre, y token_version para revocar sesiones. Las migraciones son inmutables: "
         "cambiarlas rompería el checksum en bases existentes.")

# ---------------------------------------------------------------------------
# 7. Flujo
# ---------------------------------------------------------------------------
s = nueva()
cabecera(s, "Producto final", "Del ingreso del vehículo a la entrega",
         "Cada paso deja registro y exige un rol autorizado. Clic en el diagrama para ampliarlo.")
ampliable(s, os.path.join(EVIDENCIA, "anexo-c4-proceso.png"), 0.62, 1.75, 12.1, 4.95)
pie(s, 0.62, 6.78, 12.1, "Recepción → diagnóstico → cotización → OT → ejecución → comprobante → pago y entrega")
notas(s, "El flujo tiene siete pasos. Recepción registra cliente, vehículo y problema; el mecánico "
         "diagnostica; administración cotiza; si el cliente aprueba se crea la OT; el mecánico "
         "consume repuestos y cierra; se emite boleta o factura; y recién entonces se entrega. "
         "Si la cotización se rechaza, el portal avisa al cliente y el circuito termina.")

# ---------------------------------------------------------------------------
# 8. Roles y permisos
# ---------------------------------------------------------------------------
s = nueva()
cabecera(s, "Seguridad de acceso", "Cuatro roles de personal y un portal sin cuentas",
         "El backend decide con @RolesAllowed; el menú solo oculta. Clic en la captura para ampliarla.")
filas_rol = [
    ("ADMIN", "Todo el sistema: equipo, claves, gastos y reportes consolidados.", AMBAR),
    ("RECEPCIONISTA", "Clientes, recepción, cotización, cobro, comprobantes y entrega.", AMBAR),
    ("MECÁNICO", "Solo sus órdenes: diagnóstico, avance y consumo de repuestos.", AMBAR),
    ("ALMACENERO", "Inventario, movimientos, compras y proveedores.", AMBAR),
    ("CLIENTE", "Portal con documento y placa: estado, cotizaciones y comprobantes.", VERDE),
]
for i, (rol, alcance, color_rol) in enumerate(filas_rol):
    y = 1.95 + i * 0.84
    texto(s, 0.62, y, 2.3, 0.3, rol, 13, True, color_rol)
    texto(s, 2.95, y - 0.02, 4.7, 0.7, alcance, 12, False, BLANCO, espacio=1.1)
ampliable(s, os.path.join(CAPTURAS, "equipo.png"), 8.0, 1.95, 4.62, 3.05)
pie(s, 8.0, 5.08, 4.62, "Equipo y claves: solo el administrador restablece contraseñas")
texto(s, 0.62, 6.2, 7.2, 0.55,
      "JwtAuthFilter valida el token en cada petición; ocultar un botón no protege nada.\n"
      "Matriz completa por módulo y por pestaña de reportes en docs/permisos.md.",
      10.5, False, GRIS, espacio=1.15)
notas(s, "Hay cuatro roles de personal y un cliente que no tiene cuenta. La autorización real está "
         "en el backend con @RolesAllowed endpoint por endpoint, y JwtAuthFilter valida el token en "
         "cada petición; el menú solo oculta lo que no corresponde, porque esconder un botón no "
         "protege nada. El mecánico ve únicamente sus órdenes, el almacenero no toca caja y el "
         "cliente entra al portal con documento y placa, con un token de vigencia corta limitado a "
         "sus propios datos.")

# ---------------------------------------------------------------------------
# 9. Ventanas de operación
# ---------------------------------------------------------------------------
s = nueva()
cabecera(s, "Ventanas del sistema", "La operación diaria del taller",
         "Recepción, cotización, inventario y caja. Clic en una captura para verla completa.")
celdas = [
    ("recepcion-nueva.png", "Recepción en 4 pasos: cliente, vehículo, problema y confirmación"),
    ("diagnostico-cotizacion.png", "Diagnóstico y cotización con totales calculados en el servidor"),
    ("inventario-stock.png", "Inventario con kardex, costo, margen y alertas de stock"),
    ("pago-entrega.png", "Pago y entrega con boleta o factura, serie y correlativo"),
]
grilla_capturas(s, celdas)
notas(s, "Estas son las cuatro pantallas del día a día. Recepción guía al recepcionista en cuatro "
         "pasos; cotización calcula subtotal, IGV y total en el servidor; inventario muestra el "
         "kardex y descuenta stock al consumir; pago/entrega emite el comprobante y bloquea la "
         "entrega hasta que exista pago.")

# ---------------------------------------------------------------------------
# 10. Gestión
# ---------------------------------------------------------------------------
s = nueva()
cabecera(s, "Ventanas del sistema", "Taller, órdenes y decisiones",
         "El tablero, las órdenes y los reportes por rol. Clic en una captura para verla completa.")
celdas = [
    ("mecanico-panel.png", "Panel del mecánico: solo sus órdenes y el avance de cada una"),
    ("mecanico-ordenes.png", "Órdenes asignadas: estado, placa y acciones del mecánico"),
    ("reportes.png", "Reportes con filtros, gráficos accesibles y exportación a Excel/PDF"),
    ("dashboard-tema-claro.png", "Dashboard con indicadores, alertas de stock y accesos rápidos"),
]
grilla_capturas(s, celdas)
notas(s, "El mecánico ve solo sus órdenes y su avance; el administrador ve el tablero completo. "
         "Las órdenes muestran estado, placa y acciones. Los reportes tienen pestañas por rol y "
         "exportan la tabla visible a Excel o PDF. El dashboard resume OT, ingresos y stock.")

# ---------------------------------------------------------------------------
# 11. Portal del cliente
# ---------------------------------------------------------------------------
s = nueva()
cabecera(s, "Portal del cliente", "El cliente entra con documento y placa",
         "Sin contraseña: token CLIENTE limitado a /api/portal/**. Clic en una captura para ampliarla.")
ancho_img, alto_img, gap8 = 3.95, 2.75, 0.2
for i, (archivo, leyenda) in enumerate([
    ("portal-cliente-login.png", "Identificación con documento y placa"),
    ("portal-cliente-panel.png", "Estado de la orden, vehículos y contacto"),
    ("portal-cliente-cotizaciones.png", "Cotización con precios para aprobar o rechazar"),
]):
    x = 0.62 + i * (ancho_img + gap8)
    ampliable(s, os.path.join(CAPTURAS, archivo), x, 1.95, ancho_img, alto_img)
    pie(s, x, 4.78, ancho_img, leyenda)
texto(s, 0.62, 5.55, 12.1, 0.9,
      "Además: comprobantes con PDF y QR, historial por vehículo, encuesta, privacidad y baja de cuenta.",
      14, False, GRIS, espacio=1.15)
notas(s, "El portal es la entrada del cliente: documento y placa, sin contraseña. Recibe un token "
         "de rol CLIENTE que solo abre su información. Puede ver el estado, aprobar o rechazar una "
         "cotización, descargar comprobantes y ejercer la baja de cuenta. El personal nunca ve "
         "precios fijados por el cliente: el monto lo calcula el servidor.")

# ---------------------------------------------------------------------------
# 12. Pruebas
# ---------------------------------------------------------------------------
s = nueva()
cabecera(s, "Pruebas de software", "La calidad se mide, no se declara",
         "Suite completa regenerada el 01-12-2026, con las clases de seguridad incluidas.")
stat(s, 0.75, 1.95, "160", "pruebas en verde", VERDE)
stat(s, 3.55, 1.95, "0", "fallos y errores", VERDE)
stat(s, 6.35, 1.95, "36", "archivos de prueba", AMBAR)
stat(s, 9.15, 1.95, "22", "comprobaciones de humo", AMBAR)
parrafos(s, 0.75, 3.55, 5.8, 2.4, [
    "Unitarias con JUnit 5 + Mockito sobre reglas de negocio.",
    "Integración con H2 y las mismas migraciones Flyway.",
    "Seguridad con MockMvc: roles, IDOR, XSS y revocación.",
], 14)
parrafos(s, 7.0, 3.55, 5.6, 2.4, [
    "Flujo completo recepción → OT → comprobante → reportes.",
    "Esquema validado desde una base vacía (V1–V12).",
    "Humo de despliegue: cabeceras, CORS, Actuator y tamaño.",
], 14)
texto(s, 0.75, 6.1, 12.0, 0.4,
      "Evidencia: docs/evidencia/mvn-test-completo.txt · 160 pruebas, 0 fallos, 0 omitidas",
      11, False, GRIS)
notas(s, "La suite tiene 160 casos en 36 archivos. Hay pruebas unitarias de reglas, de integración "
         "con H2 usando las mismas migraciones y de seguridad con MockMvc. El script de humo suma "
         "22 comprobaciones contra el stack real. El log completo quedó regenerado y muestra las "
         "clases de seguridad incluidas.")

# ---------------------------------------------------------------------------
# 13. Seguridad
# ---------------------------------------------------------------------------
s = nueva()
cabecera(s, "Pruebas de seguridad", "Cinco controles y tres hallazgos cerrados",
         "Informe único con herramientas, resultados y estado de cada observación.")
tarjeta(s, 0.62, 1.95, 5.9, 4.05, "Controles probados",
        "Autenticación: 401 sin token y con token falsificado\n"
        "Autorización por rol y por objeto (IDOR en la OT)\n"
        "Sesiones revocables con token_version\n"
        "Validación: @Valid y @SinHtml en 34 campos\n"
        "Inyección SQL: sin SQL concatenado; ORDER BY con lista blanca\n"
        "CORS, cabeceras, Actuator y límites de tamaño",
        VERDE, 18, 12.5)
tarjeta(s, 6.72, 1.95, 5.98, 4.05, "Hallazgos y estado",
        "3 cerrados: consentimiento sin validar, falta de propiedad en la OT y logout sin revocación.\n\n"
        "7 brechas abiertas y documentadas: HTTPS/HSTS, health externo, usuario root, imágenes "
        "flotantes, escaneo SAST/DAST, pruebas HTTP de autorización y rate limit en vivo.",
        AMBAR, 18, 12.5)
texto(s, 0.62, 6.25, 12.1, 0.4,
      "Herramientas: JUnit + MockMvc · curl · Docker · OWASP ASVS 4.0.3 / API Top 10 · informe en docs/INFORME_PRUEBAS_SEGURIDAD.md",
      10.5, False, GRIS)
notas(s, "Probamos cinco controles: autenticación, autorización por rol y por objeto, sesiones, "
         "validación e inyección SQL. La revisión encontró tres huecos reales y los tres están "
         "cerrados con evidencia: consentimiento, IDOR en la orden de trabajo y revocación del "
         "token al salir. Quedan siete brechas de endurecimiento documentadas; no hay hallazgos "
         "altos abiertos sin medida.")

# ---------------------------------------------------------------------------
# 14. Despliegue
# ---------------------------------------------------------------------------
s = nueva()
cabecera(s, "Despliegue", "Maven construye; Docker Compose despliega",
         "Un solo origen, tres contenedores y migraciones automáticas.")
cajas = [
    (0.75, "Nginx", ":5501 público", "sirve portal y panel"),
    (4.85, "Spring Boot", ":8080 interno", "JAR sobre Java 21"),
    (8.95, "PostgreSQL 16", ":5433 local", "volumen pgdata"),
]
for x, titulo_caja, puerto, detalle in cajas:
    forma = s.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(x), Inches(2.05), Inches(3.55), Inches(1.75))
    forma.adjustments[0] = 0.08
    forma.fill.solid()
    forma.fill.fore_color.rgb = PANEL
    forma.line.color.rgb = AMBAR
    forma.line.width = Pt(1)
    forma.shadow.inherit = False
    texto(s, x + 0.25, 2.22, 3.05, 0.4, titulo_caja, 19, True, BLANCO)
    texto(s, x + 0.25, 2.72, 3.05, 0.3, puerto, 13, True, AMBAR)
    texto(s, x + 0.25, 3.06, 3.05, 0.3, detalle, 11, False, GRIS)
for x in (4.35, 8.45):
    flecha = s.shapes.add_shape(MSO_SHAPE.RIGHT_ARROW, Inches(x), Inches(2.78), Inches(0.42), Inches(0.28))
    flecha.fill.solid()
    flecha.fill.fore_color.rgb = BORDE
    flecha.line.fill.background()
parrafos(s, 0.75, 4.25, 12.0, 1.9, [
    "Maven: dependency:go-offline → package → JAR de ~75 MB con Tomcat embebido.",
    "Flyway aplica V1–V12 al arrancar; Hibernate valida el esquema (ddl-auto=validate).",
    "Solo el 5501 es público; 8080 y 5433 escuchan en 127.0.0.1.",
    "Healthchecks, restart: unless-stopped y rotación de logs ya aplicados.",
], 14)
texto(s, 0.75, 6.2, 12.0, 0.4,
      "Verificación: 22 ok de humo · 3 contenedores healthy · login y flujo completo contra PostgreSQL",
      11, False, GRIS)
notas(s, "Maven resuelve dependencias, compila, ejecuta las 160 pruebas y empaqueta un JAR con "
         "Tomcat dentro. Docker Compose levanta base, backend y Nginx. El navegador solo conoce "
         "el 5501; Nginx reenvía /api al backend, así que no hay CORS en el camino normal. Flyway "
         "es el único dueño del esquema.")

# ---------------------------------------------------------------------------
# 15. Monitoreo
# ---------------------------------------------------------------------------
s = nueva()
cabecera(s, "Operación", "Monitoreo con umbrales, no con buena voluntad",
         "Lo que se mide, dónde se ve y cada cuánto se revisa.")
stat(s, 0.75, 1.95, "3", "healthchecks activos", VERDE)
stat(s, 3.55, 1.95, "14", "métricas con umbral", AMBAR)
stat(s, 6.35, 1.95, "30", "MB de logs por servicio", AMBAR)
stat(s, 9.15, 1.95, "22", "comprobaciones de humo", VERDE)
parrafos(s, 0.75, 3.42, 5.7, 2.3, [
    "Docker: healthcheck del backend contra /actuator/health con start_period de 90 s.",
    "Nginx responde /offline.html; la base se comprueba con pg_isready.",
    "Logs json-file de 10 MB × 3 por servicio: 30 MB de techo, sin llenar el disco.",
    "Actuator + Micrometer exponen salud y métricas a Prometheus.",
], 13, espacio=9)
tarjeta(s, 6.75, 3.35, 5.95, 2.15, "Rutina de revisión",
        "Diaria: salud, errores 5xx y espacio en disco.\n"
        "Semanal: reinicios, latencia y tasa de error.\n"
        "Mensual: crecimiento de la base y respaldos.\n"
        "Trimestral: revisión de umbrales y alertas.",
        AMBAR, 15, 11.5)
texto(s, 0.75, 5.85, 12.0, 0.5,
      "Umbrales: 5xx > 1 % en 15 min · disco > 80 % · 20 logins fallidos en 10 min · respaldo del día ausente = alerta.",
      11.5, False, BLANCO, espacio=1.15)
texto(s, 0.75, 6.45, 12.0, 0.3,
      "docs/PLAN_MONITOREO.md · 14 métricas con fuente, umbral y frecuencia",
      10, False, GRIS)
notas(s, "El monitoreo no depende de mirar la pantalla: hay tres healthchecks —backend, frontend y "
         "base— y restart unless-stopped para que un contenedor caído vuelva solo. Los logs tienen "
         "niveles y rotación de 10 MB por tres archivos, así que el techo es 30 MB por servicio. "
         "Actuator con Micrometer expone salud y métricas a Prometheus, y el plan fija 14 métricas "
         "con fuente, umbral y frecuencia, más una rutina diaria, semanal, mensual y trimestral.")

# ---------------------------------------------------------------------------
# 16. Mantenimiento y pendientes
# ---------------------------------------------------------------------------
s = nueva()
cabecera(s, "Operación", "Mantenimiento automatizado y pendientes con nombre",
         "Lo que ya corre solo, lo que se verificó y lo que falta antes de producción.")
tarjeta(s, 0.62, 1.95, 5.9, 2.95, "Ya funciona",
        "Respaldo diario 02:30 con retención 14/8/12 y pg_dump verificado.\n"
        "Ensayo de restauración el día 1 de cada mes en autogestion_ensayo.\n"
        "Ensayo real: 29 tablas, 7 clientes, 19 OT y 16 comprobantes.\n"
        "Scripts versionados + crontab instalable; Flyway inmutable.\n"
        "Procedimiento de actualización documentado y probado con Docker.",
        VERDE, 17, 12)
tarjeta(s, 6.72, 1.95, 5.98, 2.95, "Pendientes antes de producción",
        "HTTPS/HSTS real, health externo, usuario no root e imágenes fijadas.\n"
        "SAST/DAST, pruebas HTTP de autorización y rate limit en vivo.\n"
        "Restauración sobre la base real: hoy solo existe el ensayo.\n"
        "Rotación efectiva al llegar a 10 MB.\n"
        "Cada pendiente tiene prioridad y dueño en el informe de seguridad.",
        AMBAR, 17, 12)
texto(s, 0.62, 5.15, 12.1, 0.65,
      "Regla del proyecto: ningún pendiente queda sin dueño, prioridad y fecha de revisión.\n"
      "Los siete ítems abiertos, su medida y su estado están en el informe de seguridad.",
      11.5, False, BLANCO, espacio=1.15)
texto(s, 0.62, 6.35, 12.1, 0.3,
      "scripts/backup.sh · scripts/restore.sh --ensayo · scripts/crontab.autogestion · docs/INFORME_PRUEBAS_SEGURIDAD.md",
      10, False, GRIS)
notas(s, "El mantenimiento ya no es manual: un cron ejecuta el respaldo diario a las 02:30 con "
         "retención de 14 diarios, 8 semanales y 12 mensuales, y el día 1 de cada mes hace un ensayo "
         "de restauración en una base aparte. Ese ensayo devolvió 29 tablas, 7 clientes, 19 órdenes y "
         "16 comprobantes: el respaldo sirve. Lo que falta también tiene nombre y prioridad: HTTPS "
         "real, health externo, usuario no root, imágenes fijadas, SAST/DAST, pruebas HTTP de "
         "autorización, rate limit en vivo, restaurar sobre la base real y forzar la rotación de logs.")

# ---------------------------------------------------------------------------
# 17. Demostración en vivo
# ---------------------------------------------------------------------------
s = nueva()
cabecera(s, "Demostración", "El flujo completo, en vivo y en cinco pasos",
         "http://localhost:5501 · panel en /admin/ · admin@sanmartin.pe · Admin-2026*")
pasos = [
    ("1", "Recepción", "Cliente con DNI, vehículo con placa y problema, en cuatro pasos."),
    ("2", "Cotización", "Servicios y repuestos; subtotal, IGV y total los calcula el servidor."),
    ("3", "Orden de trabajo", "Asignar mecánico, consumir repuestos y avanzar el estado."),
    ("4", "Pago y comprobante", "Boleta o factura en PDF con QR y correlativo propio."),
    ("5", "Portal del cliente", "Documento y placa: estado, aprobación de cotización y comprobantes."),
]
for i, (num, titulo_paso, detalle) in enumerate(pasos):
    x = 0.62 + i * 2.44
    forma = s.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(x), Inches(1.95), Inches(2.26), Inches(2.1))
    forma.adjustments[0] = 0.07
    forma.fill.solid()
    forma.fill.fore_color.rgb = PANEL
    forma.line.color.rgb = BORDE
    forma.line.width = Pt(0.75)
    forma.shadow.inherit = False
    texto(s, x + 0.2, 2.08, 1.0, 0.5, num, 24, True, AMBAR)
    texto(s, x + 0.2, 2.62, 1.9, 0.3, titulo_paso, 11.5, True, BLANCO)
    texto(s, x + 0.2, 2.96, 1.9, 1.65, detalle, 10.5, False, GRIS, espacio=1.15)
texto(s, 0.62, 4.3, 12.1, 0.4,
      "Credenciales demo por rol: recepcionista@sanmartin.pe / Recep-2026* · mecanico1@sanmartin.pe / Meca-2026* · almacen@sanmartin.pe / Alma-2026*",
      10.5, False, BLANCO)
texto(s, 0.62, 4.8, 12.1, 0.85,
      "Si algo falla: las capturas de las diapositivas 9 a 11 y el log de la suite quedan como respaldo.\n"
      "Cada paso deja registro en la base: recepción, cotización, OT, comprobante y consulta del portal.",
      11.5, False, GRIS, espacio=1.2)
texto(s, 0.62, 5.85, 12.1, 0.35,
      "Antes de empezar: docker compose ps con 3 healthy · datos demo cargados · navegador al 100 % · pestaña del portal abierta.",
      10.5, False, AMBAR)
notas(s, "La demo sigue el mismo orden del flujo y dura un minuto por paso. Uno: recepción con "
         "cliente, vehículo y problema. Dos: cotización con servicios y repuestos, donde el servidor "
         "calcula subtotal, IGV y total. Tres: orden de trabajo, asignación de mecánico y consumo de "
         "repuestos con descuento de stock. Cuatro: pago y comprobante en PDF con QR. Cinco: portal "
         "del cliente con documento y placa, aprobación de cotización y descarga del comprobante. Si "
         "la red o el navegador fallan, las capturas ampliables de las diapositivas 9 a 11 sostienen "
         "la explicación sin improvisar.")

# ---------------------------------------------------------------------------
# 18. Cierre
# ---------------------------------------------------------------------------
s = nueva()
cabecera(s, "Cierre", "Un sistema que el taller puede usar, verificar y mantener",
         "Alcance completo, pruebas medibles y operación documentada.")
parrafos(s, 0.75, 2.0, 6.2, 2.6, [
    "Flujo completo de recepción a entrega, con portal del cliente.",
    "160 pruebas en verde y 22 comprobaciones de humo.",
    "3 hallazgos de seguridad cerrados y 7 brechas documentadas.",
    "Respaldo, restauración y cron funcionando sobre Docker.",
], 15, espacio=12)
ampliable(s, os.path.join(CAPTURAS, "portal-cliente.png"), 7.25, 1.95, 5.4, 2.9)
pie(s, 7.25, 4.92, 5.4, "Portal del cliente: estado, cotizaciones y comprobantes · clic para ampliar")
texto(s, 0.75, 6.05, 12.0, 0.7,
      "Demostración en vivo: http://localhost:5501 · Repositorio: github.com/javier-valle/SistemaAutoGestion",
      12.5, False, AMBAR)
notas(s, "Cerramos con lo que quedó: un flujo completo, pruebas medibles, seguridad revisada y "
         "operación automatizada. La demo ya mostró el circuito de punta a punta; lo que sigue está "
         "escrito con prioridad y dueño. Gracias; quedamos atentos a las preguntas.")

for i, slide in enumerate(VISIBLES, start=1):
    if i > 1:
        pie_pagina(slide, i)

# Guion de 15 minutos: tiempo objetivo de cada diapositiva visible, en segundos.
TIEMPOS = [30, 50, 45, 50, 60, 50, 50, 40, 60, 50, 55, 60, 55, 55, 45, 55, 60, 30]
assert len(TIEMPOS) == len(VISIBLES), (len(TIEMPOS), len(VISIBLES))
assert sum(TIEMPOS) == 15 * 60, sum(TIEMPOS)
for segundos, slide in zip(TIEMPOS, VISIBLES):
    guion = slide.notes_slide.notes_text_frame.text
    slide.notes_slide.notes_text_frame.text = f"⏱ {segundos // 60}:{segundos % 60:02d} · {guion}"

ocultas = len(prs.slides) - len(VISIBLES)
os.makedirs(os.path.dirname(SALIDA), exist_ok=True)
prs.save(SALIDA)
print(f"Presentación generada: {SALIDA} ({len(VISIBLES)} visibles para {sum(TIEMPOS) // 60} minutos "
      f"+ {ocultas} de ampliación ocultas, {len(prs.slides)} en total)")
