/**
 * Cliente Socket.io para comunicación en tiempo real
 * Maneja conexiones WebSocket, chat, notificaciones y videollamadas
 */

class SocketClient {
  constructor() {
    this.socket = null;
    this.connected = false;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.eventHandlers = {};
  }

  /**
   * Obtener la instancia del socket
   */
  getSocket() {
    return this.socket;
  }

  /**
   * Conectar al servidor Socket.io
   */
  connect() {
    if (this.socket && this.connected) {
      console.log('Socket already connected');
      return;
    }

    const token = authService.getToken();
    if (!token) {
      console.warn('No authentication token found - Socket.io will retry when token is available');
      // Intentar reconectar en 2 segundos
      setTimeout(() => this.connect(), 2000);
      return;
    }

    // Conectar con autenticación JWT
    this.socket = io(CONFIG.SOCKET_URL, {
      auth: {
        token: token
      },
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: this.maxReconnectAttempts,
      connectTimeout: 10000,
      transports: ['websocket', 'polling']
    });

    this.setupEventHandlers();
    console.log('Socket.io connecting...');
  }

  /**
   * Configurar manejadores de eventos globales
   */
  setupEventHandlers() {
    // Limpiar listeners anteriores para evitar memory leaks
    if (this.socket && this.socket.removeAllListeners) {
      this.socket.removeAllListeners();
    }
    
    // Evento de conexión exitosa
    this.socket.on('connect', () => {
      this.connected = true;
      this.reconnectAttempts = 0;
      console.log('Socket.io connected:', this.socket.id);
      this.emit('user:online');
      this.trigger('socket:connected', { socketId: this.socket.id });
    });

    // Evento de desconexión
    this.socket.on('disconnect', (reason) => {
      this.connected = false;
      console.log('Socket.io disconnected:', reason);
      this.trigger('socket:disconnected', { reason });
    });

    // Evento de error de conexión
    this.socket.on('connect_error', (error) => {
      console.error('Socket.io connection error:', error);
      this.reconnectAttempts++;
      
      if (this.reconnectAttempts >= this.maxReconnectAttempts) {
        console.error('Max reconnection attempts reached');
        this.trigger('socket:max_reconnect_failed');
      }
    });

    // Evento de reconexión
    this.socket.on('reconnect', (attemptNumber) => {
      console.log('Socket.io reconnected after', attemptNumber, 'attempts');
      this.connected = true;
      this.reconnectAttempts = 0;
      this.trigger('socket:reconnected', { attempts: attemptNumber });
    });

    // === EVENTOS DE MENSAJERÍA ===

    // Nuevo mensaje recibido
    this.socket.on('message:new', (data) => {
      console.log('New message received:', data);
      this.trigger('message:received', data);
      
      // Mostrar notificación del sistema
      if (Notification.permission === 'granted' && document.hidden) {
        new Notification('Nuevo mensaje', {
          body: data.content,
          icon: CONFIG.APP.DEFAULT_AVATAR
        });
      }
    });

    // Notificación de mensaje
    this.socket.on('message:notification', (data) => {
      console.log('Message notification:', data);
      this.trigger('message:notification', data);
    });

    // Mensajes marcados como entregados
    this.socket.on('messages:delivered', (data) => {
      console.log('Messages delivered:', data);
      this.trigger('messages:delivered', data);
    });

    // Confirmación de mensaje enviado
    this.socket.on('message:sent:success', (data) => {
      console.log('Message sent successfully:', data);
      this.trigger('message:sent', data);
    });

    // Error al enviar mensaje
    this.socket.on('message:sent:error', (error) => {
      console.error('Message send error:', error);
      this.trigger('message:error', error);
    });

    // Recibo de lectura
    this.socket.on('message:read:receipt', (data) => {
      console.log('Read receipt received:', data);
      this.trigger('message:read', data);
    });

    // === EVENTOS DE TIPEO ===

    // Usuario está escribiendo
    this.socket.on('typing:start', (data) => {
      console.log('User typing:', data);
      this.trigger('typing:start', data);
    });

    // Usuario dejó de escribir
    this.socket.on('typing:stop', (data) => {
      console.log('User stopped typing:', data);
      this.trigger('typing:stop', data);
    });

    // === EVENTOS DE PRESENCIA ===

    // Usuario en línea
    this.socket.on('user:online', (data) => {
      console.log('User online:', data);
      this.trigger('user:online', data);
    });

    // Usuario fuera de línea
    this.socket.on('user:offline', (data) => {
      console.log('User offline:', data);
      this.trigger('user:offline', data);
    });

    // === EVENTOS DE VIDEOLLAMADAS ===

    // Oferta de llamada recibida
    this.socket.on('call:offer', (data) => {
      console.log('Call offer received:', data);
      this.trigger('call:offer', data);
    });

    // Respuesta de llamada recibida
    this.socket.on('call:answer', (data) => {
      console.log('Call answer received:', data);
      this.trigger('call:answer', data);
    });

    // Candidato ICE recibido
    this.socket.on('call:ice-candidate', (data) => {
      console.log('ICE candidate received:', data);
      this.trigger('call:ice-candidate', data);
    });

    // Llamada finalizada
    this.socket.on('call:end', (data) => {
      console.log('Call ended:', data);
      this.trigger('call:end', data);
    });

    // === EVENTOS DE ERROR ===

    this.socket.on('error', (error) => {
      console.error('Socket error:', error);
      this.trigger('socket:error', error);
    });
  }

  /**
   * Unirse a una conversación
   */
  joinConversation(userId) {
    if (!this.connected) {
      console.error('Socket not connected');
      return;
    }
    this.socket.emit('conversation:join', { userId });
    console.log('Joined conversation with user:', userId);
  }

  /**
   * Salir de una conversación
   */
  leaveConversation(userId) {
    if (!this.connected) return;
    this.socket.emit('conversation:leave', { userId });
    console.log('Left conversation with user:', userId);
  }

  /**
   * Enviar mensaje en tiempo real
   */
  sendMessage(receiverId, content, messageType = 'text', sessionId = null) {
    if (!this.connected) {
      console.error('Socket not connected');
      return;
    }
    
    this.socket.emit('message:send', {
      receiverId,
      content,
      messageType,
      sessionId
    });
  }

  /**
   * Marcar mensaje como leído
   */
  markMessageAsRead(messageId) {
    if (!this.connected) return;
    this.socket.emit('message:read', { messageId });
  }

  /**
   * Marcar todos los mensajes de una conversación como leídos
   */
  markConversationAsRead(userId) {
    if (!this.connected) return;
    this.socket.emit('conversation:read:all', { userId });
  }

  /**
   * Indicar que el usuario está escribiendo
   */
  startTyping(receiverId) {
    if (!this.connected) return;
    this.socket.emit('typing:start', { receiverId });
  }

  /**
   * Indicar que el usuario dejó de escribir
   */
  stopTyping(receiverId) {
    if (!this.connected) return;
    this.socket.emit('typing:stop', { receiverId });
  }

  /**
   * Enviar oferta de videollamada
   */
  sendCallOffer(receiverId, offer, sessionId = null) {
    if (!this.connected) return;
    this.socket.emit('call:offer', { receiverId, offer, sessionId });
  }

  /**
   * Enviar respuesta de videollamada
   */
  sendCallAnswer(receiverId, answer) {
    if (!this.connected) return;
    this.socket.emit('call:answer', { receiverId, answer });
  }

  /**
   * Enviar candidato ICE
   */
  sendIceCandidate(receiverId, candidate) {
    if (!this.connected) return;
    this.socket.emit('call:ice-candidate', { receiverId, candidate });
  }

  /**
   * Finalizar videollamada
   */
  endCall(receiverId) {
    if (!this.connected) return;
    this.socket.emit('call:end', { receiverId });
  }

  /**
   * Registrar manejador de evento personalizado
   */
  on(event, handler) {
    if (!this.eventHandlers[event]) {
      this.eventHandlers[event] = [];
    }
    this.eventHandlers[event].push(handler);
  }

  /**
   * Eliminar manejador de evento
   */
  off(event, handler) {
    if (!this.eventHandlers[event]) return;
    
    if (handler) {
      this.eventHandlers[event] = this.eventHandlers[event].filter(h => h !== handler);
    } else {
      delete this.eventHandlers[event];
    }
  }

  /**
   * Disparar evento personalizado
   */
  trigger(event, data) {
    if (!this.eventHandlers[event]) return;
    this.eventHandlers[event].forEach(handler => handler(data));
  }

  /**
   * Emitir evento al servidor
   */
  emit(event, data) {
    if (!this.connected) {
      console.error('Socket not connected');
      return;
    }
    this.socket.emit(event, data);
  }

  /**
   * Desconectar socket
   */
  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.connected = false;
      console.log('Socket.io disconnected manually');
    }
  }

  /**
   * Verificar si está conectado
   */
  isConnected() {
    return this.connected;
  }
}

// Instancia global del cliente Socket.io
const socketClient = new SocketClient();
window.socketClient = socketClient;

// Auto-conectar cuando el usuario está autenticado
document.addEventListener('DOMContentLoaded', () => {
  if (authService.isAuthenticated()) {
    socketClient.connect();
  }
});

// Desconectar cuando se cierra la ventana
window.addEventListener('beforeunload', () => {
  if (socketClient.isConnected()) {
    socketClient.disconnect();
  }
});
