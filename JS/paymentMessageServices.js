/**
 * Servicio de Pagos
 * Maneja todas las operaciones relacionadas con pagos y Stripe
 */

class PaymentService {
  /**
   * Crear intención de pago
   */
  async createPaymentIntent(amount, sessionId, currency = 'usd') {
    try {
      return await apiService.post(CONFIG.ENDPOINTS.PAYMENTS.CREATE_INTENT, {
        amount,
        sessionId,
        currency
      });
    } catch (error) {
      console.error('Create payment intent error:', error);
      throw error;
    }
  }

  /**
   * Crear intención de configuración (para guardar métodos de pago)
   */
  async createSetupIntent() {
    try {
      return await apiService.post(CONFIG.ENDPOINTS.PAYMENTS.SETUP_INTENT);
    } catch (error) {
      console.error('Create setup intent error:', error);
      throw error;
    }
  }

  /**
   * Obtener pago por ID
   */
  async getPaymentById(id) {
    try {
      return await apiService.get(CONFIG.ENDPOINTS.PAYMENTS.GET_BY_ID(id));
    } catch (error) {
      console.error('Get payment error:', error);
      throw error;
    }
  }

  /**
   * Obtener historial de pagos
   */
  async getPayments(filters = {}) {
    try {
      return await apiService.get(CONFIG.ENDPOINTS.PAYMENTS.BASE, filters);
    } catch (error) {
      console.error('Get payments error:', error);
      throw error;
    }
  }

  /**
   * Obtener estadísticas de pagos
   */
  async getPaymentStats() {
    try {
      return await apiService.get(CONFIG.ENDPOINTS.PAYMENTS.STATS);
    } catch (error) {
      console.error('Get payment stats error:', error);
      throw error;
    }
  }

  /**
   * Solicitar reembolso
   */
  async refundPayment(id, reason = '') {
    try {
      return await apiService.post(CONFIG.ENDPOINTS.PAYMENTS.REFUND(id), { reason });
    } catch (error) {
      console.error('Refund payment error:', error);
      throw error;
    }
  }

  /**
   * Obtener métodos de pago guardados
   */
  async getPaymentMethods() {
    try {
      return await apiService.get(CONFIG.ENDPOINTS.PAYMENTS.METHODS);
    } catch (error) {
      console.error('Get payment methods error:', error);
      throw error;
    }
  }

  /**
   * Eliminar método de pago
   */
  async removePaymentMethod(id) {
    try {
      return await apiService.delete(CONFIG.ENDPOINTS.PAYMENTS.REMOVE_METHOD(id));
    } catch (error) {
      console.error('Remove payment method error:', error);
      throw error;
    }
  }
}

/**
 * Servicio de Mensajes
 * Maneja todas las operaciones relacionadas con mensajería
 */

class MessageService {
  /**
   * Enviar mensaje
   */
  async sendMessage(receiverId, content, messageType = 'text', sessionId = null, attachments = []) {
    try {
      return await apiService.post(CONFIG.ENDPOINTS.MESSAGES.SEND, {
        receiverId,
        content,
        messageType,
        sessionId,
        attachments
      });
    } catch (error) {
      console.error('Send message error:', error);
      throw error;
    }
  }

  /**
   * Obtener conversaciones
   */
  async getConversations(page = 1, limit = 20) {
    try {
      return await apiService.get(CONFIG.ENDPOINTS.MESSAGES.CONVERSATIONS, { page, limit });
    } catch (error) {
      console.error('Get conversations error:', error);
      throw error;
    }
  }

  /**
   * Obtener conversación con usuario específico
   */
  async getConversationWith(userId, page = 1, limit = 50) {
    try {
      return await apiService.get(CONFIG.ENDPOINTS.MESSAGES.CONVERSATION_WITH(userId), { page, limit });
    } catch (error) {
      console.error('Get conversation error:', error);
      throw error;
    }
  }

  /**
   * Marcar mensaje como leído
   */
  async markAsRead(messageId) {
    try {
      return await apiService.put(CONFIG.ENDPOINTS.MESSAGES.MARK_AS_READ(messageId));
    } catch (error) {
      console.error('Mark as read error:', error);
      throw error;
    }
  }

  /**
   * Marcar todos los mensajes de una conversación como leídos
   */
  async markAllAsRead(userId) {
    try {
      return await apiService.put(CONFIG.ENDPOINTS.MESSAGES.MARK_ALL_AS_READ(userId));
    } catch (error) {
      console.error('Mark all as read error:', error);
      throw error;
    }
  }

  /**
   * Eliminar mensaje
   */
  async deleteMessage(messageId) {
    try {
      return await apiService.delete(CONFIG.ENDPOINTS.MESSAGES.DELETE(messageId));
    } catch (error) {
      console.error('Delete message error:', error);
      throw error;
    }
  }

  /**
   * Subir archivo adjunto
   */
  async uploadAttachment(file) {
    try {
      return await apiService.uploadFile(CONFIG.ENDPOINTS.MESSAGES.UPLOAD, file, 'attachment');
    } catch (error) {
      console.error('Upload attachment error:', error);
      throw error;
    }
  }

  /**
   * Obtener conteo de mensajes no leídos
   */
  async getUnreadCount() {
    try {
      return await apiService.get(CONFIG.ENDPOINTS.MESSAGES.UNREAD_COUNT);
    } catch (error) {
      console.error('Get unread count error:', error);
      throw error;
    }
  }

  /**
   * Obtener mensajes de una sesión
   */
  async getSessionMessages(sessionId) {
    try {
      return await apiService.get(CONFIG.ENDPOINTS.MESSAGES.SESSION_MESSAGES(sessionId));
    } catch (error) {
      console.error('Get session messages error:', error);
      throw error;
    }
  }
}

// Instancias globales
const paymentService = new PaymentService();
const messageService = new MessageService();
