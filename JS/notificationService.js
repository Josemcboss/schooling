/**
 * Notification Service
 * Maneja notificaciones en tiempo real y persistentes
 */
class NotificationService {
  constructor() {
    this.socket = null;
    this.notifications = [];
    this.unreadCount = 0;
    this.isConnected = false;
  }

  /**
   * Inicializar servicio de notificaciones
   */
  async initialize() {
    try {
      // Conectar a Socket.io
      this.connectSocket();
      
      // Cargar notificaciones existentes
      await this.loadNotifications();
      
      // Actualizar badge
      this.updateBadgeCount();
      
      // Solicitar permiso para notificaciones del navegador
      if ('Notification' in window && Notification.permission === 'default') {
        await Notification.requestPermission();
      }
    } catch (error) {
      console.error('Error initializing notification service:', error);
    }
  }

  /**
   * Conectar a Socket.io para notificaciones en tiempo real
   */
  connectSocket() {
    if (!window.socketClient) {
      console.error('Socket client not available');
      return;
    }

    // Función para configurar listeners
    const setupListeners = () => {
      if (!window.socketClient.socket) return;
      
      this.socket = window.socketClient.socket;
      
      // Limpiar listeners previos si existen
      this.socket.off('notification:new');
      this.socket.off('notification:read');
      this.socket.off('notification:deleted');

      // Evento: Nueva notificación
      this.socket.on('notification:new', (notification) => {
        this.handleNewNotification(notification);
      });

      // Evento: Notificación marcada como leída
      this.socket.on('notification:read', (notificationId) => {
        this.markAsReadLocally(notificationId);
      });

      // Evento: Notificación eliminada
      this.socket.on('notification:deleted', (notificationId) => {
        this.removeNotificationLocally(notificationId);
      });

      this.isConnected = true;
      console.log('Notification service connected to socket');
    };

    // Si ya está conectado, configurar inmediatamente
    if (window.socketClient.isConnected()) {
      setupListeners();
    }

    // Escuchar eventos de conexión/reconexión del cliente socket
    window.socketClient.on('socket:connected', setupListeners);
    window.socketClient.on('socket:reconnected', setupListeners);
  }

  /**
   * Cargar notificaciones del usuario
   */
  async loadNotifications() {
    try {
      const response = await apiService.get('/notifications');
      this.notifications = response.data || [];
      this.calculateUnreadCount();
      return this.notifications;
    } catch (error) {
      console.error('Error loading notifications:', error);
      return [];
    }
  }

  /**
   * Manejar nueva notificación
   */
  handleNewNotification(notification) {
    // Agregar a lista local
    this.notifications.unshift(notification);
    this.unreadCount++;
    
    // Actualizar UI
    this.updateBadgeCount();
    this.showToast(notification);
    this.addToDropdown(notification);
    
    // Mostrar notificación del navegador
    this.showBrowserNotification(notification);
    
    // Reproducir sonido (opcional)
    this.playNotificationSound();
  }

  /**
   * Mostrar notificación toast
   */
  showToast(notification) {
    const toast = document.createElement('div');
    toast.className = 'notification-toast';
    toast.innerHTML = `
      <div class="toast-icon">
        <i class="material-icons">${this.getNotificationIcon(notification.type)}</i>
      </div>
      <div class="toast-content">
        <h5>${notification.title}</h5>
        <p>${notification.message}</p>
      </div>
      <button class="toast-close" onclick="this.parentElement.remove()">
        <i class="material-icons">close</i>
      </button>
    `;

    // Agregar al DOM
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      document.body.appendChild(container);
    }
    container.appendChild(toast);

    // Auto remover después de 5 segundos
    setTimeout(() => {
      toast.classList.add('fade-out');
      setTimeout(() => toast.remove(), 300);
    }, 5000);

    // Click en toast: navegar si tiene link
    if (notification.link) {
      toast.style.cursor = 'pointer';
      toast.addEventListener('click', () => {
        window.location.href = notification.link;
      });
    }
  }

  /**
   * Mostrar notificación del navegador
   */
  showBrowserNotification(notification) {
    if ('Notification' in window && Notification.permission === 'granted') {
      const browserNotif = new Notification(notification.title, {
        body: notification.message,
        icon: '/Imagenes/logo2.png',
        badge: '/Imagenes/logo2.png',
        tag: notification.id
      });

      browserNotif.onclick = () => {
        window.focus();
        if (notification.link) {
          window.location.href = notification.link;
        }
        browserNotif.close();
      };
    }
  }

  /**
   * Actualizar contador en badge
   */
  updateBadgeCount() {
    const badges = document.querySelectorAll('.notification-badge');
    badges.forEach(badge => {
      if (this.unreadCount > 0) {
        badge.textContent = this.unreadCount > 99 ? '99+' : this.unreadCount;
        badge.style.display = 'inline-block';
      } else {
        badge.style.display = 'none';
      }
    });
  }

  /**
   * Agregar notificación al dropdown
   */
  addToDropdown(notification) {
    const dropdown = document.getElementById('notification-dropdown');
    if (!dropdown) return;

    const item = this.createNotificationItem(notification);
    const emptyMessage = dropdown.querySelector('.empty-notifications');
    
    if (emptyMessage) {
      emptyMessage.remove();
    }
    
    dropdown.insertBefore(item, dropdown.firstChild);
  }

  /**
   * Crear elemento HTML para notificación
   */
  createNotificationItem(notification) {
    const item = document.createElement('div');
    item.className = `notification-item ${notification.read ? '' : 'unread'}`;
    item.dataset.id = notification.id;
    
    item.innerHTML = `
      <div class="notification-icon">
        <i class="material-icons">${this.getNotificationIcon(notification.type)}</i>
      </div>
      <div class="notification-content">
        <h6>${notification.title}</h6>
        <p>${notification.message}</p>
        <span class="notification-time">${formatRelativeTime(notification.createdAt || notification.created_at)}</span>
      </div>
      <div class="notification-actions">
        ${!notification.read ? `
          <button onclick="notificationService.markAsRead('${notification.id}')" title="Marcar como leída">
            <i class="material-icons">done</i>
          </button>
        ` : ''}
        <button onclick="notificationService.deleteNotification('${notification.id}')" title="Eliminar">
          <i class="material-icons">delete</i>
        </button>
      </div>
    `;

    // Click en notificación: navegar al link
    if (notification.link) {
      item.style.cursor = 'pointer';
      item.addEventListener('click', (e) => {
        if (!e.target.closest('.notification-actions')) {
          window.location.href = notification.link;
        }
      });
    }

    return item;
  }

  /**
   * Marcar notificación como leída
   */
  async markAsRead(notificationId) {
    try {
      await apiService.patch(`/notifications/${notificationId}/read`);
      this.markAsReadLocally(notificationId);
    } catch (error) {
      console.error('Error marking notification as read:', error);
      showError('Error al marcar notificación');
    }
  }

  /**
   * Marcar como leída localmente
   */
  markAsReadLocally(notificationId) {
    const notification = this.notifications.find(n => n.id === notificationId);
    if (notification && !notification.read) {
      notification.read = true;
      this.unreadCount--;
      this.updateBadgeCount();
      
      const item = document.querySelector(`.notification-item[data-id="${notificationId}"]`);
      if (item) {
        item.classList.remove('unread');
        const actions = item.querySelector('.notification-actions');
        const readBtn = actions.querySelector('button[onclick*="markAsRead"]');
        if (readBtn) readBtn.remove();
      }
    }
  }

  /**
   * Marcar todas como leídas
   */
  async markAllAsRead() {
    try {
      await apiService.patch('/notifications/mark-all-read');
      
      this.notifications.forEach(n => n.read = true);
      this.unreadCount = 0;
      this.updateBadgeCount();
      
      document.querySelectorAll('.notification-item').forEach(item => {
        item.classList.remove('unread');
      });
      
      showSuccess('Todas las notificaciones marcadas como leídas');
    } catch (error) {
      console.error('Error marking all as read:', error);
      showError('Error al marcar notificaciones');
    }
  }

  /**
   * Eliminar notificación
   */
  async deleteNotification(notificationId) {
    try {
      await apiService.delete(`/notifications/${notificationId}`);
      this.removeNotificationLocally(notificationId);
      showSuccess('Notificación eliminada');
    } catch (error) {
      console.error('Error deleting notification:', error);
      showError('Error al eliminar notificación');
    }
  }

  /**
   * Eliminar notificación localmente
   */
  removeNotificationLocally(notificationId) {
    const index = this.notifications.findIndex(n => n.id === notificationId);
    if (index !== -1) {
      const notification = this.notifications[index];
      if (!notification.read) {
        this.unreadCount--;
        this.updateBadgeCount();
      }
      this.notifications.splice(index, 1);
      
      const item = document.querySelector(`.notification-item[data-id="${notificationId}"]`);
      if (item) item.remove();
    }
  }

  /**
   * Limpiar todas las notificaciones
   */
  async clearAll() {
    if (!confirm('¿Eliminar todas las notificaciones?')) return;
    
    try {
      await apiService.delete('/notifications/clear-all');
      
      this.notifications = [];
      this.unreadCount = 0;
      this.updateBadgeCount();
      
      const dropdown = document.getElementById('notification-dropdown');
      if (dropdown) {
        dropdown.innerHTML = '<p class="empty-notifications">No tienes notificaciones</p>';
      }
      
      showSuccess('Notificaciones eliminadas');
    } catch (error) {
      console.error('Error clearing notifications:', error);
      showError('Error al eliminar notificaciones');
    }
  }

  /**
   * Calcular contador de no leídas
   */
  calculateUnreadCount() {
    this.unreadCount = this.notifications.filter(n => !n.read).length;
  }

  /**
   * Obtener icono según tipo de notificación
   */
  getNotificationIcon(type) {
    const icons = {
      'session': 'event',
      'payment': 'payment',
      'assignment': 'assignment',
      'rating': 'star',
      'message': 'message',
      'system': 'info',
      'reminder': 'notifications',
      'default': 'notifications'
    };
    return icons[type] || icons.default;
  }

  /**
   * Reproducir sonido de notificación
   */
  playNotificationSound() {
    const audio = new Audio('/sounds/notification.mp3');
    audio.volume = 0.3;
    audio.play().catch(err => {
      // Ignorar error si el usuario no ha interactuado con la página
      console.log('Could not play notification sound:', err);
    });
  }

  /**
   * Renderizar lista de notificaciones
   */
  renderNotificationList(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (this.notifications.length === 0) {
      container.innerHTML = '<p class="empty-notifications">No tienes notificaciones</p>';
      return;
    }

    container.innerHTML = '';
    this.notifications.forEach(notification => {
      container.appendChild(this.createNotificationItem(notification));
    });
  }
}

// Crear instancia global
const notificationService = new NotificationService();

// Inicializar cuando el DOM esté listo
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    notificationService.initialize();
  });
} else {
  notificationService.initialize();
}
