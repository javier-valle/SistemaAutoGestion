import { html } from '@storybook/html';

/**
 * Cards - Contenedores versátiles para contenido
 */
export default {
  title: 'Components/Card',
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'outlined', 'elevated', 'filled'],
      description: 'Variante visual de la tarjeta'
    },
    padding: {
      control: 'select',
      options: ['none', 'sm', 'md', 'lg'],
      description: 'Espaciado interno'
    }
  },
  parameters: {
    docs: {
      description: {
        component: 'Contenedor versátil para agrupar contenido relacionado. Soporta header, body, footer y acciones.'
      }
    }
  }
};

const createCard = (args) => {
  const card = document.createElement('article');
  card.className = [
    'ds-card',
    `ds-card--${args.variant}`,
    `ds-card--padding-${args.padding}`
  ].join(' ');

  if (args.header) {
    const header = document.createElement('header');
    header.className = 'ds-card__header';
    if (typeof args.header === 'string') {
      header.innerHTML = `<h3 class="ds-card__title">${args.header}</h3>`;
    } else if (args.header instanceof Node) {
      header.appendChild(args.header);
    }
    if (args.action) {
      const actionEl = document.createElement('div');
      actionEl.className = 'ds-card__action';
      if (typeof args.action === 'string') actionEl.textContent = args.action;
      else if (args.action instanceof Node) actionEl.appendChild(args.action);
      header.appendChild(actionEl);
    }
    card.appendChild(header);
  }

  const body = document.createElement('div');
  body.className = 'ds-card__body';
  if (typeof args.children === 'string') body.textContent = args.children;
  else if (args.children instanceof Node) body.appendChild(args.children);
  else if (Array.isArray(args.children)) args.children.forEach(c => body.appendChild(typeof c === 'string' ? document.createTextNode(c) : c));
  card.appendChild(body);

  if (args.footer) {
    const footer = document.createElement('footer');
    footer.className = 'ds-card__footer';
    if (typeof args.footer === 'string') footer.textContent = args.footer;
    else if (args.footer instanceof Node) footer.appendChild(args.footer);
    card.appendChild(footer);
  }

  return card;
};

export const Default = {
  render: (args) => createCard(args),
  args: {
    variant: 'default',
    padding: 'md',
    header: 'Título de la Tarjeta',
    children: 'Contenido de la tarjeta. Puede contener cualquier tipo de contenido: texto, formularios, tablas, etc.',
    footer: 'Pie de página opcional'
  }
};

export const Outlined = {
  render: (args) => createCard(args),
  args: {
    variant: 'outlined',
    padding: 'md',
    header: 'Tarjeta Outline',
    children: 'Variante con borde visible, sin sombra.'
  }
};

export const Elevated = {
  render: (args) => createCard(args),
  args: {
    variant: 'elevated',
    padding: 'md',
    header: 'Tarjeta Elevada',
    children: 'Variante con sombra pronunciada para destacar.'
  }
};

export const Filled = {
  render: (args) => createCard(args),
  args: {
    variant: 'filled',
    padding: 'md',
    header: 'Tarjeta Rellena',
    children: 'Variante con fondo de color diferente.'
  }
};

export const WithAction = {
  render: () => {
    const card = document.createElement('article');
    card.className = 'ds-card ds-card--default ds-card--padding-md';

    const header = document.createElement('header');
    header.className = 'ds-card__header';
    header.innerHTML = '<h3 class="ds-card__title">Tarjeta con Acción</h3>';
    const actionBtn = document.createElement('button');
    actionBtn.className = 'ds-btn ds-btn--ghost ds-btn--sm';
    actionBtn.textContent = 'Ver todo';
    header.appendChild(actionBtn);
    card.appendChild(header);

    const body = document.createElement('div');
    body.className = 'ds-card__body';
    body.textContent = 'Esta tarjeta tiene un botón de acción en el header.';
    card.appendChild(body);

    return card;
  }
};

export const AllVariants = {
  render: () => {
    const container = document.createElement('div');
    container.style.display = 'grid';
    container.style.gridTemplateColumns = 'repeat(auto-fit, minmax(300px, 1fr))';
    container.style.gap = '1.5rem';

    const variants = [
      { variant: 'default', title: 'Default' },
      { variant: 'outlined', title: 'Outlined' },
      { variant: 'elevated', title: 'Elevated' },
      { variant: 'filled', title: 'Filled' }
    ];

    variants.forEach(({ variant, title }) => {
      const card = document.createElement('article');
      card.className = `ds-card ds-card--${variant} ds-card--padding-md`;
      card.style.height = '200px';

      const header = document.createElement('header');
      header.className = 'ds-card__header';
      header.innerHTML = `<h3 class="ds-card__title">${title}</h3>`;
      card.appendChild(header);

      const body = document.createElement('div');
      body.className = 'ds-card__body';
      body.textContent = `Variante ${title} con padding medio.`;
      card.appendChild(body);

      container.appendChild(card);
    });

    return container;
  }
};

export const WithFooter = {
  render: () => {
    const card = document.createElement('article');
    card.className = 'ds-card ds-card--default ds-card--padding-md';

    const header = document.createElement('header');
    header.className = 'ds-card__header';
    header.innerHTML = '<h3 class="ds-card__title">Confirmar Acción</h3>';
    card.appendChild(header);

    const body = document.createElement('div');
    body.className = 'ds-card__body';
    body.textContent = '¿Estás seguro de que quieres realizar esta acción?';
    card.appendChild(body);

    const footer = document.createElement('footer');
    footer.className = 'ds-card__footer';
    const cancelBtn = document.createElement('button');
    cancelBtn.className = 'ds-btn ds-btn--ghost ds-btn--sm';
    cancelBtn.textContent = 'Cancelar';
    const confirmBtn = document.createElement('button');
    confirmBtn.className = 'ds-btn ds-btn--primary ds-btn--sm';
    confirmBtn.textContent = 'Confirmar';
    footer.appendChild(cancelBtn);
    footer.appendChild(confirmBtn);
    card.appendChild(footer);

    return card;
  }
};

export const NoPadding = {
  render: () => {
    const card = document.createElement('article');
    card.className = 'ds-card ds-card--default ds-card--no-padding';
    card.style.minHeight = '200px';

    // Simular una tabla dentro
    const table = document.createElement('table');
    table.className = 'ds-table';
    table.style.width = '100%';
    table.innerHTML = `
      <thead>
        <tr>
          <th class="ds-table__th">Producto</th>
          <th class="ds-table__th">Precio</th>
          <th class="ds-table__th">Stock</th>
        </tr>
      </thead>
      <tbody>
        <tr class="ds-table__tr">
          <td class="ds-table__td">Aceite 5W-30</td>
          <td class="ds-table__td">S/ 65.00</td>
          <td class="ds-table__td">50</td>
        </tr>
        <tr class="ds-table__tr">
          <td class="ds-table__td">Filtro de aceite</td>
          <td class="ds-table__td">S/ 25.00</td>
          <td class="ds-table__td">40</td>
        </tr>
        <tr class="ds-table__tr">
          <td class="ds-table__td">Pastillas freno</td>
          <td class="ds-table__td">S/ 120.00</td>
          <td class="ds-table__td">20</td>
        </tr>
      </tbody>
    `;
    card.appendChild(table);

    return card;
  }
};