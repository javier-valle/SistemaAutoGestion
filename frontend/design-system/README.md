# Design System - Autogestión

Sistema de diseño coherente, accesible y escalable para la aplicación **Autogestión** (taller mecánico). Basado en tokens de diseño, componentes reutilizables y Storybook para documentación visual.

## 🚀 Inicio Rápido

```bash
# Instalar dependencias
cd frontend/design-system
npm install

# Levantar Storybook
npm run storybook

# Build estático para deploy
npm run build-storybook
```

## 📦 Estructura

```
design-system/
├── tokens.css          # Design tokens (CSS variables)
├── components.js       # Componentes JS vanilla
├── index.js            # Entry point + init
├── package.json        # Config npm + scripts
├── .storybook/         # Config Storybook
│   ├── main.ts
│   ├── preview.js
│   └── preview.css
├── *.stories.js        # Stories por componente
└── README.md           # Este archivo
```

## 🎨 Design Tokens

### Colores
- **Primary**: Indigo (`--color-primary-500` = #6366f1)
- **Semantic**: Success, Warning, Error, Info
- **Neutral**: Escala 50-950 para fondos, bordes, texto

### Tipografía
- **Fuente**: Inter (fallback: system fonts)
- **Escala**: 1.25 (major third) - xs(12px) → 5xl(48px)
- **Pesos**: 400, 500, 600, 700

### Espaciado
- Base: 4px (`--space-1` = 0.25rem)
- Escala: 0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24

### Sombras
- xs, sm, md, lg, xl, 2xl, inner, focus

### Radios
- none, sm(4px), md(6px), lg(8px), xl(12px), 2xl(16px), full

### Breakpoints
- sm: 640px, md: 768px, lg: 1024px, xl: 1280px, 2xl: 1536px

### Modo Oscuro
Automático vía `prefers-color-scheme` o forzado con `[data-theme="dark"]`

## 🧩 Componentes

| Componente | Descripción | Estado |
|------------|-------------|--------|
| `Button` | Botones con variantes, tamaños, loading, icons | ✅ |
| `Input` / `Textarea` / `Select` | Formularios accesibles con validación | ✅ |
| `Checkbox` / `Radio` / `RadioGroup` | Inputs de selección | ✅ |
| `Card` | Contenedores con header/body/footer | ✅ |
| `Badge` | Etiquetas semánticas con dot, removable | ✅ |
| `Avatar` | Imagen/fallback con status | ✅ |
| `Toast` | Notificaciones no intrusivas | ✅ |
| `Modal` / `ConfirmDialog` / `AlertDialog` | Diálogos modales | ✅ |
| `Table` | Tablas con sort, selección, acciones | ✅ |
| `Tabs` / `Accordion` | Navegación y contenido colapsable | ✅ |
| `Tooltip` / `Dropdown` | Overlays contextuales | ✅ |
| `Spinner` / `Progress` / `Skeleton` | Estados de carga | ✅ |

## 🛠 Uso

### En proyecto existente (vanilla JS)

```html
<!-- 1. Incluir tokens CSS -->
<link rel="stylesheet" href="/design-system/tokens.css">

<!-- 2. Incluir componentes -->
<script type="module" src="/design-system/components.js"></script>

<!-- 3. Usar componentes -->
<script type="module">
  import { initDesignSystem, Button, Card, Toast } from '/design-system/index.js';

  // Inicializar (auto-detecta tema)
  initDesignSystem({ theme: 'auto' });

  // Crear botón
  const btn = Button({
    variant: 'primary',
    size: 'md',
    children: 'Guardar',
    onClick: () => console.log('Guardado!')
  });
  document.body.appendChild(btn);

  // Toast
  Toast.success({ title: 'Éxito', message: 'Guardado correctamente' });
</script>
```

### Con build tools (Vite, Webpack, etc.)

```js
// main.js
import { initDesignSystem } from '@autogestion/design-system';
import '@autogestion/design-system/tokens.css';

initDesignSystem({ theme: 'auto' });
```

## 🎯 Accesibilidad (a11y)

- **WCAG 2.1 AA** como mínimo
- **Focus visible** en todos los interactivos
- **ARIA** roles, labels, live regions
- **Keyboard navigation** completa (Tab, Enter, Escape, Arrows)
- **Screen readers** probados con NVDA/JAWS
- **Color contrast** ≥ 4.5:1 (AA) / 7:1 (AAA)
- **Reduced motion** respetado

## 🌙 Temas

```js
// Tema automático (respeta prefers-color-scheme)
initDesignSystem({ theme: 'auto' });

// Forzar claro
initDesignSystem({ theme: 'light' });

// Forzar oscuro
initDesignSystem({ theme: 'dark' });

// Cambiar en runtime
document.documentElement.setAttribute('data-theme', 'dark');
```

## 📱 Responsive

Breakpoints nativos en tokens:
```css
@media (min-width: 640px) { /* sm */ }
@media (min-width: 768px) { /* md */ }
@media (min-width: 1024px) { /* lg */ }
@media (min-width: 1280px) { /* xl */ }
```

Componentes responden automáticamente (ej: `Button` full-width en mobile, `Table` scroll horizontal).

## 🧪 Testing

```bash
# Tests unitarios (Vitest)
npm test

# Tests visuales (Storybook)
npm run storybook

# A11y testing (axe en Storybook)
# Click en pestaña "Accessibility" en Storybook
```

## 📚 Storybook

```bash
# Desarrollo
npm run storybook

# Build estático para deploy
npm run build-storybook
```

### Stories disponibles
- `Button` - Todas las variantes, tamaños, estados
- `Card` - Variantes, padding, header/footer/actions
- `Badge` - Variantes, tamaños, dot, removable, status
- `Toast` - Info/Success/Warning/Error, con acción, múltiples
- `Modal` - Básico, confirm, alert, formularios, tamaños
- `Table` - Básico, selección, click, render custom, acciones
- `Badge` - Variantes, tamaños, dot, removable, status
- `Card` - Variantes, padding, header/footer/actions

## 🔧 Personalización

### Extender tokens
```css
:root {
  --color-brand-500: #tu-color;
  --font-family-sans: 'Tu Fuente', sans-serif;
  --radius-lg: 12px;
}
```

### Extender componentes
```js
import { Button as BaseButton } from '@autogestion/design-system';

const MiBoton = (props) => BaseButton({
  ...props,
  variant: props.variant || 'custom',
  className: `mi-boton ${props.className || ''}`
});
```

## 📋 Convenciones

### Nomenclatura CSS (BEM modificado)
```css
.ds-componente { }
.ds-componente--variante { }
.ds-componente__elemento { }
.ds-componente__elemento--modificador { }
```

### Props de componentes
```js
// Siempre aceptan:
{
  variant: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success',
  size: 'xs' | 'sm' | 'md' | 'lg' | 'xl',
  disabled: boolean,
  loading: boolean,
  fullWidth: boolean,
  className: string,
  ...restProps // Se pasan al elemento nativo
}
```

## 🚀 Roadmap

- [ ] **v1.1**: DatePicker, TimePicker, Select múltiple
- [ ] **v1.2**: DataGrid virtualizado, TreeView
- [ ] **v1.3**: Charts (mini), Calendar
- [ ] **v2.0**: React/Vue/Svelte wrappers oficiales

## 📄 Licencia

MIT - Ver [LICENSE](../LICENSE)

---

**Mantenido por el equipo de Autogestión** 🔧