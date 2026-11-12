import { html } from '@storybook/html';

/**
 * Botones - Componente base para acciones
 */
export default {
  title: 'Components/Button',
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'outline', 'ghost', 'danger', 'success'],
      description: 'Variante visual del botón'
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Tamaño del botón'
    },
    disabled: { control: 'boolean', description: 'Deshabilita el botón' },
    loading: { control: 'boolean', description: 'Muestra estado de carga' },
    fullWidth: { control: 'boolean', description: 'Ocupa todo el ancho disponible' }
  },
  parameters: {
    docs: {
      description: {
        component: 'Botón base para acciones. Soporta múltiples variantes, tamaños y estados.'
      }
    }
  }
};

const createButton = (args) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = [
    'ds-btn',
    `ds-btn--${args.variant}`,
    `ds-btn--${args.size}`,
    args.fullWidth ? 'ds-btn--full' : '',
    args.disabled ? 'ds-btn--disabled' : '',
    args.loading ? 'ds-btn--disabled' : ''
  ].filter(Boolean).join(' ');
  btn.disabled = args.disabled || args.loading;
  btn.setAttribute('aria-disabled', args.disabled || args.loading);
  btn.setAttribute('aria-busy', args.loading);

  if (args.loading) {
    btn.innerHTML = '<span class="ds-btn__spinner"></span>';
  } else {
    if (args.leftIcon) {
      const leftIcon = document.createElement('span');
      leftIcon.className = 'ds-btn__icon ds-btn__icon--left';
      leftIcon.appendChild(args.leftIcon);
      btn.appendChild(leftIcon);
    }
    const text = document.createElement('span');
    text.className = 'ds-btn__text';
    text.textContent = args.children;
    btn.appendChild(text);
    if (args.rightIcon && !args.loading) {
      const rightIcon = document.createElement('span');
      rightIcon.className = 'ds-btn__icon ds-btn__icon--right';
      rightIcon.appendChild(args.rightIcon);
      btn.appendChild(rightIcon);
    }
  }
  return btn;
};

export const Primary = {
  render: (args) => createButton(args),
  args: {
    variant: 'primary',
    size: 'md',
    children: 'Botón Primario',
    disabled: false,
    loading: false,
    fullWidth: false
  }
};

export const Secondary = {
  render: (args) => createButton(args),
  args: {
    variant: 'secondary',
    size: 'md',
    children: 'Botón Secundario'
  }
};

export const Outline = {
  render: (args) => createButton(args),
  args: {
    variant: 'outline',
    size: 'md',
    children: 'Botón Outline'
  }
};

export const Ghost = {
  render: (args) => createButton(args),
  args: {
    variant: 'ghost',
    size: 'md',
    children: 'Botón Ghost'
  }
};

export const Danger = {
  render: (args) => createButton(args),
  args: {
    variant: 'danger',
    size: 'md',
    children: 'Botón Peligro'
  }
};

export const Success = {
  render: (args) => createButton(args),
  args: {
    variant: 'success',
    size: 'md',
    children: 'Botón Éxito'
  }
};

export const AllSizes = {
  render: () => {
    const container = document.createElement('div');
    container.style.display = 'flex';
    container.style.flexWrap = 'wrap';
    container.style.gap = '1rem';
    container.style.alignItems = 'center';

    ['xs', 'sm', 'md', 'lg', 'xl'].forEach(size => {
      const btn = createButton({ variant: 'primary', size, children: `Tamaño ${size.toUpperCase()}` });
      container.appendChild(btn);
    });
    return container;
  }
};

export const AllVariants = {
  render: () => {
    const container = document.createElement('div');
    container.style.display = 'flex';
    container.style.flexWrap = 'wrap';
    container.style.gap = '1rem';
    container.style.alignItems = 'center';

    ['primary', 'secondary', 'outline', 'ghost', 'danger', 'success'].forEach(variant => {
      const btn = createButton({ variant, size: 'md', children: variant.charAt(0).toUpperCase() + variant.slice(1) });
      container.appendChild(btn);
    });
    return container;
  }
};

export const LoadingState = {
  render: (args) => createButton({ ...args, loading: true }),
  args: {
    variant: 'primary',
    size: 'md',
    children: 'Cargando...',
    loading: true
  }
};

export const DisabledState = {
  render: () => {
    const container = document.createElement('div');
    container.style.display = 'flex';
    container.style.gap = '1rem';
    container.style.alignItems = 'center';

    ['primary', 'secondary', 'outline', 'danger'].forEach(variant => {
      const btn = createButton({ variant, size: 'md', children: variant, disabled: true });
      container.appendChild(btn);
    });
    return container;
  }
};

export const WithIcons = {
  render: () => {
    const container = document.createElement('div');
    container.style.display = 'flex';
    container.style.flexWrap = 'wrap';
    container.style.gap = '1rem';
    container.style.alignItems = 'center';

    const leftIcon = document.createElement('span');
    leftIcon.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>';

    const rightIcon = document.createElement('span');
    rightIcon.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>';

    const btn1 = createButton({ variant: 'primary', size: 'md', children: 'Con icono izquierdo', leftIcon });
    const btn2 = createButton({ variant: 'primary', size: 'md', children: 'Con icono derecho', rightIcon });
    const btn3 = createButton({ variant: 'primary', size: 'md', children: 'Ambos', leftIcon, rightIcon });

    container.appendChild(btn1);
    container.appendChild(btn2);
    container.appendChild(btn3);
    return container;
  }
};

export const FullWidth = {
  render: (args) => createButton({ ...args, fullWidth: true }),
  args: {
    variant: 'primary',
    size: 'md',
    children: 'Botón Ancho Completo',
    fullWidth: true
  },
  decorators: [
    (Story) => {
      const wrapper = document.createElement('div');
      wrapper.style.maxWidth = '400px';
      wrapper.appendChild(Story());
      return wrapper;
    }
  ]
};