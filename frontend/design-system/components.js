/**
 * Design System - Componentes Base
 * Button, Input, Card, Modal, Table, Badge, Avatar, Toast, Select, Checkbox, Radio, Tabs, Accordion
 */

(function() {
  'use strict';

  // ========================================
  // UTILIDADES BASE
  // ========================================
  const ds = window.DS = window.DS || {};

  ds.createElement = function(tag, attrs = {}, children = []) {
    const el = document.createElement(tag);
    Object.entries(attrs).forEach(([key, value]) => {
      if (key === 'class') el.className = value;
      else if (key === 'style' && typeof value === 'object') Object.assign(el.style, value);
      else if (key.startsWith('on') && typeof value === 'function') el.addEventListener(key.slice(2).toLowerCase(), value);
      else if (key.startsWith('data-') || key.startsWith('aria-')) el.setAttribute(key, value);
      else el.setAttribute(key, value);
    });
    children.forEach(child => {
      if (typeof child === 'string') el.appendChild(document.createTextNode(child));
      else if (child instanceof Node) el.appendChild(child);
      else if (Array.isArray(child)) child.forEach(c => el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c));
    });
    return el;
  };

  ds.escapeHtml = function(str) {
    return String(str ?? '').replace(/[&<>"'`=]/g, c => ({
      '&': '&', '<': '<', '>': '>', '"': '"', "'": ''', '`': '&#96;', '=': '&#61;'
    }[c]));
  };

  // ========================================
  // BUTTON
  // ========================================
  ds.Button = function({ variant = 'primary', size = 'md', disabled = false, loading = false, fullWidth = false, leftIcon, rightIcon, children, onClick, ...attrs }) {
    const baseClasses = 'ds-btn';
    const variantClasses = {
      primary: 'ds-btn--primary',
      secondary: 'ds-btn--secondary',
      outline: 'ds-btn--outline',
      ghost: 'ds-btn--ghost',
      danger: 'ds-btn--danger',
      success: 'ds-btn--success'
    };
    const sizeClasses = {
      xs: 'ds-btn--xs',
      sm: 'ds-btn--sm',
      md: 'ds-btn--md',
      lg: 'ds-btn--lg',
      xl: 'ds-btn--xl'
    };

    const classes = [
      baseClasses,
      variantClasses[variant] || variantClasses.primary,
      sizeClasses[size] || sizeClasses.md,
      fullWidth ? 'ds-btn--full' : '',
      disabled || loading ? 'ds-btn--disabled' : '',
      attrs.class
    ].filter(Boolean).join(' ');

    const btn = ds.createElement('button', {
      type: attrs.type || 'button',
      class: classes,
      disabled: disabled || loading,
      'aria-disabled': disabled || loading,
      'aria-busy': loading,
      onClick: (e) => { if (!disabled && !loading && onClick) onClick(e); },
      ...attrs
    });

    if (loading) {
      btn.appendChild(ds.createElement('span', { class: 'ds-btn__spinner' }));
    } else if (leftIcon) {
      btn.appendChild(ds.createElement('span', { class: 'ds-btn__icon ds-btn__icon--left' }, [leftIcon]));
    }

    btn.appendChild(ds.createElement('span', { class: 'ds-btn__text' }, [children]));

    if (rightIcon && !loading) {
      btn.appendChild(ds.createElement('span', { class: 'ds-btn__icon ds-btn__icon--right' }, [rightIcon]));
    }

    return btn;
  };

  // ========================================
  // INPUT
  // ========================================
  ds.Input = function({ type = 'text', label, placeholder, value = '', error, hint, disabled = false, required = false, fullWidth = true, leftIcon, rightIcon, onChange, onBlur, ...attrs }) {
    const wrapper = ds.createElement('div', { class: 'ds-input-wrapper' + (fullWidth ? ' ds-input-wrapper--full' : '') + (error ? ' ds-input-wrapper--error' : '') + (disabled ? ' ds-input-wrapper--disabled' : '') });

    if (label) {
      wrapper.appendChild(ds.createElement('label', { class: 'ds-input__label' }, [
        ds.escapeHtml(label),
        required ? ds.createElement('span', { class: 'ds-input__required', 'aria-hidden': 'true' }, ['*']) : null
      ].filter(Boolean)));
    }

    const inputGroup = ds.createElement('div', { class: 'ds-input__group' });

    if (leftIcon) {
      inputGroup.appendChild(ds.createElement('span', { class: 'ds-input__icon ds-input__icon--left' }, [leftIcon]));
    }

    const input = ds.createElement('input', {
      type,
      class: 'ds-input',
      placeholder: placeholder || '',
      value,
      disabled,
      required,
      'aria-invalid': error ? 'true' : 'false',
      'aria-describedby': error ? 'input-error' : (hint ? 'input-hint' : undefined),
      onInput: (e) => { if (onChange) onChange(e); },
      onBlur,
      ...attrs
    });
    inputGroup.appendChild(input);

    if (rightIcon) {
      inputGroup.appendChild(ds.createElement('span', { class: 'ds-input__icon ds-input__icon--right' }, [rightIcon]));
    }

    wrapper.appendChild(inputGroup);

    if (error) {
      wrapper.appendChild(ds.createElement('p', { id: 'input-error', class: 'ds-input__error', role: 'alert' }, [ds.escapeHtml(error)]));
    } else if (hint) {
      wrapper.appendChild(ds.createElement('p', { id: 'input-hint', class: 'ds-input__hint' }, [ds.escapeHtml(hint)]));
    }

    // Exponer método para focus
    wrapper.focus = () => input.focus();
    wrapper.getValue = () => input.value;
    wrapper.setValue = (v) => { input.value = v; };

    return wrapper;
  };

  // ========================================
  // TEXTAREA
  // ========================================
  ds.Textarea = function({ label, placeholder, value = '', error, hint, disabled = false, required = false, fullWidth = true, rows = 4, onChange, onBlur, ...attrs }) {
    const wrapper = ds.createElement('div', { class: 'ds-input-wrapper' + (fullWidth ? ' ds-input-wrapper--full' : '') + (error ? ' ds-input-wrapper--error' : '') + (disabled ? ' ds-input-wrapper--disabled' : '') });

    if (label) {
      wrapper.appendChild(ds.createElement('label', { class: 'ds-input__label' }, [
        ds.escapeHtml(label),
        required ? ds.createElement('span', { class: 'ds-input__required', 'aria-hidden': 'true' }, ['*']) : null
      ].filter(Boolean)));
    }

    const textarea = ds.createElement('textarea', {
      class: 'ds-textarea',
      placeholder: placeholder || '',
      value,
      disabled,
      required,
      rows,
      'aria-invalid': error ? 'true' : 'false',
      'aria-describedby': error ? 'textarea-error' : (hint ? 'textarea-hint' : undefined),
      onInput: (e) => { if (onChange) onChange(e); },
      onBlur,
      ...attrs
    });
    wrapper.appendChild(textarea);

    if (error) {
      wrapper.appendChild(ds.createElement('p', { id: 'textarea-error', class: 'ds-input__error', role: 'alert' }, [ds.escapeHtml(error)]));
    } else if (hint) {
      wrapper.appendChild(ds.createElement('p', { id: 'textarea-hint', class: 'ds-input__hint' }, [ds.escapeHtml(hint)]));
    }

    wrapper.focus = () => textarea.focus();
    wrapper.getValue = () => textarea.value;
    wrapper.setValue = (v) => { textarea.value = v; };

    return wrapper;
  };

  // ========================================
  // SELECT
  // ========================================
  ds.Select = function({ label, placeholder, value = '', options = [], error, hint, disabled = false, required = false, fullWidth = true, onChange, onBlur, ...attrs }) {
    const wrapper = ds.createElement('div', { class: 'ds-input-wrapper' + (fullWidth ? ' ds-input-wrapper--full' : '') + (error ? ' ds-input-wrapper--error' : '') + (disabled ? ' ds-input-wrapper--disabled' : '') });

    if (label) {
      wrapper.appendChild(ds.createElement('label', { class: 'ds-input__label' }, [
        ds.escapeHtml(label),
        required ? ds.createElement('span', { class: 'ds-input__required', 'aria-hidden': 'true' }, ['*']) : null
      ].filter(Boolean)));
    }

    const select = ds.createElement('select', {
      class: 'ds-select',
      value,
      disabled,
      required,
      'aria-invalid': error ? 'true' : 'false',
      'aria-describedby': error ? 'select-error' : (hint ? 'select-hint' : undefined),
      onChange: (e) => { if (onChange) onChange(e); },
      onBlur,
      ...attrs
    });

    if (placeholder) {
      select.appendChild(ds.createElement('option', { value: '', disabled: true, selected: !value }, [ds.escapeHtml(placeholder)]));
    }

    options.forEach(opt => {
      select.appendChild(ds.createElement('option', { value: opt.value }, [ds.escapeHtml(opt.label)]));
    });

    wrapper.appendChild(select);

    if (error) {
      wrapper.appendChild(ds.createElement('p', { id: 'select-error', class: 'ds-input__error', role: 'alert' }, [ds.escapeHtml(error)]));
    } else if (hint) {
      wrapper.appendChild(ds.createElement('p', { id: 'select-hint', class: 'ds-input__hint' }, [ds.escapeHtml(hint)]));
    }

    wrapper.getValue = () => select.value;
    wrapper.setValue = (v) => { select.value = v; };

    return wrapper;
  };

  // ========================================
  // CHECKBOX
  // ========================================
  ds.Checkbox = function({ label, checked = false, indeterminate = false, disabled = false, required = false, error, hint, onChange, ...attrs }) {
    const wrapper = ds.createElement('label', { class: 'ds-checkbox-wrapper' + (disabled ? ' ds-checkbox-wrapper--disabled' : '') + (error ? ' ds-checkbox-wrapper--error' : '') });

    const input = ds.createElement('input', {
      type: 'checkbox',
      class: 'ds-checkbox',
      checked,
      disabled,
      required,
      'aria-invalid': error ? 'true' : 'false',
      onChange: (e) => { if (!disabled && onChange) onChange(e); },
      ...attrs
    });

    if (indeterminate) input.indeterminate = true;

    const box = ds.createElement('span', { class: 'ds-checkbox__box' });
    const text = label ? ds.createElement('span', { class: 'ds-checkbox__label' }, [ds.escapeHtml(label)]) : null;

    wrapper.appendChild(input);
    wrapper.appendChild(box);
    if (text) wrapper.appendChild(text);

    if (error) {
      wrapper.appendChild(ds.createElement('p', { class: 'ds-input__error', role: 'alert' }, [ds.escapeHtml(error)]));
    } else if (hint) {
      wrapper.appendChild(ds.createElement('p', { class: 'ds-input__hint' }, [ds.escapeHtml(hint)]));
    }

    wrapper.getChecked = () => input.checked;
    wrapper.setChecked = (v) => { input.checked = v; };

    return wrapper;
  };

  // ========================================
  // RADIO
  // ========================================
  ds.Radio = function({ label, value, name, checked = false, disabled = false, required = false, onChange, ...attrs }) {
    const wrapper = ds.createElement('label', { class: 'ds-radio-wrapper' + (disabled ? ' ds-radio-wrapper--disabled' : '') });

    const input = ds.createElement('input', {
      type: 'radio',
      class: 'ds-radio',
      name,
      value,
      checked,
      disabled,
      required,
      onChange: (e) => { if (!disabled && onChange) onChange(e); },
      ...attrs
    });

    const box = ds.createElement('span', { class: 'ds-radio__box' });
    const text = label ? ds.createElement('span', { class: 'ds-radio__label' }, [ds.escapeHtml(label)]) : null;

    wrapper.appendChild(input);
    wrapper.appendChild(box);
    if (text) wrapper.appendChild(text);

    wrapper.getChecked = () => input.checked;
    wrapper.setChecked = (v) => { input.checked = v; };

    return wrapper;
  };

  // ========================================
  // RADIO GROUP
  // ========================================
  ds.RadioGroup = function({ label, name, options = [], value = '', required = false, error, hint, onChange }) {
    const wrapper = ds.createElement('fieldset', { class: 'ds-radio-group' });

    if (label) {
      wrapper.appendChild(ds.createElement('legend', { class: 'ds-radio-group__legend' }, [
        ds.escapeHtml(label),
        required ? ds.createElement('span', { class: 'ds-input__required', 'aria-hidden': 'true' }, ['*']) : null
      ].filter(Boolean)));
    }

    const group = ds.createElement('div', { class: 'ds-radio-group__options' });

    options.forEach(opt => {
      const radio = ds.Radio({
        label: opt.label,
        value: opt.value,
        name,
        checked: opt.value === value,
        onChange: (e) => { if (onChange) onChange(e, opt.value); }
      });
      group.appendChild(radio);
    });

    wrapper.appendChild(group);

    if (error) {
      wrapper.appendChild(ds.createElement('p', { class: 'ds-input__error', role: 'alert' }, [ds.escapeHtml(error)]));
    } else if (hint) {
      wrapper.appendChild(ds.createElement('p', { class: 'ds-input__hint' }, [ds.escapeHtml(hint)]));
    }

    return wrapper;
  };

  // ========================================
  // CARD
  // ========================================
  ds.Card = function({ variant = 'default', padding = 'md', children, header, footer, action, ...attrs }) {
    const paddingClasses = {
      none: 'ds-card--no-padding',
      sm: 'ds-card--padding-sm',
      md: 'ds-card--padding-md',
      lg: 'ds-card--padding-lg'
    };

    const variantClasses = {
      default: 'ds-card--default',
      outlined: 'ds-card--outlined',
      elevated: 'ds-card--elevated',
      filled: 'ds-card--filled'
    };

    const card = ds.createElement('article', {
      class: [
        'ds-card',
        variantClasses[variant] || variantClasses.default,
        paddingClasses[padding] || paddingClasses.md,
        attrs.class
      ].filter(Boolean).join(' '),
      ...attrs
    });

    if (header) {
      const headerEl = ds.createElement('header', { class: 'ds-card__header' });
      if (typeof header === 'string') headerEl.textContent = header;
      else if (header instanceof Node) headerEl.appendChild(header);
      else if (Array.isArray(header)) header.forEach(h => headerEl.appendChild(typeof h === 'string' ? document.createTextNode(h) : h));
      if (action) {
        const actionEl = ds.createElement('div', { class: 'ds-card__action' }, [action]);
        headerEl.appendChild(actionEl);
      }
      card.appendChild(headerEl);
    }

    const body = ds.createElement('div', { class: 'ds-card__body' });
    if (Array.isArray(children)) children.forEach(c => body.appendChild(typeof c === 'string' ? document.createTextNode(c) : c));
    else if (typeof children === 'string') body.textContent = children;
    else if (children instanceof Node) body.appendChild(children);
    card.appendChild(body);

    if (footer) {
      const footerEl = ds.createElement('footer', { class: 'ds-card__footer' });
      if (typeof footer === 'string') footerEl.textContent = footer;
      else if (footer instanceof Node) footerEl.appendChild(footer);
      else if (Array.isArray(footer)) footer.forEach(f => footerEl.appendChild(typeof f === 'string' ? document.createTextNode(f) : f));
      card.appendChild(footerEl);
    }

    return card;
  };

  // ========================================
  // BADGE
  // ========================================
  ds.Badge = function({ variant = 'neutral', size = 'md', children, dot = false, removable = false, onRemove, ...attrs }) {
    const variantClasses = {
      neutral: 'ds-badge--neutral',
      primary: 'ds-badge--primary',
      success: 'ds-badge--success',
      warning: 'ds-badge--warning',
      error: 'ds-badge--error',
      info: 'ds-badge--info'
    };
    const sizeClasses = {
      sm: 'ds-badge--sm',
      md: 'ds-badge--md',
      lg: 'ds-badge--lg'
    };

    const badge = ds.createElement('span', {
      class: [
        'ds-badge',
        variantClasses[variant] || variantClasses.neutral,
        sizeClasses[size] || sizeClasses.md,
        attrs.class
      ].filter(Boolean).join(' '),
      ...attrs
    });

    if (dot) {
      badge.appendChild(ds.createElement('span', { class: 'ds-badge__dot' }));
    }

    badge.appendChild(ds.createElement('span', { class: 'ds-badge__text' }, [children]));

    if (removable && !attrs.disabled) {
      badge.appendChild(ds.createElement('button', {
        type: 'button',
        class: 'ds-badge__remove',
        'aria-label': 'Eliminar',
        onClick: (e) => { e.stopPropagation(); if (onRemove) onRemove(); }
      }, ['×']));
    }

    return badge;
  };

  // ========================================
  // AVATAR
  // ========================================
  ds.Avatar = function({ src, alt, name, size = 'md', shape = 'circle', status, ...attrs }) {
    const sizeClasses = {
      xs: 'ds-avatar--xs',
      sm: 'ds-avatar--sm',
      md: 'ds-avatar--md',
      lg: 'ds-avatar--lg',
      xl: 'ds-avatar--xl'
    };
    const shapeClasses = {
      circle: 'ds-avatar--circle',
      square: 'ds-avatar--square'
    };

    const avatar = ds.createElement('div', {
      class: [
        'ds-avatar',
        sizeClasses[size] || sizeClasses.md,
        shapeClasses[shape] || shapeClasses.circle,
        attrs.class
      ].filter(Boolean).join(' '),
      ...attrs
    });

    if (src) {
      const img = ds.createElement('img', { src, alt: alt || name || 'Avatar', class: 'ds-avatar__img' });
      img.onerror = () => { img.style.display = 'none'; fallback.style.display = 'flex'; };
      avatar.appendChild(img);
    }

    const fallback = ds.createElement('span', { class: 'ds-avatar__fallback' });
    if (name) {
      const initials = name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
      fallback.textContent = initials;
    } else {
      fallback.textContent = '?';
    }
    fallback.style.display = src ? 'none' : 'flex';
    avatar.appendChild(fallback);

    if (status) {
      const statusEl = ds.createElement('span', { class: 'ds-avatar__status ds-avatar__status--' + status });
      avatar.appendChild(statusEl);
    }

    return avatar;
  };

  // ========================================
  // TOAST / NOTIFICACIONES
  // ========================================
  ds.Toast = (function() {
    let container = null;
    const toasts = new Map();

    function getContainer() {
      if (!container) {
        container = ds.createElement('div', { id: 'ds-toast-container', class: 'ds-toast-container', role: 'region', 'aria-live': 'polite', 'aria-label': 'Notificaciones' });
        document.body.appendChild(container);
      }
      return container;
    }

    function createToast({ variant = 'info', title, message, duration = 5000, action, dismissible = true, icon }) {
      const id = 'toast-' + Date.now() + '-' + Math.random().toString(36).slice(2);
      const variantClasses = {
        info: 'ds-toast--info',
        success: 'ds-toast--success',
        warning: 'ds-toast--warning',
        error: 'ds-toast--error'
      };

      const toast = ds.createElement('div', {
        id,
        class: ['ds-toast', variantClasses[variant] || variantClasses.info].join(' '),
        role: 'alert',
        'aria-live': 'assertive'
      });

      if (icon) {
        toast.appendChild(ds.createElement('span', { class: 'ds-toast__icon' }, [icon]));
      }

      const content = ds.createElement('div', { class: 'ds-toast__content' });
      if (title) content.appendChild(ds.createElement('h4', { class: 'ds-toast__title' }, [ds.escapeHtml(title)]));
      if (message) content.appendChild(ds.createElement('p', { class: 'ds-toast__message' }, [ds.escapeHtml(message)]));
      toast.appendChild(content);

      if (action) {
        const actionEl = ds.createElement('button', { class: 'ds-toast__action', onClick: () => { action(); removeToast(id); } }, [action.label]);
        toast.appendChild(actionEl);
      }

      if (dismissible) {
        toast.appendChild(ds.createElement('button', {
          type: 'button',
          class: 'ds-toast__close',
          'aria-label': 'Cerrar',
          onClick: () => removeToast(id)
        }, ['×']));
      }

      getContainer().appendChild(toast);
      toasts.set(id, toast);

      // Animación de entrada
      requestAnimationFrame(() => toast.classList.add('ds-toast--visible'));

      // Auto-dismiss
      if (duration > 0) {
        setTimeout(() => removeToast(id), duration);
      }

      return { id, dismiss: () => removeToast(id) };
    }

    function removeToast(id) {
      const toast = toasts.get(id);
      if (toast) {
        toast.classList.remove('ds-toast--visible');
        toast.addEventListener('transitionend', () => {
          toast.remove();
          toasts.delete(id);
        }, { once: true });
      }
    }

    function dismissAll() {
      toasts.forEach((_, id) => removeToast(id));
    }

    return {
      info: (opts) => createToast({ variant: 'info', ...opts }),
      success: (opts) => createToast({ variant: 'success', ...opts }),
      warning: (opts) => createToast({ variant: 'warning', ...opts }),
      error: (opts) => createToast({ variant: 'error', ...opts }),
      dismissAll
    };
  })();

  // ========================================
  // MODAL
  // ========================================
  ds.Modal = (function() {
    let activeModal = null;

    function createModal({ title, children, size = 'md', closeOnOverlay = true, closeOnEscape = true, footer, onClose, onOpen }) {
      const sizeClasses = {
        sm: 'ds-modal--sm',
        md: 'ds-modal--md',
        lg: 'ds-modal--lg',
        xl: 'ds-modal--xl',
        full: 'ds-modal--full'
      };

      const overlay = ds.createElement('div', { class: 'ds-modal-overlay', 'aria-hidden': 'true' });
      const modal = ds.createElement('div', {
        class: ['ds-modal', sizeClasses[size] || sizeClasses.md].join(' '),
        role: 'dialog',
        'aria-modal': 'true',
        'aria-labelledby': 'modal-title'
      });

      const header = ds.createElement('header', { class: 'ds-modal__header' });
      header.appendChild(ds.createElement('h2', { id: 'modal-title', class: 'ds-modal__title' }, [ds.escapeHtml(title)]));
      header.appendChild(ds.createElement('button', {
        type: 'button',
        class: 'ds-modal__close',
        'aria-label': 'Cerrar',
        onClick: close
      }, ['×']));
      modal.appendChild(header);

      const body = ds.createElement('div', { class: 'ds-modal__body' });
      if (Array.isArray(children)) children.forEach(c => body.appendChild(typeof c === 'string' ? document.createTextNode(c) : c));
      else if (typeof children === 'string') body.textContent = children;
      else if (children instanceof Node) body.appendChild(children);
      modal.appendChild(body);

      if (footer) {
        const footerEl = ds.createElement('footer', { class: 'ds-modal__footer' });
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
        // Focus trap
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

      // Event listeners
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

    function confirm({ title, message, variant = 'warning', confirmText = 'Confirmar', cancelText = 'Cancelar', onConfirm, onCancel }) {
      return createModal({
        title,
        children: ds.createElement('p', { class: 'ds-modal__confirm-message' }, [ds.escapeHtml(message)]),
        size: 'sm',
        footer: [
          ds.Button({ variant: 'ghost', children: cancelText, onClick: () => { activeModal?.close(); if (onCancel) onCancel(); } }),
          ds.Button({ variant: variant === 'danger' ? 'danger' : 'primary', children: confirmText, onClick: () => { activeModal?.close(); if (onConfirm) onConfirm(); } })
        ]
      });
    }

    function alert({ title, message, variant = 'info', confirmText = 'Entendido', onConfirm }) {
      return createModal({
        title,
        children: ds.createElement('p', { class: 'ds-modal__confirm-message' }, [ds.escapeHtml(message)]),
        size: 'sm',
        footer: [
          ds.Button({ variant: 'primary', children: confirmText, onClick: () => { activeModal?.close(); if (onConfirm) onConfirm(); } })
        ]
      });
    }

    return { create: createModal, confirm, alert, getActive: () => activeModal };
  })();

  // ========================================
  // TABLE
  // ========================================
  ds.Table = function({ columns = [], data = [], keyField = 'id', sortable = true, selectable = false, onRowClick, onSelectionChange, emptyMessage = 'No hay datos', loading = false, className }) {
    const table = ds.createElement('div', { class: 'ds-table-wrapper' + (className ? ' ' + className : '') });

    if (loading) {
      table.appendChild(ds.createElement('div', { class: 'ds-table__loading' }, [
        ds.createElement('span', { class: 'ds-spinner' })
      ]));
      return table;
    }

    const tableEl = ds.createElement('table', { class: 'ds-table' });

    // Header
    const thead = ds.createElement('thead');
    const headerRow = ds.createElement('tr');

    if (selectable) {
      const th = ds.createElement('th', { class: 'ds-table__th ds-table__th--select' });
      const selectAll = ds.createElement('input', { type: 'checkbox', class: 'ds-checkbox', onChange: (e) => {
        const checkboxes = table.querySelectorAll('tbody .ds-checkbox');
        checkboxes.forEach(cb => cb.checked = e.target.checked);
        if (onSelectionChange) onSelectionChange(Array.from(checkboxes).filter(c => c.checked).map(c => c.closest('tr').dataset.key));
      }});
      th.appendChild(selectAll);
      headerRow.appendChild(th);
    }

    columns.forEach(col => {
      const th = ds.createElement('th', { class: 'ds-table__th' + (col.align ? ' ds-table__th--' + col.align : '') });
      if (sortable && col.sortable !== false) {
        const btn = ds.createElement('button', { class: 'ds-table__sort', type: 'button', onClick: () => { if (col.onSort) col.onSort(col.key); } }, [
          ds.escapeHtml(col.label),
          ds.createElement('span', { class: 'ds-table__sort-icon' })
        ]);
        th.appendChild(btn);
      } else {
        th.textContent = col.label;
      }
      headerRow.appendChild(th);
    });
    thead.appendChild(headerRow);
    tableEl.appendChild(thead);

    // Body
    const tbody = ds.createElement('tbody');
    if (data.length === 0) {
      const tr = ds.createElement('tr');
      const td = ds.createElement('td', { class: 'ds-table__empty', colspan: columns.length + (selectable ? 1 : 0) }, [ds.escapeHtml(emptyMessage)]);
      tr.appendChild(td);
      tbody.appendChild(tr);
    } else {
      data.forEach(row => {
        const tr = ds.createElement('tr', { class: 'ds-table__tr' + (onRowClick ? ' ds-table__tr--clickable' : ''), 'data-key': row[keyField] });
        if (onRowClick) tr.onclick = () => onRowClick(row);

        if (selectable) {
          const td = ds.createElement('td', { class: 'ds-table__td ds-table__td--select' });
          td.appendChild(ds.createElement('input', { type: 'checkbox', class: 'ds-checkbox', value: row[keyField], onChange: (e) => {
            e.stopPropagation();
            if (onSelectionChange) {
              const checkboxes = table.querySelectorAll('tbody .ds-checkbox');
              onSelectionChange(Array.from(checkboxes).filter(c => c.checked).map(c => c.value));
            }
          }});
          tr.appendChild(td);
        }

        columns.forEach(col => {
          const td = ds.createElement('td', { class: 'ds-table__td' + (col.align ? ' ds-table__td--' + col.align : '') });
          let value = col.render ? col.render(row[col.key], row) : row[col.key];
          if (value === null || value === undefined) value = '';
          if (typeof value === 'object' && value instanceof Node) td.appendChild(value);
          else td.textContent = String(value);
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      });
    }
    tableEl.appendChild(tbody);
    table.appendChild(tableEl);

    return table;
  };

  // ========================================
  // TABS
  // ========================================
  ds.Tabs = function({ tabs = [], defaultTab, onChange }) {
    const container = ds.createElement('div', { class: 'ds-tabs' });
    const tabList = ds.createElement('div', { class: 'ds-tabs__list', role: 'tablist' });

    let activeTab = defaultTab || (tabs[0]?.id);

    tabs.forEach(tab => {
      const btn = ds.createElement('button', {
        class: 'ds-tabs__tab' + (tab.id === activeTab ? ' ds-tabs__tab--active' : ''),
        role: 'tab',
        'aria-selected': tab.id === activeTab,
        'aria-controls': 'panel-' + tab.id,
        id: 'tab-' + tab.id,
        onClick: () => setActive(tab.id)
      }, [ds.escapeHtml(tab.label)]);
      tabList.appendChild(btn);
    });

    container.appendChild(tabList);

    const panels = ds.createElement('div', { class: 'ds-tabs__panels' });

    function setActive(id) {
      activeTab = id;
      tabList.querySelectorAll('.ds-tabs__tab').forEach(btn => {
        const isActive = btn.id === 'tab-' + id;
        btn.classList.toggle('ds-tabs__tab--active', isActive);
        btn.setAttribute('aria-selected', isActive);
      });
      panels.querySelectorAll('.ds-tabs__panel').forEach(panel => {
        panel.hidden = panel.id !== 'panel-' + id;
      });
      if (onChange) onChange(id);
    }

    tabs.forEach(tab => {
      const panel = ds.createElement('div', {
        id: 'panel-' + tab.id,
        class: 'ds-tabs__panel',
        role: 'tabpanel',
        'aria-labelledby': 'tab-' + tab.id,
        hidden: tab.id !== activeTab
      });
      if (typeof tab.content === 'string') panel.textContent = tab.content;
      else if (tab.content instanceof Node) panel.appendChild(tab.content);
      else if (Array.isArray(tab.content)) tab.content.forEach(c => panel.appendChild(typeof c === 'string' ? document.createTextNode(c) : c));
      else if (typeof tab.content === 'function') tab.content(panel);
      panels.appendChild(panel);
    });

    container.appendChild(panels);

    return { container, setActive, getActive: () => activeTab };
  };

  // ========================================
  // ACCORDION
  // ========================================
  ds.Accordion = function({ items = [], allowMultiple = false, defaultOpen = [] }) {
    const container = ds.createElement('div', { class: 'ds-accordion' });

    items.forEach((item, index) => {
      const isOpen = defaultOpen.includes(item.id) || (defaultOpen.includes(index));
      const itemEl = ds.createElement('div', { class: 'ds-accordion__item' + (isOpen ? ' ds-accordion__item--open' : '') });

      const header = ds.createElement('button', {
        class: 'ds-accordion__header',
        'aria-expanded': isOpen,
        'aria-controls': 'accordion-content-' + item.id,
        id: 'accordion-header-' + item.id,
        onClick: () => toggle(item.id)
      }, [
        ds.createElement('span', { class: 'ds-accordion__title' }, [ds.escapeHtml(item.title)]),
        ds.createElement('span', { class: 'ds-accordion__icon' })
      ]);
      itemEl.appendChild(header);

      const content = ds.createElement('div', {
        id: 'accordion-content-' + item.id,
        class: 'ds-accordion__content',
        role: 'region',
        'aria-labelledby': 'accordion-header-' + item.id,
        hidden: !isOpen
      });
      if (typeof item.content === 'string') content.textContent = item.content;
      else if (item.content instanceof Node) content.appendChild(item.content);
      else if (Array.isArray(item.content)) item.content.forEach(c => content.appendChild(typeof c === 'string' ? document.createTextNode(c) : c));
      else if (typeof item.content === 'function') item.content(content);
      itemEl.appendChild(content);

      container.appendChild(itemEl);

      function toggle(id) {
        if (!allowMultiple) {
          container.querySelectorAll('.ds-accordion__item--open').forEach(openItem => {
            if (openItem !== itemEl) {
              openItem.classList.remove('ds-accordion__item--open');
              openItem.querySelector('.ds-accordion__header').setAttribute('aria-expanded', 'false');
              openItem.querySelector('.ds-accordion__content').hidden = true;
            }
          });
        }
        const newOpen = !itemEl.classList.contains('ds-accordion__item--open');
        itemEl.classList.toggle('ds-accordion__item--open', newOpen);
        header.setAttribute('aria-expanded', newOpen);
        content.hidden = !newOpen;
      }
    });

    return container;
  };

  // ========================================
  // TOOLTIP
  // ========================================
  ds.Tooltip = (function() {
    let tooltipEl = null;

    function show({ target, content, position = 'top', delay = 100 }) {
      hide();

      tooltipEl = ds.createElement('div', { class: 'ds-tooltip ds-tooltip--' + position }, [
        ds.createElement('div', { class: 'ds-tooltip__content' }, [ds.escapeHtml(content)]),
        ds.createElement('div', { class: 'ds-tooltip__arrow' })
      ]);
      document.body.appendChild(tooltipEl);

      const rect = target.getBoundingClientRect();
      const tooltipRect = tooltipEl.getBoundingClientRect();

      let top, left;
      switch (position) {
        case 'top':
          top = rect.top - tooltipRect.height - 8;
          left = rect.left + rect.width / 2 - tooltipRect.width / 2;
          break;
        case 'bottom':
          top = rect.bottom + 8;
          left = rect.left + rect.width / 2 - tooltipRect.width / 2;
          break;
        case 'left':
          top = rect.top + rect.height / 2 - tooltipRect.height / 2;
          left = rect.left - tooltipRect.width - 8;
          break;
        case 'right':
          top = rect.top + rect.height / 2 - tooltipRect.height / 2;
          left = rect.right + 8;
          break;
      }

      tooltipEl.style.top = top + 'px';
      tooltipEl.style.left = left + 'px';

      requestAnimationFrame(() => tooltipEl.classList.add('ds-tooltip--visible'));
    }

    function hide() {
      if (tooltipEl) {
        tooltipEl.classList.remove('ds-tooltip--visible');
        setTimeout(() => tooltipEl?.remove(), 200);
        tooltipEl = null;
      }
    }

    return { show, hide };
  })();

  // ========================================
  // DROPDOWN
  // ========================================
  ds.Dropdown = function({ trigger, items = [], position = 'bottom', align = 'left' }) {
    const container = ds.createElement('div', { class: 'ds-dropdown' });
    let menuEl = null;

    const triggerEl = typeof trigger === 'string' ? ds.createElement('button', { class: 'ds-dropdown__trigger' }, [trigger]) : trigger;
    container.appendChild(triggerEl);

    const menu = ds.createElement('div', { class: 'ds-dropdown__menu ds-dropdown__menu--' + position + ' ds-dropdown__menu--' + align, role: 'menu' });
    items.forEach(item => {
      if (item.divider) {
        menu.appendChild(ds.createElement('hr', { class: 'ds-dropdown__divider', role: 'separator' }));
      } else {
        const itemEl = ds.createElement('button', {
          type: 'button',
          class: 'ds-dropdown__item' + (item.disabled ? ' ds-dropdown__item--disabled' : ''),
          role: 'menuitem',
          disabled: item.disabled,
          onClick: () => { if (!item.disabled && item.onClick) item.onClick(); hide(); }
        }, [ds.escapeHtml(item.label)]);
        if (item.icon) itemEl.prepend(item.icon);
        if (item.shortcut) itemEl.appendChild(ds.createElement('span', { class: 'ds-dropdown__shortcut' }, [ds.escapeHtml(item.shortcut)]));
        menu.appendChild(itemEl);
      }
    });

    function show() {
      if (menuEl) return;
      menuEl = menu;
      document.body.appendChild(menuEl);
      positionMenu();
      requestAnimationFrame(() => menuEl.classList.add('ds-dropdown__menu--visible'));
      document.addEventListener('click', handleOutsideClick);
      document.addEventListener('keydown', handleKeydown);
    }

    function hide() {
      if (!menuEl) return;
      menuEl.classList.remove('ds-dropdown__menu--visible');
      setTimeout(() => menuEl?.remove(), 200);
      menuEl = null;
      document.removeEventListener('click', handleOutsideClick);
      document.removeEventListener('keydown', handleKeydown);
    }

    function positionMenu() {
      if (!menuEl) return;
      const rect = triggerEl.getBoundingClientRect();
      const menuRect = menuEl.getBoundingClientRect();
      // Lógica de posicionamiento simplificada
      menuEl.style.top = rect.bottom + 4 + 'px';
      menuEl.style.left = rect.left + 'px';
    }

    function handleOutsideClick(e) {
      if (!container.contains(e.target) && (!menuEl || !menuEl.contains(e.target))) hide();
    }

    function handleKeydown(e) {
      if (e.key === 'Escape') hide();
    }

    triggerEl.addEventListener('click', (e) => { e.stopPropagation(); if (menuEl) hide(); else show(); });
    triggerEl.addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); else if (e.key === 'ArrowDown' || e.key === 'Enter') { e.preventDefault(); show(); } });

    document.addEventListener('click', (e) => { if (menuEl && !container.contains(e.target)) hide(); });

    return { container, show, hide };
  };

  // ========================================
  // SPINNER / LOADING
  // ========================================
  ds.Spinner = function({ size = 'md', label = 'Cargando...' }) {
    const sizeClasses = {
      sm: 'ds-spinner--sm',
      md: 'ds-spinner--md',
      lg: 'ds-spinner--lg'
    };

    return ds.createElement('div', { class: ['ds-spinner', sizeClasses[size] || sizeClasses.md].join(' '), role: 'status', 'aria-label': label }, [
      ds.createElement('span', { class: 'ds-spinner__track' }),
      ds.createElement('span', { class: 'ds-spinner__indicator' }),
      ds.createElement('span', { class: 'sr-only' }, [ds.escapeHtml(label)])
    ]);
  };

  // ========================================
  // PROGRESS BAR
  // ========================================
  ds.Progress = function({ value = 0, max = 100, variant = 'primary', size = 'md', showLabel = false, animated = false, striped = false }) {
    const percentage = Math.max(0, Math.min(100, (value / max) * 100));
    const sizeClasses = {
      sm: 'ds-progress--sm',
      md: 'ds-progress--md',
      lg: 'ds-progress--lg'
    };
    const variantClasses = {
      primary: 'ds-progress--primary',
      success: 'ds-progress--success',
      warning: 'ds-progress--warning',
      error: 'ds-progress--error'
    };

    const wrapper = ds.createElement('div', { class: ['ds-progress', sizeClasses[size] || sizeClasses.md, variantClasses[variant] || variantClasses.primary, animated ? 'ds-progress--animated' : '', striped ? 'ds-progress--striped' : ''].filter(Boolean).join(' '), role: 'progressbar', 'aria-valuenow': percentage, 'aria-valuemin': 0, 'aria-valuemax': 100 });

    const bar = ds.createElement('div', { class: 'ds-progress__bar', style: { width: percentage + '%' } });
    if (showLabel) bar.textContent = Math.round(percentage) + '%';
    wrapper.appendChild(bar);

    return wrapper;
  };

  // ========================================
  // SKELETON
  // ========================================
  ds.Skeleton = function({ variant = 'text', width = '100%', height, count = 1 }) {
    const wrapper = ds.createElement('div', { class: 'ds-skeleton-wrapper' });
    for (let i = 0; i < count; i++) {
      const skeleton = ds.createElement('div', { class: ['ds-skeleton', 'ds-skeleton--' + variant].join(' ') + (width ? '' : ''), style: { width, height } });
      wrapper.appendChild(skeleton);
    }
    return wrapper;
  };

  // ========================================
  // EXPORTS
  // ========================================
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = ds;
  }
})();

// ========================================
// CSS PARA COMPONENTES (inyectado dinámicamente)
// ========================================
(function injectComponentStyles() {
  const style = document.createElement('style');
  style.textContent = `
/* ========================================
 * BUTTON
 * ======================================== */
.ds-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  font-family: var(--font-family-sans);
  font-weight: var(--font-weight-medium);
  border: none;
  border-radius: var(--radius-lg);
  cursor: pointer;
  transition: all var(--transition-fast);
  white-space: nowrap;
  text-decoration: none;
}
.ds-btn:focus-visible { outline: none; box-shadow: var(--shadow-focus); }
.ds-btn--disabled { opacity: 0.5; cursor: not-allowed; pointer-events: none; }
.ds-btn--full { width: 100%; }
.ds-btn__spinner { width: 1em; height: 1em; border: 2px solid currentColor; border-right-color: transparent; border-radius: 50%; animation: ds-spin 0.6s linear infinite; }
@keyframes ds-spin { to { transform: rotate(360deg); } }

/* Variants */
.ds-btn--primary { background: var(--bg-brand); color: var(--text-inverse); }
.ds-btn--primary:hover:not(.ds-btn--disabled) { background: var(--bg-brand-hover); }
.ds-btn--secondary { background: var(--surface-2); color: var(--text-primary); border: 1px solid var(--border-medium); }
.ds-btn--secondary:hover:not(.ds-btn--disabled) { background: var(--surface-hover); }
.ds-btn--outline { background: transparent; color: var(--text-brand); border: 1px solid var(--border-focus); }
.ds-btn--outline:hover:not(.ds-btn--disabled) { background: var(--bg-brand-light); }
.ds-btn--ghost { background: transparent; color: var(--text-primary); }
.ds-btn--ghost:hover:not(.ds-btn--disabled) { background: var(--surface-hover); }
.ds-btn--danger { background: var(--color-error-500); color: var(--text-inverse); }
.ds-btn--danger:hover:not(.ds-btn--disabled) { background: var(--color-error-600); }
.ds-btn--success { background: var(--color-success-500); color: var(--text-inverse); }
.ds-btn--success:hover:not(.ds-btn--disabled) { background: var(--color-success-600); }

/* Sizes */
.ds-btn--xs { padding: var(--space-1) var(--space-2); font-size: var(--font-size-xs); gap: var(--space-1); }
.ds-btn--sm { padding: var(--space-1) var(--space-3); font-size: var(--font-size-sm); }
.ds-btn--md { padding: var(--space-2) var(--space-4); font-size: var(--font-size-base); }
.ds-btn--lg { padding: var(--space-3) var(--space-5); font-size: var(--font-size-lg); }
.ds-btn--xl { padding: var(--space-4) var(--space-6); font-size: var(--font-size-xl); }

/* ========================================
 * INPUT WRAPPER
 * ======================================== */
.ds-input-wrapper { display: flex; flex-direction: column; gap: var(--space-1); width: 100%; }
.ds-input-wrapper--full { width: 100%; }
.ds-input__label { font-size: var(--font-size-sm); font-weight: var(--font-weight-medium); color: var(--text-primary); display: flex; align-items: center; gap: var(--space-1); }
.ds-input__required { color: var(--color-error-500); }
.ds-input__group { position: relative; display: flex; align-items: center; }
.ds-input__icon { position: absolute; display: flex; align-items: center; justify-content: center; color: var(--text-tertiary); pointer-events: none; padding: 0 var(--space-3); }
.ds-input__icon--left { left: 0; }
.ds-input__icon--right { right: 0; }
.ds-input { width: 100%; padding: var(--space-2) var(--space-3); font-family: inherit; font-size: var(--font-size-base); line-height: var(--line-height-normal); color: var(--text-primary); background: var(--surface-1); border: 1px solid var(--border-medium); border-radius: var(--radius-lg); transition: all var(--transition-fast); }
.ds-input::placeholder { color: var(--text-placeholder); }
.ds-input:hover:not(:disabled) { border-color: var(--border-strong); }
.ds-input:focus { outline: none; border-color: var(--border-focus); box-shadow: var(--shadow-focus); }
.ds-input:disabled { background: var(--surface-2); color: var(--text-disabled); cursor: not-allowed; }
.ds-input__icon--left ~ .ds-input { padding-left: var(--space-10); }
.ds-input__icon--right ~ .ds-input { padding-right: var(--space-10); }
.ds-input__error { margin: 0; font-size: var(--font-size-xs); color: var(--text-error); display: flex; align-items: center; gap: var(--space-1); }
.ds-input__hint { margin: 0; font-size: var(--font-size-xs); color: var(--text-tertiary); }
.ds-input-wrapper--error .ds-input { border-color: var(--border-error); }
.ds-input-wrapper--error .ds-input:focus { box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.2); }
.ds-input-wrapper--disabled .ds-input { background: var(--surface-2); color: var(--text-disabled); }

/* Textarea */
.ds-textarea { width: 100%; min-height: 100px; padding: var(--space-2) var(--space-3); font-family: inherit; font-size: var(--font-size-base); line-height: var(--line-height-normal); color: var(--text-primary); background: var(--surface-1); border: 1px solid var(--border-medium); border-radius: var(--radius-lg); resize: vertical; transition: all var(--transition-fast); }
.ds-textarea:focus { outline: none; border-color: var(--border-focus); box-shadow: var(--shadow-focus); }

/* Select */
.ds-select { width: 100%; padding: var(--space-2) var(--space-3); font-family: inherit; font-size: var(--font-size-base); line-height: var(--line-height-normal); color: var(--text-primary); background: var(--surface-1); border: 1px solid var(--border-medium); border-radius: var(--radius-lg); appearance: none; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23737373' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: right var(--space-3) center; padding-right: var(--space-10); transition: all var(--transition-fast); }
.ds-select:focus { outline: none; border-color: var(--border-focus); box-shadow: var(--shadow-focus); }

/* Checkbox */
.ds-checkbox-wrapper { display: inline-flex; align-items: flex-start; gap: var(--space-2); cursor: pointer; }
.ds-checkbox-wrapper--disabled { opacity: 0.5; cursor: not-allowed; }
.ds-checkbox { position: absolute; opacity: 0; pointer-events: none; }
.ds-checkbox__box { width: 18px; height: 18px; border: 2px solid var(--border-medium); border-radius: var(--radius-sm); background: var(--surface-1); display: flex; align-items: center; justify-content: center; transition: all var(--transition-fast); flex-shrink: 0; }
.ds-checkbox:checked + .ds-checkbox__box { background: var(--bg-brand); border-color: var(--bg-brand); }
.ds-checkbox__box::after { content: ''; width: 5px; height: 10px; border: solid var(--text-inverse); border-width: 0 2px 2px 0; transform: rotate(45deg) scale(0); transition: transform var(--transition-fast); }
.ds-checkbox:checked + .ds-checkbox__box::after { transform: rotate(45deg) scale(1); }
.ds-checkbox:indeterminate + .ds-checkbox__box { background: var(--bg-brand); border-color: var(--bg-brand); }
.ds-checkbox:indeterminate + .ds-checkbox__box::after { content: ''; width: 10px; height: 2px; background: var(--text-inverse); border: none; transform: none; }
.ds-checkbox:focus-visible + .ds-checkbox__box { box-shadow: var(--shadow-focus); }
.ds-checkbox__label { font-size: var(--font-size-base); color: var(--text-primary); user-select: none; }

/* Radio */
.ds-radio-wrapper { display: inline-flex; align-items: center; gap: var(--space-2); cursor: pointer; }
.ds-radio-wrapper--disabled { opacity: 0.5; cursor: not-allowed; }
.ds-radio { position: absolute; opacity: 0; pointer-events: none; }
.ds-radio__box { width: 18px; height: 18px; border: 2px solid var(--border-medium); border-radius: var(--radius-full); background: var(--surface-1); display: flex; align-items: center; justify-content: center; transition: all var(--transition-fast); flex-shrink: 0; }
.ds-radio__box::after { content: ''; width: 8px; height: 8px; border-radius: 50%; background: var(--bg-brand); transform: scale(0); transition: transform var(--transition-fast); }
.ds-radio:checked + .ds-radio__box { border-color: var(--bg-brand); }
.ds-radio:checked + .ds-radio__box::after { transform: scale(1); }
.ds-radio:focus-visible + .ds-radio__box { box-shadow: var(--shadow-focus); }
.ds-radio__label { font-size: var(--font-size-base); color: var(--text-primary); user-select: none; }

/* Radio Group */
.ds-radio-group { border: none; padding: 0; margin: 0; }
.ds-radio-group__legend { font-size: var(--font-size-sm); font-weight: var(--font-weight-medium); color: var(--text-primary); margin-bottom: var(--space-2); display: flex; align-items: center; gap: var(--space-1); }
.ds-radio-group__options { display: flex; flex-direction: column; gap: var(--space-2); }

/* ========================================
 * CARD
 * ======================================== */
.ds-card { display: flex; flex-direction: column; background: var(--surface-1); border-radius: var(--radius-xl); transition: box-shadow var(--transition-normal); }
.ds-card--default { box-shadow: var(--shadow-sm); border: 1px solid var(--border-light); }
.ds-card--outlined { box-shadow: none; border: 1px solid var(--border-medium); }
.ds-card--elevated { box-shadow: var(--shadow-lg); border: none; }
.ds-card--filled { background: var(--surface-2); box-shadow: none; border: none; }
.ds-card--no-padding { padding: 0; }
.ds-card--padding-sm { padding: var(--space-4); }
.ds-card--padding-md { padding: var(--space-6); }
.ds-card--padding-lg { padding: var(--space-8); }
.ds-card__header { display: flex; align-items: center; justify-content: space-between; padding-bottom: var(--space-4); border-bottom: 1px solid var(--border-light); margin-bottom: var(--space-4); }
.ds-card__title { font-size: var(--font-size-lg); font-weight: var(--font-weight-semibold); color: var(--text-primary); }
.ds-card__action { display: flex; gap: var(--space-2); }
.ds-card__body { flex: 1; }
.ds-card__footer { display: flex; align-items: center; justify-content: flex-end; gap: var(--space-2); padding-top: var(--space-4); border-top: 1px solid var(--border-light); margin-top: var(--space-4); }

/* ========================================
 * BADGE
 * ======================================== */
.ds-badge { display: inline-flex; align-items: center; gap: var(--space-1); font-size: var(--font-size-xs); font-weight: var(--font-weight-medium); border-radius: var(--radius-full); padding: var(--space-1) var(--space-2); white-space: nowrap; }
.ds-badge__dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.ds-badge__remove { display: flex; align-items: center; justify-content: center; width: 16px; height: 16px; border: none; background: transparent; color: inherit; border-radius: 50%; cursor: pointer; font-size: 14px; line-height: 1; opacity: 0.7; }
.ds-badge__remove:hover { opacity: 1; background: rgba(0,0,0,0.1); }
.ds-badge--sm { padding: var(--space-1) var(--space-2); font-size: 10px; }
.ds-badge--md { padding: var(--space-1) var(--space-2); font-size: var(--font-size-xs); }
.ds-badge--lg { padding: var(--space-1) var(--space-3); font-size: var(--font-size-sm); }
.ds-badge--neutral { background: var(--color-neutral-100); color: var(--color-neutral-700); }
.ds-badge--primary { background: var(--color-primary-100); color: var(--color-primary-700); }
.ds-badge--success { background: var(--color-success-100); color: var(--color-success-700); }
.ds-badge--warning { background: var(--color-warning-100); color: var(--color-warning-700); }
.ds-badge--error { background: var(--color-error-100); color: var(--color-error-700); }
.ds-badge--info { background: var(--color-info-100); color: var(--color-info-700); }
@media (prefers-color-scheme: dark) {
  .ds-badge--neutral { background: var(--color-neutral-800); color: var(--color-neutral-300); }
  .ds-badge--primary { background: var(--color-primary-900); color: var(--color-primary-300); }
  .ds-badge--success { background: rgba(34, 197, 94, 0.2); color: var(--color-success-300); }
  .ds-badge--warning { background: rgba(245, 158, 11, 0.2); color: var(--color-warning-300); }
  .ds-badge--error { background: rgba(239, 68, 68, 0.2); color: var(--color-error-300); }
  .ds-badge--info { background: rgba(59, 130, 246, 0.2); color: var(--color-info-300); }
}

/* ========================================
 * AVATAR
 * ======================================== */
.ds-avatar { position: relative; display: inline-flex; align-items: center; justify-content: center; overflow: hidden; background: var(--surface-2); flex-shrink: 0; }
.ds-avatar__img { width: 100%; height: 100%; object-fit: cover; }
.ds-avatar__fallback { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; font-weight: var(--font-weight-semibold); color: var(--text-tertiary); background: var(--surface-3); font-size: var(--font-size-base); }
.ds-avatar__status { position: absolute; bottom: 0; right: 0; width: 25%; height: 25%; border: 2px solid var(--bg-primary); border-radius: 50%; }
.ds-avatar__status--online { background: var(--color-success-500); }
.ds-avatar__status--offline { background: var(--color-neutral-400); }
.ds-avatar__status--busy { background: var(--color-error-500); }
.ds-avatar__status--away { background: var(--color-warning-500); }
.ds-avatar--xs { width: 24px; height: 24px; font-size: 10px; }
.ds-avatar--sm { width: 32px; height: 32px; font-size: var(--font-size-xs); }
.ds-avatar--md { width: 40px; height: 40px; font-size: var(--font-size-sm); }
.ds-avatar--lg { width: 56px; height: 56px; font-size: var(--font-size-base); }
.ds-avatar--xl { width: 72px; height: 72px; font-size: var(--font-size-lg); }
.ds-avatar--circle { border-radius: 50%; }
.ds-avatar--square { border-radius: var(--radius-lg); }

/* ========================================
 * TOAST
 * ======================================== */
.ds-toast-container { position: fixed; top: var(--space-4); right: var(--space-4); z-index: var(--z-index-toast); display: flex; flex-direction: column; gap: var(--space-2); max-width: 400px; pointer-events: none; }
.ds-toast { display: flex; align-items: flex-start; gap: var(--space-3); padding: var(--space-4); background: var(--surface-1); border: 1px solid var(--border-light); border-radius: var(--radius-xl); box-shadow: var(--shadow-lg); pointer-events: auto; transform: translateX(120%); opacity: 0; transition: all var(--transition-normal); min-width: 300px; max-width: 100%; }
.ds-toast--visible { transform: translateX(0); opacity: 1; }
.ds-toast__icon { flex-shrink: 0; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; }
.ds-toast--info .ds-toast__icon { color: var(--color-info-500); }
.ds-toast--success .ds-toast__icon { color: var(--color-success-500); }
.ds-toast--warning .ds-toast__icon { color: var(--color-warning-500); }
.ds-toast--error .ds-toast__icon { color: var(--color-error-500); }
.ds-toast__content { flex: 1; min-width: 0; }
.ds-toast__title { margin: 0 0 var(--space-1); font-size: var(--font-size-sm); font-weight: var(--font-weight-semibold); color: var(--text-primary); }
.ds-toast__message { margin: 0; font-size: var(--font-size-sm); color: var(--text-secondary); line-height: var(--line-height-normal); }
.ds-toast__action { flex-shrink: 0; margin-top: var(--space-1); }
.ds-toast__close { flex-shrink: 0; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; background: transparent; border: none; color: var(--text-tertiary); cursor: pointer; border-radius: var(--radius-md); font-size: 18px; line-height: 1; opacity: 0.6; }
.ds-toast__close:hover { opacity: 1; background: var(--surface-2); }
.ds-toast--info { border-left: 4px solid var(--color-info-500); }
.ds-toast--success { border-left: 4px solid var(--color-success-500); }
.ds-toast--warning { border-left: 4px solid var(--color-warning-500); }
.ds-toast--error { border-left: 4px solid var(--color-error-500); }

/* ========================================
 * MODAL
 * ======================================== */
.ds-modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; padding: var(--space-4); z-index: var(--z-index-modal-backdrop); opacity: 0; visibility: hidden; transition: all var(--transition-normal); }
.ds-modal-overlay--visible { opacity: 1; visibility: visible; }
.ds-modal { background: var(--surface-1); border-radius: var(--radius-xl); box-shadow: var(--shadow-xl); max-height: 90vh; overflow: hidden; display: flex; flex-direction: column; transform: scale(0.95); opacity: 0; transition: all var(--transition-normal); }
.ds-modal-overlay--visible .ds-modal { transform: scale(1); opacity: 1; }
.ds-modal--sm { width: 100%; max-width: 400px; }
.ds-modal--md { width: 100%; max-width: 560px; }
.ds-modal--lg { width: 100%; max-width: 720px; }
.ds-modal--xl { width: 100%; max-width: 960px; }
.ds-modal--full { width: 100%; max-width: 100%; height: 100%; max-height: 100%; }
.ds-modal__header { display: flex; align-items: center; justify-content: space-between; padding: var(--space-4) var(--space-6); border-bottom: 1px solid var(--border-light); }
.ds-modal__title { margin: 0; font-size: var(--font-size-lg); font-weight: var(--font-weight-semibold); color: var(--text-primary); }
.ds-modal__close { width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; background: transparent; border: none; color: var(--text-tertiary); cursor: pointer; border-radius: var(--radius-md); font-size: 20px; line-height: 1; }
.ds-modal__close:hover { background: var(--surface-2); color: var(--text-primary); }
.ds-modal__body { padding: var(--space-6); overflow-y: auto; }
.ds-modal__footer { display: flex; justify-content: flex-end; gap: var(--space-2); padding: var(--space-4) var(--space-6); border-top: 1px solid var(--border-light); }
.ds-modal__confirm-message { margin: 0; color: var(--text-secondary); }

/* ========================================
 * TABLE
 * ======================================== */
.ds-table-wrapper { overflow-x: auto; border: 1px solid var(--border-light); border-radius: var(--radius-lg); background: var(--surface-1); }
.ds-table { width: 100%; border-collapse: collapse; font-size: var(--font-size-sm); }
.ds-table__th { padding: var(--space-3) var(--space-4); text-align: left; font-weight: var(--font-weight-semibold); color: var(--text-secondary); background: var(--surface-2); border-bottom: 1px solid var(--border-light); white-space: nowrap; user-select: none; }
.ds-table__th--center { text-align: center; }
.ds-table__th--right { text-align: right; }
.ds-table__sort { display: flex; align-items: center; gap: var(--space-1); background: transparent; border: none; color: inherit; font: inherit; cursor: pointer; padding: 0; }
.ds-table__td { padding: var(--space-3) var(--space-4); color: var(--text-primary); border-bottom: 1px solid var(--border-light); }
.ds-table__td--center { text-align: center; }
.ds-table__td--right { text-align: right; }
.ds-table__tr:hover { background: var(--surface-hover); }
.ds-table__tr--clickable { cursor: pointer; }
.ds-table__empty { text-align: center; padding: var(--space-10); color: var(--text-tertiary); }
.ds-table__loading { display: flex; align-items: center; justify-content: center; padding: var(--space-10); }
.ds-table__tr--select, .ds-table__th--select { width: 40px; text-align: center; }

/* ========================================
 * TABS
 * ======================================== */
.ds-tabs__list { display: flex; gap: var(--space-1); border-bottom: 2px solid var(--border-light); margin-bottom: var(--space-4); }
.ds-tabs__tab { padding: var(--space-2) var(--space-4); font-size: var(--font-size-sm); font-weight: var(--font-weight-medium); color: var(--text-tertiary); background: transparent; border: none; border-bottom: 2px solid transparent; cursor: pointer; transition: all var(--transition-fast); margin-bottom: -2px; }
.ds-tabs__tab:hover { color: var(--text-primary); }
.ds-tabs__tab--active { color: var(--text-brand); border-bottom-color: var(--bg-brand); }
.ds-tabs__panel { animation: ds-fade-in var(--transition-fast); }
@keyframes ds-fade-in { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }

/* ========================================
 * ACCORDION
 * ======================================== */
.ds-accordion { display: flex; flex-direction: column; gap: var(--space-2); }
.ds-accordion__item { border: 1px solid var(--border-light); border-radius: var(--radius-lg); overflow: hidden; background: var(--surface-1); }
.ds-accordion__header { width: 100%; display: flex; align-items: center; justify-content: space-between; padding: var(--space-4); background: transparent; border: none; text-align: left; cursor: pointer; font: inherit; color: var(--text-primary); font-size: var(--font-size-base); font-weight: var(--font-weight-medium); }
.ds-accordion__icon { width: 20px; height: 20px; flex-shrink: 0; color: var(--text-tertiary); transition: transform var(--transition-fast); }
.ds-accordion__item--open .ds-accordion__icon { transform: rotate(180deg); }
.ds-accordion__content { padding: 0 var(--space-4) var(--space-4); color: var(--text-secondary); line-height: var(--line-height-relaxed); overflow: hidden; }

/* ========================================
 * TOOLTIP
 * ======================================== */
.ds-tooltip { position: fixed; z-index: var(--z-index-tooltip); pointer-events: none; font-size: var(--font-size-xs); max-width: 280px; }
.ds-tooltip__content { background: var(--color-neutral-900); color: var(--color-neutral-50); padding: var(--space-2) var(--space-3); border-radius: var(--radius-lg); font-weight: var(--font-weight-medium); box-shadow: var(--shadow-lg); }
.ds-tooltip__arrow { position: absolute; width: 8px; height: 8px; background: var(--color-neutral-900); transform: rotate(45deg); }
.ds-tooltip--top .ds-tooltip__arrow { bottom: -4px; left: 50%; transform: translateX(-50%) rotate(45deg); }
.ds-tooltip--bottom .ds-tooltip__arrow { top: -4px; left: 50%; transform: translateX(-50%) rotate(45deg); }
.ds-tooltip--left .ds-tooltip__arrow { right: -4px; top: 50%; transform: translateY(-50%) rotate(45deg); }
.ds-tooltip--right .ds-tooltip__arrow { left: -4px; top: 50%; transform: translateY(-50%) rotate(45deg); }
.ds-tooltip--visible { opacity: 1; transform: translateY(0); }

/* ========================================
 * DROPDOWN
 * ======================================== */
.ds-dropdown { position: relative; display: inline-flex; }
.ds-dropdown__menu { position: absolute; top: 100%; margin-top: var(--space-1); min-width: 200px; background: var(--surface-1); border: 1px solid var(--border-light); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); padding: var(--space-2); opacity: 0; visibility: hidden; transform: translateY(-8px); transition: all var(--transition-fast); z-index: var(--z-index-dropdown); }
.ds-dropdown__menu--visible { opacity: 1; visibility: visible; transform: translateY(0); }
.ds-dropdown__menu--bottom { top: 100%; }
.ds-dropdown__menu--top { bottom: 100%; margin-top: 0; margin-bottom: var(--space-1); }
.ds-dropdown__menu--left { right: 0; left: auto; }
.ds-dropdown__menu--right { left: 0; right: auto; }
.ds-dropdown__item { width: 100%; display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); padding: var(--space-2) var(--space-3); font: inherit; color: var(--text-primary); background: transparent; border: none; border-radius: var(--radius-md); cursor: pointer; text-align: left; transition: background var(--transition-fast); }
.ds-dropdown__item:hover:not(.ds-dropdown__item--disabled) { background: var(--surface-hover); }
.ds-dropdown__item--disabled { color: var(--text-disabled); cursor: not-allowed; }
.ds-dropdown__shortcut { color: var(--text-tertiary); font-size: var(--font-size-xs); }
.ds-dropdown__divider { border: none; border-top: 1px solid var(--border-light); margin: var(--space-2) 0; }

/* ========================================
 * SPINNER
 * ======================================== */
.ds-spinner { display: inline-flex; align-items: center; justify-content: center; }
.ds-spinner__track { width: 100%; height: 100%; border: 2px solid var(--border-light); border-radius: 50%; }
.ds-spinner__indicator { position: absolute; width: 100%; height: 100%; border: 2px solid var(--bg-brand); border-right-color: transparent; border-radius: 50%; animation: ds-spin 0.6s linear infinite; }
.ds-spinner--sm { width: 16px; height: 16px; }
.ds-spinner--md { width: 24px; height: 24px; }
.ds-spinner--lg { width: 32px; height: 32px; }

/* ========================================
 * PROGRESS
 * ======================================== */
.ds-progress { width: 100%; height: 8px; background: var(--surface-2); border-radius: var(--radius-full); overflow: hidden; }
.ds-progress--sm { height: 4px; }
.ds-progress--lg { height: 12px; }
.ds-progress__bar { height: 100%; border-radius: var(--radius-full); background: var(--bg-brand); transition: width var(--transition-normal); width: 0%; }
.ds-progress__bar:only-child { display: flex; align-items: center; justify-content: flex-end; padding-right: var(--space-2); font-size: var(--font-size-xs); color: var(--text-inverse); font-weight: var(--font-weight-medium); }
.ds-progress--primary .ds-progress__bar { background: var(--bg-brand); }
.ds-progress--success .ds-progress__bar { background: var(--color-success-500); }
.ds-progress--warning .ds-progress__bar { background: var(--color-warning-500); }
.ds-progress--error .ds-progress__bar { background: var(--color-error-500); }
.ds-progress--animated .ds-progress__bar { animation: ds-progress-pulse 1.5s ease-in-out infinite; }
@keyframes ds-progress-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.6; } }
.ds-progress--striped .ds-progress__bar { background-image: linear-gradient(45deg, rgba(255,255,255,0.15) 25%, transparent 25%, transparent 50%, rgba(255,255,255,0.15) 50%, rgba(255,255,255,0.15) 75%, transparent 75%, transparent); background-size: 1rem 1rem; animation: ds-progress-stripe 1s linear infinite; }
@keyframes ds-progress-stripe { to { background-position: 1rem 0; } }

/* ========================================
 * SKELETON
 * ======================================== */
.ds-skeleton { background: linear-gradient(90deg, var(--surface-2) 25%, var(--surface-3) 50%, var(--surface-2) 75%); background-size: 200% 100%; animation: ds-shimmer 1.5s infinite; border-radius: var(--radius-md); }
.ds-skeleton--text { height: 1rem; width: 100%; }
.ds-skeleton--circle { border-radius: 50%; }
.ds-skeleton--rect { border-radius: var(--radius-lg); }
@keyframes ds-shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }

/* ========================================
 * UTILIDADES
 * ======================================== */
.sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
`;

  document.head.appendChild(style);
})();