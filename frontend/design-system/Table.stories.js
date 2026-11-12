import { html } from '@storybook/html';

/**
 * Table - Tabla de datos con ordenación, selección y acciones
 */
export default {
  title: 'Components/Table',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Tabla de datos completa con ordenación, selección múltiple, acciones por fila y estados de carga.'
      }
    }
  }
};

const mockData = [
  { id: 1, placa: 'ABC-123', cliente: 'Juan Pérez', marca: 'Toyota', modelo: 'Corolla', anio: 2020, estado: 'ENTREGADA', total: 450.00 },
  { id: 2, placa: 'DEF-456', cliente: 'María López', marca: 'Hyundai', modelo: 'Accent', anio: 2019, estado: 'EN_TRABAJO', total: 320.50 },
  { id: 3, placa: 'GHI-789', cliente: 'Carlos García', marca: 'Nissan', modelo: 'Sentra', anio: 2021, estado: 'ENTREGADA', total: 780.00 },
  { id: 4, placa: 'JKL-012', cliente: 'Ana Martínez', marca: 'Chevrolet', modelo: 'Aveo', anio: 2018, estado: 'PENDIENTE', total: 150.00 },
  { id: 5, placa: 'MNO-345', cliente: 'Pedro Rodríguez', marca: 'Kia', modelo: 'Rio', anio: 2022, estado: 'ENTREGADA', total: 1200.00 },
  { id: 6, placa: 'PQR-678', cliente: 'Laura Sánchez', marca: 'Ford', modelo: 'Focus', anio: 2020, estado: 'CANCELADA', total: 0 },
  { id: 7, placa: 'STU-901', cliente: 'Roberto Díaz', marca: 'Volkswagen', modelo: 'Gol', anio: 2019, estado: 'EN_TRABAJO', total: 450.00 },
  { id: 8, placa: 'VWX-234', cliente: 'Carmen Ruiz', marca: 'Mazda', modelo: '3', anio: 2021, estado: 'ENTREGADA', total: 890.00 }
];

const estadoBadges = {
  ENTREGADA: 'success',
  EN_TRABAJO: 'info',
  PENDIENTE: 'warning',
  CANCELADA: 'error'
};

function createTable(options = {}) {
  const { columns = [], data = [], keyField = 'id', selectable = false, sortable = true, onRowClick, onSelectionChange, emptyMessage = 'No hay datos', loading = false } = options;

  const wrapper = document.createElement('div');
  wrapper.className = 'ds-table-wrapper';

  if (loading) {
    wrapper.innerHTML = '<div class="ds-table__loading"><span class="ds-spinner"></span></div>';
    return wrapper;
  }

  const table = document.createElement('table');
  table.className = 'ds-table';

  // Header
  const thead = document.createElement('thead');
  const headerRow = document.createElement('tr');

  if (selectable) {
    const th = document.createElement('th');
    th.className = 'ds-table__th ds-table__th--select';
    const selectAll = document.createElement('input');
    selectAll.type = 'checkbox';
    selectAll.className = 'ds-checkbox';
    selectAll.onchange = (e) => {
      const checkboxes = wrapper.querySelectorAll('tbody .ds-checkbox');
      checkboxes.forEach(cb => cb.checked = e.target.checked);
      if (onSelectionChange) onSelectionChange(Array.from(checkboxes).filter(c => c.checked).map(c => c.closest('tr').dataset.key));
    };
    th.appendChild(selectAll);
    headerRow.appendChild(th);
  }

  columns.forEach(col => {
    const th = document.createElement('th');
    th.className = 'ds-table__th' + (col.align ? ' ds-table__th--' + col.align : '');
    if (sortable && col.sortable !== false) {
      const btn = document.createElement('button');
      btn.className = 'ds-table__sort';
      btn.type = 'button';
      btn.innerHTML = `${col.label} <span class="ds-table__sort-icon"></span>`;
      btn.onclick = () => { if (col.onSort) col.onSort(col.key); };
      th.appendChild(btn);
    } else {
      th.textContent = col.label;
    }
    headerRow.appendChild(th);
  });
  thead.appendChild(headerRow);
  table.appendChild(thead);

  // Body
  const tbody = document.createElement('tbody');
  if (data.length === 0) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.className = 'ds-table__empty';
    td.colSpan = columns.length + (selectable ? 1 : 0);
    td.textContent = emptyMessage;
    tr.appendChild(td);
    tbody.appendChild(tr);
  } else {
    data.forEach(row => {
      const tr = document.createElement('tr');
      tr.className = 'ds-table__tr' + (onRowClick ? ' ds-table__tr--clickable' : '');
      tr.dataset.key = row[keyField];
      if (onRowClick) tr.onclick = () => onRowClick(row);

      if (selectable) {
        const td = document.createElement('td');
        td.className = 'ds-table__td ds-table__td--select';
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'ds-checkbox';
        checkbox.value = row[keyField];
        checkbox.onchange = (e) => {
          e.stopPropagation();
          if (onSelectionChange) {
            const checkboxes = wrapper.querySelectorAll('tbody .ds-checkbox');
            onSelectionChange(Array.from(checkboxes).filter(c => c.checked).map(c => c.value));
          }
        };
        td.appendChild(checkbox);
        tr.appendChild(td);
      }

      columns.forEach(col => {
        const td = document.createElement('td');
        td.className = 'ds-table__td' + (col.align ? ' ds-table__td--' + col.align : '');
        let value = col.render ? col.render(row[col.key], row) : row[col.key];
        if (value === null || value === undefined) value = '';
        if (typeof value === 'object' && value instanceof Node) td.appendChild(value);
        else td.textContent = String(value);
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
  }
  table.appendChild(tbody);
  wrapper.appendChild(table);

  return wrapper;
}

export default {
  title: 'Components/Table',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Tabla de datos completa con ordenación, selección múltiple, acciones por fila y estados de carga.'
      }
    }
  }
};

export const Basic = {
  render: () => createTable({
    columns: [
      { key: 'placa', label: 'Placa', sortable: true },
      { key: 'cliente', label: 'Cliente', sortable: true },
      { key: 'marca', label: 'Marca', sortable: true },
      { key: 'modelo', label: 'Modelo', sortable: true },
      { key: 'anio', label: 'Año', sortable: true, align: 'center' },
      { key: 'estado', label: 'Estado', sortable: true, render: (v) => {
        const badge = document.createElement('span');
        badge.className = `ds-badge ds-badge--${estadoBadges[v] || 'neutral'} ds-badge--sm`;
        badge.textContent = v;
        return badge;
      }},
      { key: 'total', label: 'Total (S/)', sortable: true, align: 'right', render: (v) => `S/ ${v.toFixed(2)}` }
    ],
    data: mockData
  })
};

export const WithSelection = {
  render: () => {
    const container = document.createElement('div');
    container.style.display = 'flex';
    container.style.flexDirection = 'column';
    container.style.gap = '1rem';

    const selectionInfo = document.createElement('div');
    selectionInfo.style.padding = '1rem';
    selectionInfo.style.background = 'var(--surface-2)';
    selectionInfo.style.borderRadius = 'var(--radius-lg)';
    selectionInfo.innerHTML = '<strong>Seleccionados:</strong> <span id="selection-count">0</span> filas';

    const table = createTable({
      columns: [
        { key: 'placa', label: 'Placa', sortable: true },
        { key: 'cliente', label: 'Cliente', sortable: true },
        { key: 'marca', label: 'Marca', sortable: true },
        { key: 'modelo', label: 'Modelo', sortable: true },
        { key: 'estado', label: 'Estado', render: (v) => {
          const badge = document.createElement('span');
          badge.className = `ds-badge ds-badge--${estadoBadges[v] || 'neutral'} ds-badge--sm`;
          badge.textContent = v;
          return badge;
        }},
      { key: 'total', label: 'Total (S/)', align: 'right', render: (v) => `S/ ${v.toFixed(2)}` }
    ],
    data: mockData,
    selectable: true,
    onSelectionChange: (selected) => {
      document.getElementById('selection-count').textContent = selected.length;
    }
    });

    container.appendChild(selectionInfo);
    container.appendChild(table);
    return container;
  }
};

export const WithRowClick = {
  render: () => createTable({
    columns: [
      { key: 'placa', label: 'Placa', sortable: true },
      { key: 'cliente', label: 'Cliente', sortable: true },
      { key: 'marca', label: 'Marca' },
      { key: 'modelo', label: 'Modelo' },
      { key: 'estado', label: 'Estado', render: (v) => {
        const badge = document.createElement('span');
        badge.className = `ds-badge ds-badge--${estadoBadges[v] || 'neutral'} ds-badge--sm`;
        badge.textContent = v;
        return badge;
      }},
      { key: 'total', label: 'Total (S/)', align: 'right', render: (v) => `S/ ${v.toFixed(2)}` }
    ],
    data: mockData,
    onRowClick: (row) => {
      alert(`Clic en fila: ${row.placa} - ${row.cliente}`);
    }
  })
};

export const WithCustomRender = {
  render: () => createTable({
    columns: [
      { key: 'placa', label: 'Placa', sortable: true },
      { key: 'cliente', label: 'Cliente', sortable: true },
      { key: 'vehiculo', label: 'Vehículo', render: (_, row) => `${row.marca} ${row.modelo} (${row.anio})` },
      { key: 'estado', label: 'Estado', render: (v) => {
        const badge = document.createElement('span');
        badge.className = `ds-badge ds-badge--${estadoBadges[v] || 'neutral'} ds-badge--md`;
        badge.textContent = v;
        return badge;
      }},
      { key: 'total', label: 'Total', align: 'right', render: (v) => {
        const span = document.createElement('span');
        span.style.fontWeight = '600';
        span.style.color = v > 500 ? 'var(--color-success-600)' : 'var(--text-primary)';
        span.textContent = `S/ ${v.toFixed(2)}`;
        return span;
      }},
      { key: 'acciones', label: 'Acciones', align: 'center', render: (_, row) => {
        const container = document.createElement('div');
        container.style.display = 'flex';
        container.style.gap = '0.5rem';
        container.style.justifyContent = 'center';

        const btnVer = document.createElement('button');
        btnVer.className = 'ds-btn ds-btn--ghost ds-btn--sm';
        btnVer.textContent = 'Ver';
        btnVer.onclick = (e) => { e.stopPropagation(); alert(`Ver ${row.placa}`); };

        const btnEditar = document.createElement('button');
        btnEditar.className = 'ds-btn ds-btn--primary ds-btn--sm';
        btnEditar.textContent = 'Editar';
        btnEditar.onclick = (e) => { e.stopPropagation(); alert(`Editar ${row.placa}`); };

        container.appendChild(btnVer);
        container.appendChild(btnEditar);
        return container;
      }}
    ],
    data: mockData
  })
};

export const LoadingState = {
  render: () => createTable({
    columns: [
      { key: 'placa', label: 'Placa' },
      { key: 'cliente', label: 'Cliente' },
      { key: 'estado', label: 'Estado' },
      { key: 'total', label: 'Total' }
    ],
    data: [],
    loading: true
  })
};

export const EmptyState = {
  render: () => createTable({
    columns: [
      { key: 'placa', label: 'Placa' },
      { key: 'cliente', label: 'Cliente' },
      { key: 'estado', label: 'Estado' }
    ],
    data: [],
    emptyMessage: 'No se encontraron órdenes de trabajo con los filtros aplicados'
  })
};

export const WithActions = {
  render: () => createTable({
    columns: [
      { key: 'placa', label: 'Placa', sortable: true },
      { key: 'cliente', label: 'Cliente', sortable: true },
      { key: 'vehiculo', label: 'Vehículo', render: (_, row) => `${row.marca} ${row.modelo} (${row.anio})` },
      { key: 'estado', label: 'Estado', render: (v) => {
        const badge = document.createElement('span');
        badge.className = `ds-badge ds-badge--${estadoBadges[v] || 'neutral'} ds-badge--md`;
        badge.textContent = v;
        return badge;
      }},
      { key: 'total', label: 'Total', align: 'right', render: (v) => `S/ ${v.toFixed(2)}` },
      { key: 'acciones', label: 'Acciones', align: 'center', render: (_, row) => {
        const container = document.createElement('div');
        container.style.display = 'flex';
        container.style.gap = '0.5rem';
        container.style.justifyContent = 'center';

        const actions = [
          { label: 'Ver', variant: 'ghost', icon: '👁' },
          { label: 'Editar', variant: 'primary', icon: '✏️' },
          { label: 'Eliminar', variant: 'danger', icon: '🗑' }
        ];

        actions.forEach(action => {
          const btn = document.createElement('button');
          btn.className = `ds-btn ds-btn--${action.variant} ds-btn--xs`;
          btn.innerHTML = `${action.icon} ${action.label}`;
          btn.onclick = (e) => { e.stopPropagation(); alert(`${action.label} ${row.placa}`); };
          container.appendChild(btn);
        });

        return container;
      }}
    ],
    data: mockData,
    onRowClick: (row) => {
      console.log('Row clicked:', row);
    }
  })
};