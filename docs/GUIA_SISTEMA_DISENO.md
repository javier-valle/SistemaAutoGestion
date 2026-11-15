# Guía del sistema de diseño · AutoGestión

**Versión 2.24.0 · noviembre 2026**
Una sola capa de tokens, un solo acento ámbar, dos temas. Aplica al panel del personal (4 roles) y al portal del cliente.

---

## 1. Principios

1. **Oficina técnica, no escaparate.** Superficies planas, bordes de 1 px, sombras cortas. El color informa, no decora.
2. **Un acento.** El ámbar (`--ag-oil`) marca la acción principal, el foco y el estado activo. Nada más compite con él.
3. **El estado nunca va solo por color.** Siempre insignia con texto + color (`.ag-badge`, `.pu-badge`).
4. **Densidad con aire.** 15 px de cuerpo, interlínea 1.6, espaciado en base 4.
5. **Una capa de variables.** Todo color, radio, sombra y espacio sale de `styles.css`. Ni `--v3-*` ni `--pu-*` existen ya.

---

## 2. Tokens

Viven en `frontend/css/styles.css` (`:root` y `[data-bs-theme="dark"]`). Son la **única** fuente.

### 2.1 Color

| Token | Claro | Oscuro | Uso |
|---|---|---|---|
| `--ag-ground` | `#f4f6f8` | `#0b1120` | fondo de la app |
| `--ag-surface` | `#ffffff` | `#1e293b` | tarjetas, tablas, campos |
| `--ag-surface-nested` | `#f7f9fb` | `#253449` | sub-superficies, filas alternas |
| `--ag-surface-3` | `#eef1f5` | `#253449` | hover de controles |
| `--ag-border` | `#e4e7ec` | `#334155` | separador principal |
| `--ag-border-strong` | `#cfd5de` | `#364152` | borde de campos |
| `--ag-text` | `#0f172a` | `#f1f5f9` | texto principal |
| `--ag-text-mid` | `#344054` | `#e2e8f0` | texto secundario |
| `--ag-text-muted` | `#667085` | `#94a3b8` | pistas, metadatos |
| `--ag-sidebar` | `#0c1118` | `#0c1118` | menú lateral (igual en ambos temas) |
| `--ag-oil` | `#d97706` | `#f59e0b` | **acento**: relleno de CTA, foco, activo |
| `--ag-oil-hover` | `#b45309` | `#d97706` | hover del relleno |
| `--ag-oil-text` | `#b45309` | `#fbbf24` | texto/enlace ámbar sobre fondo |
| `--ag-oil-contrast` | `#1a1204` | `#1a1204` | texto **sobre** relleno ámbar |
| `--ag-oil-surface` | `#fffbeb` | `rgba(245,158,11,.12)` | fondo tenue de acento |
| `--ag-oil-border` | `#fde68a` | `rgba(245,158,11,.25)` | borde tenue |
| `--ag-signal-go` / `-text` | `#059669` / `#047857` | `#34d399` / `#34d399` | éxito |
| `--ag-signal-stop` / `-text` | `#dc2626` / `#991b1b` | `#f87171` / `#f87171` | error / anulado |
| `--ag-caution` / `-text` | `#f59e0b` / `#b45309` | `#fbbf24` / `#fbbf24` | advertencia |
| `--ag-repuesto` / `-text` | `#7c3aed` / `#5b21b6` | `#a78bfa` / `#a78bfa` | etiqueta REPUESTO |
| `--ag-insumo` / `-text` | `#0284c7` / `#0369a1` | `#38bdf8` / `#38bdf8` | etiqueta INSUMO |

Regla de uso: **`--ag-oil` para rellenar, `--ag-oil-text` para escribir**. El relleno sobre blanco da 3.19:1 y no sirve como texto.

### 2.2 Espaciado, radios, elevación

| Grupo | Tokens | Valores |
|---|---|---|
| Espaciado | `--ag-s1 … --ag-s7` | 4, 8, 12, 16, 24, 32, 48 px |
| Radios | `--ag-r-sm / -md / -lg / -pill` | 8, 12, 16, 999 px |
| Alias heredados | `--ag-radius / -lg / -xl` | 8, 12, 16 px (misma escala) |
| Elevación | `--ag-elev-1/2/3` | 1 px, 18 px, 48 px con tinte azul-grafito |
| Foco | `--ag-ring` | `0 0 0 3px rgba(217,119,6,.22)` |

**Forma:** tarjetas y modales `--ag-r-lg`; campos, botones del panel e insignias `--ag-r-sm`; **píldora (`--ag-r-pill`) solo en los botones y la navegación del portal**, decisión deliberada para separar el tono consumidor del operativo.

### 2.3 Tipografía

| Rol | Familia | Uso |
|---|---|---|
| Titulares | Space Grotesk | h1–h5, cifras de KPI, marca (`letter-spacing: -.015em`) |
| Cuerpo | Inter | todo el texto corrido, 15 px / 1.6 |
| Datos | JetBrains Mono | folios, códigos, montos del portal |

Escala fija: `.66–.82` etiquetas y metadatos · `.9` controles · `1.55` cifras destacadas · h1 `1.6rem` (25.6 px medidos). Los KPI van en versalitas con `letter-spacing: .09em` y cifras tabulares.

---

## 3. Marco del panel

- **Barra superior de 60 px, sticky en todas las páginas.** Contiene hamburguesa (móvil), marca, buscador de cabecera, botón de ayuda, **selector de tema**, píldora de rol con punto de color y «Salir».
- **Menú lateral de 256 px**, colapsable a 72 px (estado en `ag-sidebar`), cajón con velo por debajo de 1024. Grupos: *Operación, Taller, Caja, Almacén, Gestión, Ayuda*.
- **Menú por rol** (`ROLE_NAV` en `api.js`): ADMIN 10 destinos, RECEPCIONISTA 8, ALMACENERO 3 (Dashboard/Inventario/Reportes), MECÁNICO 3 (Panel/Órdenes/Inventario). Las etiquetas «Panel» apuntan al panel del rol.
- **Cabecera de página:** icono + h1 + subtítulo a la izquierda; acciones a la derecha, primaria la última.
- **Atajos:** `Ctrl/⌘+K` abre la paleta de comandos, `Escape` cierra modales y el menú móvil, enlace «Saltar al contenido».

### 3.1 Anchos y rejillas

| Medida | Valor |
|---|---|
| Área útil a 1280 | 971 px (1280 − 256 de menú − 48 de márgenes) |
| Ancho del panel | **fluido**: llega hasta el borde derecho, alineado con la barra superior (sin tope de 1440) |
| Padding de página | 24 px (16 px por debajo de 1024) |
| KPI a 1280 | 4 columnas × 234 px |
| KPI a 1024 | 2 columnas × 485 px |
| KPI a 768 / 375 | 1 columna |
| Layouts | `stack`, `main` (1fr + 390), `wide` (3fr + 5fr), `sidebar` (1fr + 330) |

Las rejillas `.ag-grid-*` responden al **ancho del contenedor** (`@container page`) y, como refuerzo, a `@media`: 4 columnas por encima de 1180 px, 2 entre 721 y 1180, 1 por debajo de 721.

---

## 4. Componentes

| Componente | Clases | Notas |
|---|---|---|
| Tarjeta | `.ag-card`, `.ag-section` | `r-lg`, padding 16, borde 1 px |
| Indicador (KPI) | `.ag-indicator` + `.ag-indicator-icon/label/value` | icono tintado por categoría |
| Tabla | `.ag-table`, `.ag-table-wrap` | encabezado fijo, números a la derecha, filas alternas |
| Insignia de estado | `.ag-badge`, `.ag-badge-*` | texto + color, nunca solo color |
| Botones | `.ag-btn` + `-primary/-outline/-success/-danger/-ghost/-sm` | altura 36 px, 42 px en móvil |
| Campos | `.ag-form-control`, `.ag-form-label`, `.ag-field-hint`, `.ag-field-error` | etiqueta arriba, foco con `--ag-ring` |
| Pestañas | `.ag-tabs`, `.ag-tab`, `.ag-tabpane` | estado con `active`/`aria-selected` |
| Modal | `.ag-modal-overlay` + `.ag-modal` | foco atrapado, `role="dialog"`, `Escape`, clic en velo |
| Aviso flotante | `.ag-toast` | `aria-live` |
| Vacío / esqueleto | `.ag-empty`, `.ag-skeleton` | |
| Paginación | `.ag-pagination` | |
| Tablero | `.ag-kanban`, `.ag-kanban-col`, `.ag-state-card` | arrastrar y soltar solo a la transición válida |

---

## 4.1 Marca

![Marca de AutoGestión](evidencia/logo-autogestion.png)

- **Concepto:** monograma «A» de AutoGestión, en grafito `#0b1120` sobre losa ámbar `#d97706` con esquinas de 13/48 (unos 8 px a tamaño real). Un solo color de marca, sin degradados ni sombras.
- **Archivos:** `frontend/assets/logo-autogestion.svg` (marca, 48×48) y `frontend/favicon.svg` (misma marca con esquinas algo menores y trazo más grueso para 16 px).
- **Uso en la app:** SVG en línea (no petición extra) en la barra superior, el menú lateral y el portal: clase `.ag-brand-mark` (28 px; 22 px en el menú, 30 px en la barra, 32 px en el portal).
- **Wordmark:** «Auto<b>Gestión</b>», con «Gestión» en `--ag-oil-text` (`.ag-brand-acc`). Tipografía Space Grotesk heredada del contenedor.
- **Legibilidad probada a 16, 22, 32 y 64 px** sobre fondo claro y oscuro; el monograma se lee completo a 16 px, que es el tamaño del favicon.
- **Alternativa descartada:** tuerca hexagonal con check dentro. A 16 px el check cerraba el hueco y se leía como una insignia de verificación genérica.

## 5. Portal del cliente

- Barra **sticky** con 7 destinos + píldora de usuario; contenedor de 1120 px centrado.
- Tarjetas de `r-lg`, contadores con `minmax(130px, 1fr)`, listas con `minmax(240px, 1fr)`.
- Botones **píldora** ámbar con texto `--ag-oil-contrast`.
- Iconos SVG (sin emojis funcionales), incluida la tarjeta de notificaciones push.
- Misma paleta y mismos tokens que el panel: no hay colores propios del portal.

---

## 6. Accesibilidad (WCAG AA)

### 6.1 Contraste medido

| Par | Ratio | Cumple |
|---|---|---|
| Texto `#0f172a` / `#ffffff` | 17.85:1 | ✅ |
| Texto medio `#344054` / `#ffffff` | 10.46:1 | ✅ |
| Texto medio `#344054` / `#f4f6f8` | 9.66:1 | ✅ |
| Atenuado `#667085` / `#ffffff` | 4.97:1 | ✅ |
| Atenuado `#667085` / `#f4f6f8` | 4.59:1 | ✅ |
| Acento texto `#b45309` / `#ffffff` | 5.02:1 | ✅ |
| Acento texto `#b45309` / `#f4f6f8` | 4.64:1 | ✅ |
| Ámbar relleno `#d97706` / texto `#1a1204` | 5.82:1 | ✅ |
| Éxito texto `#047857` / `#ffffff` | 5.48:1 | ✅ |
| Peligro `#dc2626` / `#ffffff` | 4.83:1 | ✅ |
| Info `#0369a1` / `#e0f2fe` | 5.17:1 | ✅ |
| Menú: blanco 68 % / `#0c1118` | 9.60:1 | ✅ |
| Oscuro: `#e7ebf1` / `#11161e` | 15.17:1 | ✅ |
| Oscuro: atenuado `#94a3b8` / `#11161e` | 7.08:1 | ✅ |
| Oscuro: acento `#f59e0b` / `#11161e` | 8.45:1 | ✅ |

Uso **decorativo** (no texto): `#d97706` sobre blanco 3.19:1 y `#059669` sobre blanco 3.77:1; válidos como relleno de iconos y barras.

### 6.2 Comportamiento

- Foco visible en todo control (`--ag-ring`), `skip-link`, orden de tabulación natural.
- Modales: `role="dialog"`, `aria-modal`, foco al primer control, ciclo de Tab, retorno al disparador, `Escape` y clic en velo.
- Tablero: cada tarjeta anuncia «OT n, estado, placa»; al mover se anuncia en una región `aria-live`; el botón de la tarjeta es la alternativa de teclado.
- Gráficos: `role="img"` + `aria-label` con los datos y **tabla alternativa** oculta para lectores de pantalla.
- `prefers-reduced-motion` desactiva animaciones y scroll suave.
- Objetivos táctiles ≥ 42 px en móvil.

---

## 7. Qué cambió en esta versión

### Tokens
- Se **fusionaron** `--ag-*`, `--v3-*` y `--pu-*` en una sola capa. Se eliminaron los 40 tokens `--v3-*` y los 24 `--pu-*` de `admin.css` y `portal-ui.css`; sus usos se migraron a `--ag-*` (329 y 251 referencias) y también los estilos en línea de 5 páginas del portal.
- Valores unificados: fondo `#f4f6f8` (antes `#f1f5f9` y `#f4f5f7`), barra lateral `#0c1118` (antes también `#0f172a`), texto atenuado `#667085` (antes `#7a8699`, 3.69:1), radios 8/12/16 (antes dos escalas), interlínea 1.6.
- Nuevos: `--ag-oil-text`, `--ag-oil-contrast`, `--ag-sidebar*`, `--ag-topbar-h`, `--ag-gutter`, `--ag-maxw`, `--ag-r-*`, `--ag-elev-*`, `--ag-s1…s7`.

### Clases
- **Renombradas: ninguna.** Los nombres que usan HTML y JS se conservaron para no romper nada.
- **Añadidas:** `.pu-push*` (tarjeta push del portal), `.ag-topbar-icon`, `.is-dragging`, `.is-drop-ok`.
- **Eliminadas:** ninguna en uso.

### JavaScript
- `api.js`: píldora de rol y barra superior ahora incluyen el contenedor del selector de tema; bloque global de accesibilidad de modales.
- `ui-kit.js`: expone `window.agOpenPalette()`.
- `push-notifications.js`: etiquetas sin emojis y helper `setBtnLabel` para no borrar el icono SVG.
- `orden_trabajo.html`: arrastrar y soltar con validación de transición + anuncio accesible.
- `inventario.html`: las pestañas de Compras, Mermas y Proveedores salen del DOM para MECÁNICO (antes quedaban como botones muertos).
- `reportes.html`: `svgBars` añade `aria-label` y tabla alternativa.
- `offline.html`: reescrita con los tokens compartidos e iconos SVG.

---

## 8. Verificación

Medido en Chromium con sesiones reales (ADMIN y MECÁNICO) y cliente del portal:

| Comprobación | Resultado |
|---|---|
| KPI a 1280 / 1024 / 768 / 375 | 4 / 2 / 1 / 1 columnas, sin desbordamiento |
| Barra superior | sticky, 60 px, con tema y buscador, un solo selector visible |
| Menú lateral | 256 px en escritorio, cajón bajo 1024 |
| Consola | sin errores en dashboard, órdenes, inventario (mecánico) y portal |
| Inventario MECÁNICO | solo Stock, Movimientos y Alertas; sin botones muertos |
| Tablero | 4 columnas con `data-col`, tarjetas arrastrables solo cuando hay transición válida |
| Gráficos | `role="img"`, `aria-label` con datos, tabla oculta con las mismas cifras |
| Portal | un solo icono por botón, sin emojis, barra sticky, sin desbordamiento |

**No verificado:** lector de pantalla real (NVDA/VoiceOver), Safari y Firefox, rendimiento (Lighthouse) y el arrastre con puntero real (se comprobó la estructura y los manejadores, no el gesto).
