import { html } from '@storybook/html';

/**
 * Toast - Notificaciones no intrusivas
 */
export default {
  title: 'Components/Toast',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Notificaciones no intrusivas que aparecen temporalmente. Se usan para feedback de acciones, alertas, confirmaciones, etc.'
      }
    }
  }
};

const toastContainer = document.getElementById('ds-toast-container') || (() => {
  const c = document.createElement('div');
  c.id = 'ds-toast-container';
  c.className = 'ds-toast-container';
  c.setAttribute('role', 'region');
  c.setAttribute('aria-live', 'polite');
  c.setAttribute('aria-label', 'Notificaciones');
  document.body.appendChild(c);
  return c;
})();

function createToast(variant, options = {}) {
  const { title, message, duration = 5000, action, dismissible = true } = options;
  const variantClasses = {
    info: 'ds-toast--info',
    success: 'ds-toast--success',
    warning: 'ds-toast--warning',
    error: 'ds-toast--error'
  };

  const toast = document.createElement('div');
  toast.className = ['ds-toast', variantClasses[variant] || variantClasses.info].join(' ');
  toast.setAttribute('role', 'alert');
  toast.setAttribute('aria-live', 'assertive');

  if (options.icon) {
    const iconEl = document.createElement('span');
    iconEl.className = 'ds-toast__icon';
    if (typeof options.icon === 'string') iconEl.textContent = options.icon;
    else iconEl.appendChild(options.icon);
    toast.appendChild(iconEl);
  }

  const content = document.createElement('div');
  content.className = 'ds-toast__content';
  if (title) content.innerHTML += `<h4 class="ds-toast__title">${title}</h4>`;
  if (message) content.innerHTML += `<p class="ds-toast__message">${message}</p>`;
  toast.appendChild(content);

  if (action) {
    const actionBtn = document.createElement('button');
    actionBtn.className = 'ds-toast__action';
    actionBtn.textContent = action.label;
    actionBtn.onclick = () => { action.onClick(); removeToast(toast); };
    toast.appendChild(actionBtn);
  }

  if (options.dismissible !== false) {
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'ds-toast__close';
    closeBtn.setAttribute('aria-label', 'Cerrar');
    closeBtn.textContent = '×';
    closeBtn.onclick = () => removeToast(toast);
    toast.appendChild(closeBtn);
  }

  toastContainer.appendChild(toast);

  // Animación de entrada
  requestAnimationFrame(() => toast.classList.add('ds-toast--visible'));

  // Auto-dismiss
  if (duration > 0) {
    setTimeout(() => removeToast(toast), duration);
  }

  return toast;
}

function removeToast(toast) {
  toast.classList.remove('ds-toast--visible');
  toast.addEventListener('transitionend', () => toast.remove(), { once: true });
}

export const Info = {
  render: () => {
    const btn = document.createElement('button');
    btn.className = 'ds-btn ds-btn--primary';
    btn.textContent = 'Mostrar Toast Info';
    btn.onclick = () => createToast('info', {
      title: 'Información',
      message: 'Esta es una notificación informativa estándar.'
    });
    return btn;
  }
};

export const Success = {
  render: () => {
    const btn = document.createElement('button');
    btn.className = 'ds-btn ds-btn--success';
    btn.textContent = 'Mostrar Toast Éxito';
    btn.onclick = () => createToast('success', {
      title: '¡Éxito!',
      message: 'La operación se completó correctamente.'
    });
    return btn;
  }
};

export const Warning = {
  render: () => {
    const btn = document.createElement('button');
    btn.className = 'ds-btn ds-btn--warning';
    btn.textContent = 'Mostrar Toast Advertencia';
    btn.onclick = () => createToast('warning', {
      title: 'Advertencia',
      message: 'Esta acción puede tener consecuencias irreversibles.'
    });
    return btn;
  }
};

export const Error = {
  render: () => {
    const btn = document.createElement('button');
    btn.className = 'ds-btn ds-btn--danger';
    btn.textContent = 'Mostrar Toast Error';
    btn.onclick = () => createToast('error', {
      title: 'Error',
      message: 'Ocurrió un error al procesar la solicitud. Intente nuevamente.'
    });
    return btn;
  }
};

export const WithAction = {
  render: () => {
    const btn = document.createElement('button');
    btn.className = 'ds-btn ds-btn--primary';
    btn.textContent = 'Toast con Acción';
    btn.onclick = () => createToast('info', {
      title: 'Cambios sin guardar',
      message: 'Tienes cambios pendientes. ¿Quieres guardarlos?',
      action: {
        label: 'Guardar',
        onClick: () => console.log('Guardando...')
      }
    });
    return btn;
  }
};

export const AllVariants = {
  render: () => {
    const container = document.createElement('div');
    container.style.display = 'flex';
    container.style.flexWrap = 'wrap';
    container.style.gap = '0.75rem';
    container.style.alignItems = 'center';

    const variants = [
      { variant: 'info', label: 'Info', color: 'primary' },
      { variant: 'success', label: 'Éxito', color: 'success' },
      { variant: 'warning', label: 'Advertencia', color: 'warning' },
      { variant: 'error', label: 'Error', color: 'danger' }
    ];

    variants.forEach(({ variant, label, color }) => {
      const btn = document.createElement('button');
      btn.className = `ds-btn ds-btn--${color}`;
      btn.textContent = label;
      btn.onclick = () => createToast(variant, {
        title: label,
        message: `Este es un toast de tipo ${label.toLowerCase()}.`
      });
      container.appendChild(btn);
    });

    return container;
  }
};

export const MultipleToasts = {
  render: () => {
    const btn = document.createElement('button');
    btn.className = 'ds-btn ds-btn--primary';
    btn.textContent = 'Mostrar Múltiples Toasts';
    btn.onclick = () => {
      createToast('info', { title: 'Toast 1', message: 'Primer toast' });
      setTimeout(() => createToast('success', { title: 'Toast 2', message: 'Segundo toast' }), 200);
      setTimeout(() => createToast('warning', { title: 'Toast 3', message: 'Tercer toast' }), 400);
      setTimeout(() => createToast('error', { title: 'Toast 4', message: 'Cuarto toast' }), 600);
    };
    return btn;
  }
};

export const LongMessage = {
  render: () => {
    const btn = document.createElement('button');
    btn.className = 'ds-btn ds-btn--primary';
    btn.textContent = 'Toast con Mensaje Largo';
    btn.onclick = () => createToast('info', {
      title: 'Título del Toast',
      message: 'Este es un mensaje muy largo que debería poder manejar múltiples líneas de texto sin problemas. El toast se adapta automáticamente al contenido y tiene un ancho máximo para mantener la legibilidad.',
      duration: 8000
    });
    return btn;
  }
};