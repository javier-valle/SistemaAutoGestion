/**
 * Design System - Entry Point
 * Importa tokens y componentes
 */

// Los tokens CSS se cargan con <link> en cada página (importar un .css
// como módulo lo descarga con MIME text/css y el navegador lo rechaza).

// Importar componentes
import './components.js';

// Exportar DS namespace
export { DS } from './components.js';

// Re-exportar componentes individuales para conveniencia
export const {
  Button,
  Input,
  Textarea,
  Select,
  Checkbox,
  Radio,
  RadioGroup,
  Card,
  Badge,
  Avatar,
  Toast,
  Modal,
  Table,
  Tabs,
  Accordion,
  Tooltip,
  Dropdown,
  Spinner,
  Progress,
  Skeleton
} = window.DS || {};

// Utilidades
export const { createElement, escapeHtml } = window.DS || {};

// Configuración por defecto
export const config = {
  theme: 'auto', // 'light', 'dark', 'auto'
  locale: 'es-PE',
  // Configuración de componentes
  components: {
    Button: { defaultVariant: 'primary', defaultSize: 'md' },
    Input: { defaultSize: 'md' },
    Card: { defaultVariant: 'default', defaultPadding: 'md' },
    Modal: { defaultSize: 'md' },
    Table: { defaultPageSize: 10 },
    Toast: { defaultDuration: 5000 }
  }
};

// Helper para inicializar el Design System
export function initDesignSystem(options = {}) {
  // Configurar tema
  if (options.theme) {
    document.documentElement.setAttribute('data-theme', options.theme);
  } else if (options.theme === undefined) {
    // Auto-detectar
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
  }

  // Observar cambios de preferencia del sistema
  if (options.theme === 'auto' || options.theme === undefined) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      if (!document.documentElement.hasAttribute('data-theme') || document.documentElement.getAttribute('data-theme') === 'auto') {
        document.documentElement.setAttribute('data-theme', e.matches ? 'dark' : 'light');
      }
    });
  }

  // Configurar locale
  if (options.locale) {
    config.locale = options.locale;
  }

  // Registrar service worker para PWA (si está habilitado)
  if (options.pwa && 'serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(console.error);
  }

  console.log('Design System inicializado', { theme: document.documentElement.getAttribute('data-theme'), locale: config.locale });
  return config;
}

// Auto-inicializar si no se importa como módulo
if (typeof window !== 'undefined' && !window.DS_INITIALIZED) {
  window.DS_INITIALIZED = true;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => initDesignSystem({ theme: 'auto' }));
  } else {
    initDesignSystem({ theme: 'auto' });
  }
}

export default { initDesignSystem, config };