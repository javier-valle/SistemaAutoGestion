import { html } from '@storybook/html';

/**
 * Modal - Diálogos modales para acciones críticas
 */
export default {
  title: 'Components/Modal',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Diálogos modales para confirmaciones, formularios, alertas y contenido que requiere atención exclusiva.'
      }
    }
  }
};

let activeModal = null;

function createModal(options = {}) {
  const { title, children, size = 'md', closeOnOverlay = true, closeOnEscape = true, footer, onClose, onOpen } = options;

  const sizeClasses = {
    sm: 'ds-modal--sm',
    md: 'ds-modal--md',
    lg: 'ds-modal--lg',
    xl: 'ds-modal--xl',
    full: 'ds-modal--full'
  };

  const overlay = document.createElement('div');
  overlay.className = 'ds-modal-overlay';
  overlay.setAttribute('aria-hidden', 'true');

  const modal = document.createElement('div');
  modal.className = ['ds-modal', sizeClasses[size] || sizeClasses.md].join(' ');
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-labelledby', 'modal-title');

  const header = document.createElement('header');
  header.className = 'ds-modal__header';
  header.innerHTML = `<h2 id="modal-title" class="ds-modal__title">${title}</h2>`;
  header.innerHTML += '<button type="button" class="ds-modal__close" aria-label="Cerrar">×</button>';
  const closeBtn = header.querySelector('.ds-modal__close');
  closeBtn.onclick = close;
  modal.appendChild(header);

  const body = document.createElement('div');
  body.className = 'ds-modal__body';
  if (typeof children === 'string') body.textContent = children;
  else if (children instanceof Node) body.appendChild(children);
  else if (Array.isArray(children)) children.forEach(c => body.appendChild(typeof c === 'string' ? document.createTextNode(c) : c));
  modal.appendChild(body);

  if (footer) {
    const footerEl = document.createElement('footer');
    footerEl.className = 'ds-modal__footer';
    if (Array.isArray(footer)) footer.forEach(f => footerEl.appendChild(typeof f === 'string' ? document.createTextNode(f) : f));
    else if (typeof footer === 'string') footerEl.textContent = footer;
    else if (footer instanceof Node) footerEl.appendChild(footer);
    modal.appendChild(footerEl);
  }

  overlay.appendChild(modal);
  document.body.appendChild(overlay);

  function open() {
    document.body.style.overflow = 'hidden';
    overlay.classList.add('ds-modal-overlay--visible');
    modal.classList.add('ds-modal--visible');
    activeModal = { overlay, modal, close };
    if (onOpen) onOpen();
    const focusable = modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    if (focusable.length) focusable[0].focus();
  }

  function close() {
    overlay.classList.remove('ds-modal-overlay--visible');
    modal.classList.remove('ds-modal--visible');
    document.body.style.overflow = '';
    setTimeout(() => {
      overlay.remove();
      activeModal = null;
    }, 250);
    if (onClose) onClose();
  }

  if (closeOnOverlay) {
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  }
  if (closeOnEscape) {
    const handleEscape = (e) => { if (e.key === 'Escape' && activeModal === activeModal) close(); };
    document.addEventListener('keydown', handleEscape);
    modal.addEventListener('remove', () => document.removeEventListener('keydown', handleEscape), { once: true });
  }

  open();
  return { close, modal, overlay };
}

function confirmDialog(options = {}) {
  const { title, message, variant = 'warning', confirmText = 'Confirmar', cancelText = 'Cancelar', onConfirm, onCancel } = options;
  return createModal({
    title,
    children: `<p class="ds-modal__confirm-message">${message}</p>`,
    size: 'sm',
    footer: [
      { variant: 'ghost', children: cancelText, onClick: () => { activeModal?.close(); if (onCancel) onCancel(); } },
      { variant: variant === 'danger' ? 'danger' : 'primary', children: confirmText, onClick: () => { activeModal?.close(); if (onConfirm) onConfirm(); } }
    ]
  });
}

function alertDialog(options = {}) {
  const { title, message, variant = 'info', confirmText = 'Entendido', onConfirm } = options;
  return createModal({
    title,
    children: `<p class="ds-modal__confirm-message">${message}</p>`,
    size: 'sm',
    footer: [
      { variant: 'primary', children: confirmText, onClick: () => { activeModal?.close(); if (onConfirm) onConfirm(); } }
    ]
  });
}

function createButtonFromConfig(config) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = `ds-btn ds-btn--${config.variant || 'primary'} ds-btn--${config.size || 'md'}`;
  btn.textContent = config.children;
  if (config.onClick) btn.onclick = config.onClick;
  return btn;
}

export default {
  title: 'Components/Modal',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Diálogos modales para confirmaciones, formularios, alertas y contenido que requiere atención exclusiva.'
      }
    }
  }
};

export const Basic = {
  render: () => {
    const btn = document.createElement('button');
    btn.className = 'ds-btn ds-btn--primary';
    btn.textContent = 'Abrir Modal Básico';
    btn.onclick = () => createModal({
      title: 'Modal Básico',
      children: 'Este es un modal simple con contenido de texto. Puede contener cualquier HTML.',
      size: 'md',
      footer: [
        { variant: 'ghost', children: 'Cancelar', onClick: () => activeModal?.close() },
        { variant: 'primary', children: 'Aceptar', onClick: () => activeModal?.close() }
      ]
    });
    return btn;
  }
};

export const ConfirmDialog = {
  render: () => {
    const btn = document.createElement('button');
    btn.className = 'ds-btn ds-btn--warning';
    btn.textContent = 'Confirmar Acción';
    btn.onclick = () => confirmDialog({
      title: 'Confirmar Eliminación',
      message: '¿Estás seguro de que quieres eliminar este registro? Esta acción no se puede deshacer.',
      variant: 'danger',
      confirmText: 'Eliminar',
      cancelText: 'Cancelar',
      onConfirm: () => console.log('Confirmado'),
      onCancel: () => console.log('Cancelado')
    });
    return btn;
  }
};

export const AlertDialog = {
  render: () => {
    const btn = document.createElement('button');
    btn.className = 'ds-btn ds-btn--info';
    btn.textContent = 'Alerta Simple';
    btn.onclick = () => alertDialog({
      title: 'Información Importante',
      message: 'Esta es una alerta informativa. El usuario debe reconocerla antes de continuar.',
      variant: 'info',
      confirmText: 'Entendido'
    });
    return btn;
  }
};

export const Sizes = {
  render: () => {
    const container = document.createElement('div');
    container.style.display = 'flex';
    container.style.flexWrap = 'wrap';
    container.style.gap = '1rem';
    container.style.alignItems = 'center';

    ['sm', 'md', 'lg', 'xl', 'full'].forEach(size => {
      const btn = document.createElement('button');
      btn.className = 'ds-btn ds-btn--secondary';
      btn.textContent = `Tamaño ${size.toUpperCase()}`;
      btn.onclick = () => createModal({
        title: `Modal ${size.toUpperCase()}`,
        children: `Este es un modal de tamaño ${size}.`,
        size
      });
      container.appendChild(btn);
    });

    return container;
  }
};

export const WithForm = {
  render: () => {
    const btn = document.createElement('button');
    btn.className = 'ds-btn ds-btn--primary';
    btn.textContent = 'Modal con Formulario';
    btn.onclick = () => createModal({
      title: 'Crear Nuevo Cliente',
      size: 'lg',
      children: `
        <form style="display: flex; flex-direction: column; gap: 1rem;">
          <div class="ds-input-wrapper ds-input-wrapper--full">
            <label class="ds-input__label">Nombre completo <span class="ds-input__required" aria-hidden="true">*</span></label>
            <input type="text" class="ds-input" placeholder="Juan Pérez" required>
          </div>
          <div class="ds-input-wrapper ds-input-wrapper--full">
            <label class="ds-input__label">Email <span class="ds-input__required" aria-hidden="true">*</span></label>
            <input type="email" class="ds-input" placeholder="juan@ejemplo.com" required>
          </div>
          <div class="ds-input-wrapper ds-input-wrapper--full">
            <label class="ds-input__label">Teléfono</label>
            <input type="tel" class="ds-input" placeholder="999 999 999">
          </div>
          <div class="ds-input-wrapper ds-input-wrapper--full">
            <label class="ds-input__label">Dirección</label>
            <textarea class="ds-textarea" rows="3" placeholder="Av. Principal 123"></textarea>
          </div>
        </form>
      `,
      footer: [
        { variant: 'ghost', children: 'Cancelar', onClick: () => activeModal?.close() },
        { variant: 'primary', children: 'Crear Cliente', onClick: () => { console.log('Crear cliente'); activeModal?.close(); } }
      ],
      size: 'lg'
    });
    return btn;
  }
};

export const ConfirmDelete = {
  render: () => {
    const btn = document.createElement('button');
    btn.className = 'ds-btn ds-btn--danger';
    btn.textContent = 'Confirmar Eliminación (Peligro)';
    btn.onclick = () => confirmDialog({
      title: 'Eliminar Registro',
      message: '¿Estás seguro de que quieres eliminar este registro? Esta acción es irreversible y se perderán todos los datos asociados.',
      variant: 'danger',
      confirmText: 'Eliminar definitivamente',
      cancelText: 'Cancelar',
      onConfirm: () => console.log('Eliminado'),
      onCancel: () => console.log('Cancelado')
    });
    return btn;
  }
};

export const WithComplexContent = {
  render: () => {
    const btn = document.createElement('button');
    btn.className = 'ds-btn ds-btn--primary';
    btn.textContent = 'Modal con Contenido Complejo';
    btn.onclick = () => createModal({
      title: 'Detalles de Orden de Trabajo',
      size: 'lg',
      children: `
        <div style="display: grid; gap: 1.5rem;">
          <div>
            <h4 style="margin: 0 0 0.5rem; font-size: var(--font-size-base);">Información del Vehículo</h4>
            <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.75rem;">
              <div><strong>Placa:</strong> ABC-123</div>
              <div><strong>Marca:</strong> Toyota</div>
              <div><strong>Modelo:</strong> Corolla</div>
              <div><strong>Año:</strong> 2020</div>
            </div>
          </div>
          <div>
            <h4 style="margin: 0 0 0.5rem; font-size: var(--font-size-base);">Servicios Realizados</h4>
            <ul style="margin: 0; padding-left: 1.5rem; display: grid; gap: 0.5rem;">
              <li>Cambio de aceite y filtro</li>
              <li>Revisión de frenos</li>
              <li>Alineación y balanceo</li>
            </ul>
          </div>
          <div>
            <h4 style="margin: 0 0 0.5rem; font-size: var(--font-size-base);">Total</h4>
            <div style="font-size: 1.5rem; font-weight: 700; color: var(--text-brand);">S/ 450.00</div>
          </div>
        </div>
      `,
      footer: [
        { variant: 'ghost', children: 'Cerrar', onClick: () => activeModal?.close() },
        { variant: 'primary', children: 'Generar Comprobante', onClick: () => activeModal?.close() }
      ]
    });
    return btn;
  }
};