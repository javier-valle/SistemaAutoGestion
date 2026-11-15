/**
 * Push Notifications Client - Autogestión Portal
 * Maneja suscripción, permisos y UI de notificaciones push
 */

(function() {
  'use strict';

  const PushNotifications = {
    isSupported: false,
    isSubscribed: false,
    subscription: null,
    vapidPublicKey: null,
    swRegistration: null,

    elements: {
      btnSubscribe: null,
      btnUnsubscribe: null,
      statusText: null,
      permissionStatus: null
    },

    async init(options = {}) {
      this.vapidPublicKey = options.vapidPublicKey || 'BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFgDzkrxZJjSgSnfckjBJuBkr3qBUYIHBQFLXYp5Nksh8U';
      
      this.isSupported = 'serviceWorker' in navigator && 'PushManager' in window;
      
      if (!this.isSupported) {
        console.warn('[Push] Push notifications not supported');
        this.updateUI('unsupported');
        return false;
      }

      try {
        this.swRegistration = await navigator.serviceWorker.ready;
        console.log('[Push] SW ready');
      } catch (error) {
        console.error('[Push] SW not ready:', error);
        this.updateUI('error');
        return false;
      }

      await this.checkSubscription();
      
      this.bindUIElements();
      
      return true;
    },

    async checkSubscription() {
      try {
        this.subscription = await this.swRegistration.pushManager.getSubscription();
        this.isSubscribed = !!this.subscription;
        this.updateUI(this.isSubscribed ? 'subscribed' : 'unsubscribed');
      } catch (error) {
        console.error('[Push] Error checking subscription:', error);
        this.updateUI('error');
      }
    },

    bindUIElements() {
      this.elements.btnSubscribe = document.getElementById('push-subscribe-btn');
      this.elements.btnUnsubscribe = document.getElementById('push-unsubscribe-btn');
      this.elements.statusText = document.getElementById('push-status-text');
      this.elements.permissionStatus = document.getElementById('push-permission-status');

      if (this.elements.btnSubscribe) {
        this.elements.btnSubscribe.addEventListener('click', () => this.subscribe());
      }
      if (this.elements.btnUnsubscribe) {
        this.elements.btnUnsubscribe.addEventListener('click', () => this.unsubscribe());
      }
    },

    async subscribe() {
      if (!this.isSupported) {
        this.showToast('error', 'No soportado', 'Push notifications no soportado en este navegador');
        return;
      }

      if (this.isSubscribed) {
        this.showToast('info', 'Ya suscrito', 'Ya estás suscrito a notificaciones');
        return;
      }

      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        this.showToast('warning', 'Permiso denegado', 'Se necesita permiso para recibir notificaciones');
        this.updateUI('denied');
        return;
      }

      try {
        this.setButtonsLoading(true);

        const subscription = await this.swRegistration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: this.urlBase64ToUint8Array(this.vapidPublicKey)
        });

        await this.sendSubscriptionToServer(subscription);

        this.subscription = subscription;
        this.isSubscribed = true;
        this.updateUI('subscribed');
        this.showToast('success', '¡Suscrito!', 'Recibirás notificaciones push');

      } catch (error) {
        console.error('[Push] Error suscribiendo:', error);
        this.showToast('error', 'Error', 'No se pudo suscribir: ' + error.message);
        this.updateUI('error');
      } finally {
        this.setButtonsLoading(false);
      }
    },

    async unsubscribe() {
      if (!this.subscription) {
        this.showToast('info', 'No suscrito', 'No hay suscripción activa');
        return;
      }

      try {
        this.setButtonsLoading(true);

        await this.subscription.unsubscribe();
        
        await fetch('/api/portal/push/unsubscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ endpoint: this.subscription.endpoint })
        }).catch(err => console.warn('[Push] Error notificando servidor:', err));

        this.subscription = null;
        this.isSubscribed = false;
        this.updateUI('unsubscribed');
        this.showToast('success', 'Desuscrito', 'Ya no recibirás notificaciones push');

      } catch (error) {
        console.error('[Push] Error desuscribiendo:', error);
        this.showToast('error', 'Error', 'No se pudo desuscribir: ' + error.message);
      } finally {
        this.setButtonsLoading(false);
      }
    },

    async sendSubscriptionToServer(subscription) {
      try {
        const response = await fetch('/api/portal/push/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(subscription.toJSON())
        });

        if (!response.ok) {
          const error = await response.json().catch(() => ({}));
          throw new Error(error.message || 'Error del servidor');
        }

        return response.json();
      } catch (error) {
        console.error('[Push] Error enviando al servidor:', error);
        throw error;
      }
    },

    updateUI(state) {
      const { btnSubscribe, btnUnsubscribe, statusText, permissionStatus } = this.elements;

      if (btnSubscribe) {
        btnSubscribe.style.display = (state === 'subscribed' || state === 'loading') ? 'none' : 'inline-flex';
        btnSubscribe.disabled = state === 'loading' || state === 'subscribed';
      }
      if (btnUnsubscribe) {
        btnUnsubscribe.style.display = state === 'subscribed' ? 'inline-flex' : 'none';
        btnUnsubscribe.disabled = state === 'loading';
      }

      if (statusText) {
        const texts = {
          unsupported: '❌ Push notifications no soportado',
          denied: '🔔 Permiso denegado - habilita en configuración del navegador',
          unsubscribed: '🔕 No suscrito a notificaciones',
          subscribed: '✅ Suscrito a notificaciones push',
          loading: '⏳ Procesando...',
          error: '❌ Error - revisa la consola'
        };
        statusText.textContent = texts[state] || texts.unsubscribed;
        statusText.className = 'push-status-text push-status--' + state;
      }

      if (permissionStatus) {
        const permission = Notification.permission;
        const texts = {
          default: '🔔 Permiso pendiente - click en "Suscribirme" para permitir',
          granted: '✅ Permiso concedido',
          denied: '🚫 Permiso denegado - cambia en configuración del navegador'
        };
        permissionStatus.textContent = texts[permission] || texts.default;
        permissionStatus.className = 'push-permission push-permission--' + permission;
      }

      const container = document.getElementById('push-notifications-container');
      if (container) {
        container.style.display = this.isSupported ? 'block' : 'none';
      }
    },

    setButtonsLoading(loading) {
      const { btnSubscribe, btnUnsubscribe } = this.elements;
      if (btnSubscribe) {
        btnSubscribe.disabled = loading;
        btnSubscribe.textContent = loading ? '⏳ Suscribiendo...' : '🔔 Suscribirme';
      }
      if (btnUnsubscribe) {
        btnUnsubscribe.disabled = loading;
        btnUnsubscribe.textContent = loading ? '⏳ Desuscribiendo...' : '🔕 Desuscribirme';
      }
      if (loading) this.updateUI('loading');
    },

    showToast(type, title, message) {
      if (window.DS && window.DS.Toast) {
        window.DS.Toast[type]({ title, message });
      } else {
        console.log(`[Push Toast] ${type}: ${title} - ${message}`);
      }
    },

    urlBase64ToUint8Array(base64String) {
      const padding = '='.repeat((4 - base64String.length % 4) % 4);
      const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
      const rawData = atob(base64);
      const outputArray = new Uint8Array(rawData.length);
      for (let i = 0; i < rawData.length; ++i) {
        outputArray[i] = rawData.charCodeAt(i);
      }
      return outputArray;
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('push-notifications-container');
    if (container) {
      const vapidKey = container.dataset.vapidKey || 'BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFgDzkrxZJjSgSnfckjBJuBkr3qBUYIHBQFLXYp5Nksh8U';
      PushNotifications.init({ vapidPublicKey: vapidKey });
    }
  });

  window.PushNotifications = PushNotifications;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = PushNotifications;
  }
})();