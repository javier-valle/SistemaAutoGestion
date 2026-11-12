import { html } from '@storybook/html';

/**
 * Badges - Etiquetas informativas pequeñas
 */
export default {
  title: 'Components/Badge',
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['neutral', 'primary', 'success', 'warning', 'error', 'info'],
      description: 'Variante de color semántica'
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
      description: 'Tamaño del badge'
    },
    dot: { control: 'boolean', description: 'Muestra punto indicador' },
    removable: { control: 'boolean', description: 'Permite eliminar el badge' }
  }
};

const createBadge = (args) => {
  const badge = document.createElement('span');
  badge.className = [
    'ds-badge',
    `ds-badge--${args.variant}`,
    `ds-badge--${args.size}`
  ].join(' ');

  if (args.dot) {
    const dot = document.createElement('span');
    dot.className = 'ds-badge__dot';
    badge.appendChild(dot);
  }

  const text = document.createElement('span');
  text.className = 'ds-badge__text';
  text.textContent = args.children;
  badge.appendChild(text);

  if (args.removable) {
    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'ds-badge__remove';
    removeBtn.setAttribute('aria-label', 'Eliminar');
    removeBtn.textContent = '×';
    removeBtn.onclick = (e) => {
      e.stopPropagation();
      if (args.onRemove) args.onRemove();
      badge.remove();
    };
    badge.appendChild(removeBtn);
  }

  return badge;
};

export const AllVariants = {
  render: () => {
    const container = document.createElement('div');
    container.style.display = 'flex';
    container.style.flexWrap = 'wrap';
    container.style.gap = '0.5rem';
    container.style.alignItems = 'center';

    ['neutral', 'primary', 'success', 'warning', 'error', 'info'].forEach(variant => {
      const badge = document.createElement('span');
      badge.className = `ds-badge ds-badge--${variant} ds-badge--md`;
      badge.textContent = variant.charAt(0).toUpperCase() + variant.slice(1);
      container.appendChild(badge);
    });

    return container;
  }
};

export const AllSizes = {
  render: () => {
    const container = document.createElement('div');
    container.style.display = 'flex';
    container.style.flexWrap = 'wrap';
    container.style.gap = '0.5rem';
    container.style.alignItems = 'center';

    ['sm', 'md', 'lg'].forEach(size => {
      const badge = document.createElement('span');
      badge.className = `ds-badge ds-badge--primary ds-badge--${size}`;
      badge.textContent = size.toUpperCase();
      container.appendChild(badge);
    });

    return container;
  }
};

export const WithDot = {
  render: () => {
    const container = document.createElement('div');
    container.style.display = 'flex';
    container.style.flexWrap = 'wrap';
    container.style.gap = '0.5rem';
    container.style.alignItems = 'center';

    ['success', 'warning', 'error', 'info'].forEach(variant => {
      const badge = document.createElement('span');
      badge.className = `ds-badge ds-badge--${variant} ds-badge--md`;
      badge.style.display = 'inline-flex';
      badge.style.alignItems = 'center';

      const dot = document.createElement('span');
      dot.className = 'ds-badge__dot';
      badge.appendChild(dot);

      const text = document.createElement('span');
      text.className = 'ds-badge__text';
      text.textContent = variant.charAt(0).toUpperCase() + variant.slice(1);
      badge.appendChild(text);

      container.appendChild(badge);
    });

    return container;
  }
};

export const Removable = {
  render: () => {
    const container = document.createElement('div');
    container.style.display = 'flex';
    container.style.flexWrap = 'wrap';
    container.style.gap = '0.5rem';
    container.style.alignItems = 'center';

    ['Etiqueta 1', 'Etiqueta 2', 'Etiqueta 3', 'Etiqueta 4'].forEach((label, i) => {
      const badge = document.createElement('span');
      badge.className = `ds-badge ds-badge--${['primary', 'success', 'warning', 'error'][i]} ds-badge--md`;
      badge.style.display = 'inline-flex';
      badge.style.alignItems = 'center';

      const text = document.createElement('span');
      text.className = 'ds-badge__text';
      text.textContent = label;
      badge.appendChild(text);

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'ds-badge__remove';
      removeBtn.setAttribute('aria-label', 'Eliminar');
      removeBtn.textContent = '×';
      removeBtn.onclick = () => badge.remove();
      badge.appendChild(removeBtn);

      container.appendChild(badge);
    });

    return container;
  }
};

export const StatusExample = {
  render: () => {
    const container = document.createElement('div');
    container.style.display = 'flex';
    container.style.flexDirection = 'column';
    container.style.gap = '1rem';
    container.style.maxWidth = '300px';

    const statuses = [
      { variant: 'success', label: 'Completado', description: 'La orden de trabajo se finalizó correctamente' },
      { variant: 'warning', label: 'En Proceso', description: 'La orden está siendo trabajada por el mecánico' },
      { variant: 'error', label: 'Cancelado', description: 'La orden fue cancelada por el cliente' },
      { variant: 'info', label: 'Pendiente', description: 'La orden está en espera de aprobación' },
      { variant: 'neutral', label: 'Pendiente', description: 'La cotización espera respuesta del cliente' }
    ];

    statuses.forEach(({ variant, label, description }) => {
      const wrapper = document.createElement('div');
      wrapper.style.display = 'flex';
      wrapper.style.alignItems = 'center';
      wrapper.style.gap = '0.75rem';
      wrapper.style.padding = '0.75rem';
      wrapper.style.background = 'var(--surface-1)';
      wrapper.style.border = '1px solid var(--border-light)';
      wrapper.style.borderRadius = 'var(--radius-lg)';

      const badge = document.createElement('span');
      badge.className = `ds-badge ds-badge--${variant} ds-badge--md`;
      badge.textContent = label;

      const desc = document.createElement('span');
      desc.style.fontSize = 'var(--font-size-sm)';
      desc.style.color = 'var(--text-secondary)';
      desc.textContent = description;

      wrapper.appendChild(badge);
      wrapper.appendChild(desc);
      container.appendChild(wrapper);
    });

    return container;
  }
};