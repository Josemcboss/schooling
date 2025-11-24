/**
 * Session Chat Component
 * Maneja la comunicación en tiempo real para sesiones de tutoría
 */

class SessionChat {
    constructor(sessionId, userId, userRole) {
        this.sessionId = sessionId;
        this.userId = userId;
        this.userRole = userRole;
        this.socket = null;
        this.conversation = null;
        this.isConnected = false;
        this.typingTimeout = null;
        this.messageQueue = [];
    }

    /**
     * Inicializa el chat y la conexión Socket.io
     */
    async init() {
        try {
            // Obtener la conversación de la sesión
            await this.loadConversation();
            
            // Conectar a Socket.io
            this.connectSocket();
            
            // Setup de eventos de UI
            this.setupUI();
            
            return true;
        } catch (error) {
            console.error('Error al inicializar el chat:', error);
            this.showError('No se pudo inicializar el chat');
            return false;
        }
    }

    /**
     * Carga la conversación asociada a la sesión
     */
    async loadConversation() {
        try {
            // Intentar obtener token de authService primero, sino de localStorage
            const token = (typeof authService !== 'undefined' && authService.getToken) 
                ? authService.getToken() 
                : localStorage.getItem('accessToken');
                
            if (!token) {
                throw new Error('No hay token de autenticación');
            }
            
            const response = await fetch(`${CONFIG.API_BASE_URL}/sessions/${this.sessionId}/conversation`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.status === 401 || response.status === 403) {
                throw new Error('Sesión expirada. Por favor, inicia sesión nuevamente.');
            }

            if (!response.ok) {
                throw new Error('No se pudo cargar la conversación');
            }

            const data = await response.json();
            this.conversation = data.data;
            
            // Renderizar mensajes existentes
            this.renderMessages(this.conversation.messages || []);
            
        } catch (error) {
            console.error('Error cargando conversación:', error);
            throw error;
        }
    }

    /**
     * Conecta a Socket.io con autenticación
     */
    connectSocket() {
        // Intentar obtener token de authService primero, sino de localStorage
        const token = (typeof authService !== 'undefined' && authService.getToken) 
            ? authService.getToken() 
            : localStorage.getItem('accessToken');
        
        this.socket = io(CONFIG.SOCKET_URL, {
            auth: { token },
            reconnection: true,
            reconnectionDelay: 1000,
            reconnectionDelayMax: 5000,
            reconnectionAttempts: 5
        });

        // Eventos de conexión
        this.socket.on('connect', () => this.onConnect());
        this.socket.on('disconnect', () => this.onDisconnect());
        this.socket.on('connect_error', (error) => this.onConnectionError(error));

        // Eventos de chat
        this.socket.on('message:new', (data) => this.onMessageReceived(data));
        this.socket.on('typing:user', (data) => this.onUserTyping(data));
        this.socket.on('message-deleted', (data) => this.onMessageDeleted(data));
    }

    /**
     * Callback cuando se conecta al servidor
     */
    onConnect() {
        this.isConnected = true;
        console.log('✅ Conectado al chat');
        this.updateConnectionStatus('online');
        
        // Unirse a la conversación
        if (this.conversation) {
            this.socket.emit('conversation:join', this.conversation.id);
        }

        // Enviar mensajes en cola
        this.processMessageQueue();
    }

    /**
     * Callback cuando se desconecta del servidor
     */
    onDisconnect() {
        this.isConnected = false;
        console.log('⚠️ Desconectado del chat');
        this.updateConnectionStatus('offline');
    }

    /**
     * Callback cuando hay error de conexión
     */
    onConnectionError(error) {
        console.error('❌ Error de conexión:', error);
        
        if (error.data?.content?.message === 'Invalid token') {
            this.showError('Sesión expirada. Por favor, inicia sesión nuevamente.');
            setTimeout(() => {
                window.location.href = '/HTML/Login.html';
            }, 2000);
        }
    }

    /**
     * Callback cuando se recibe un mensaje
     */
    onMessageReceived(data) {
        // Verificar que el mensaje pertenece a esta conversación
        if (data.conversationId !== this.conversation.id) {
            return;
        }

        // Validar datos del mensaje
        if (!data || !data.id || !data.content || !data.senderId) {
            console.error('Mensaje inválido recibido:', data);
            return;
        }

        // Agregar mensaje a la UI
        this.addMessageToUI(data);
        
        // Reproducir sonido de notificación
        this.playNotificationSound();
        
        // Scroll al final
        this.scrollToBottom();
    }

    /**
     * Callback cuando un usuario está escribiendo
     */
    onUserTyping(data) {
        if (data.conversationId !== this.conversation.id) {
            return;
        }

        // No mostrar si soy yo quien está escribiendo
        if (data.userId === this.userId) {
            return;
        }

        if (data.isTyping) {
            // Intentar obtener nombre del usuario
            let userName = 'Usuario';
            if (this.conversation.studentUserId === data.userId) {
                userName = this.conversation.studentUser?.firstName || 'Estudiante';
            } else if (this.conversation.tutorUserId === data.userId) {
                userName = this.conversation.tutorUser?.firstName || 'Tutor';
            }
            
            this.showTypingIndicator(userName);
        } else {
            this.hideTypingIndicator();
        }
    }

    /**
     * Callback cuando se elimina un mensaje
     */
    onMessageDeleted(data) {
        if (data.conversationId !== this.conversation.id) {
            return;
        }

        const messageEl = document.getElementById(`message-${data.messageId}`);
        if (messageEl) {
            messageEl.remove();
        }
    }

    /**
     * Setup de eventos de UI
     */
    setupUI() {
        const messageInput = document.getElementById('chatMessageInput');
        const sendButton = document.getElementById('chatSendButton');

        // Enviar mensaje al hacer click en el botón
        sendButton?.addEventListener('click', () => this.sendMessage());

        // Enviar mensaje con Enter
        messageInput?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });

        // Indicador de escritura
        messageInput?.addEventListener('input', () => {
            this.handleTyping();
        });
    }

    /**
     * Obtiene el ID del receptor
     */
    getReceiverId() {
        if (!this.conversation) return null;
        // Si soy el estudiante, el receptor es el tutor, y viceversa
        if (this.userId === this.conversation.studentUserId) {
            return this.conversation.tutorUserId;
        } else {
            return this.conversation.studentUserId;
        }
    }

    /**
     * Envía un mensaje
     */
    sendMessage() {
        const messageInput = document.getElementById('chatMessageInput');
        const content = messageInput?.value.trim();

        if (!content) {
            return;
        }

        // Validar longitud del mensaje
        if (content.length > 5000) {
            this.showError('El mensaje es demasiado largo (máx. 5000 caracteres)');
            return;
        }

        const receiverId = this.getReceiverId();
        const messageData = {
            conversationId: this.conversation.id,
            content: content,
            senderId: this.userId,
            receiverId: receiverId
        };

        if (this.isConnected) {
            // Enviar por Socket.io
            this.socket.emit('message:send', messageData);
            
            // El mensaje será agregado a la UI cuando el servidor lo envíe de vuelta
        } else {
            // Agregar a la cola si no hay conexión
            this.messageQueue.push(messageData);
            this.showError('Sin conexión. El mensaje se enviará cuando se reconecte.');
        }

        // Limpiar input
        messageInput.value = '';
        
        // Detener indicador de escritura
        this.socket?.emit('typing:stop', {
            conversationId: this.conversation.id,
            receiverId: receiverId
        });

        // Scroll al final
        this.scrollToBottom();
    }

    /**
     * Maneja el indicador de escritura
     */
    handleTyping() {
        if (!this.isConnected) return;

        const receiverId = this.getReceiverId();

        // Emitir que está escribiendo
        this.socket.emit('typing:start', {
            conversationId: this.conversation.id,
            receiverId: receiverId
        });

        // Limpiar timeout anterior
        clearTimeout(this.typingTimeout);

        // Emitir que dejó de escribir después de 1 segundo
        this.typingTimeout = setTimeout(() => {
            this.socket.emit('typing:stop', {
                conversationId: this.conversation.id,
                receiverId: receiverId
            });
        }, 1000);
    }

    /**
     * Renderiza todos los mensajes
     */
    renderMessages(messages) {
        const messagesContainer = document.getElementById('chatMessages');
        if (!messagesContainer) return;

        messagesContainer.innerHTML = '';

        messages.forEach(message => {
            this.addMessageToUI(message, false);
        });

        this.scrollToBottom();
    }

    /**
     * Agrega un mensaje a la UI
     */
    addMessageToUI(message, animate = true) {
        const messagesContainer = document.getElementById('chatMessages');
        if (!messagesContainer) return;

        const isOwnMessage = message.senderId === this.userId;
        const messageEl = document.createElement('div');
        messageEl.id = `message-${message.id}`;
        messageEl.className = `chat-message ${isOwnMessage ? 'chat-message-sent' : 'chat-message-received'}`;
        
        if (animate) {
            messageEl.style.opacity = '0';
            messageEl.style.transform = 'translateY(10px)';
        }

        const senderName = isOwnMessage ? 'Tú' : (message.sender?.firstName || 'Usuario');
        const timestamp = this.formatTimestamp(message.createdAt);

        messageEl.innerHTML = `
            <div class="message-sender">${this.escapeHtml(senderName)}</div>
            <div class="message-content">${this.escapeHtml(message.content)}</div>
            <div class="message-time">${timestamp}</div>
        `;

        messagesContainer.appendChild(messageEl);

        if (animate) {
            // Animación de entrada
            setTimeout(() => {
                messageEl.style.transition = 'all 0.3s ease';
                messageEl.style.opacity = '1';
                messageEl.style.transform = 'translateY(0)';
            }, 10);
        }
    }

    /**
     * Muestra el indicador de escritura
     */
    showTypingIndicator(userName) {
        let indicator = document.getElementById('typingIndicator');
        
        if (!indicator) {
            const messagesContainer = document.getElementById('chatMessages');
            indicator = document.createElement('div');
            indicator.id = 'typingIndicator';
            indicator.className = 'typing-indicator';
            messagesContainer.appendChild(indicator);
        }

        indicator.innerHTML = `
            <span class="typing-text">${this.escapeHtml(userName)} está escribiendo</span>
            <span class="typing-dots">
                <span class="typing-dot"></span>
                <span class="typing-dot"></span>
                <span class="typing-dot"></span>
            </span>
        `;

        this.scrollToBottom();
    }

    /**
     * Oculta el indicador de escritura
     */
    hideTypingIndicator() {
        const indicator = document.getElementById('typingIndicator');
        if (indicator) {
            indicator.remove();
        }
    }

    /**
     * Procesa la cola de mensajes pendientes
     */
    processMessageQueue() {
        while (this.messageQueue.length > 0 && this.isConnected) {
            const message = this.messageQueue.shift();
            this.socket.emit('send-message', message);
        }
    }

    /**
     * Actualiza el estado de conexión en la UI
     */
    updateConnectionStatus(status) {
        const statusEl = document.getElementById('chatConnectionStatus');
        if (!statusEl) return;

        if (status === 'online') {
            statusEl.className = 'connection-status status-online';
            statusEl.innerHTML = '<i class="bi bi-circle-fill"></i> Conectado';
        } else {
            statusEl.className = 'connection-status status-offline';
            statusEl.innerHTML = '<i class="bi bi-circle-fill"></i> Desconectado';
        }
    }

    /**
     * Scroll al final del chat
     */
    scrollToBottom() {
        const messagesContainer = document.getElementById('chatMessages');
        if (messagesContainer) {
            setTimeout(() => {
                messagesContainer.scrollTop = messagesContainer.scrollHeight;
            }, 100);
        }
    }

    /**
     * Formatea timestamp
     */
    formatTimestamp(timestamp) {
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now - date;

        // Si es hoy
        if (diff < 86400000 && date.getDate() === now.getDate()) {
            return date.toLocaleTimeString('es-ES', { 
                hour: '2-digit', 
                minute: '2-digit' 
            });
        }

        // Si es ayer
        if (diff < 172800000 && date.getDate() === now.getDate() - 1) {
            return 'Ayer ' + date.toLocaleTimeString('es-ES', { 
                hour: '2-digit', 
                minute: '2-digit' 
            });
        }

        // Fecha completa
        return date.toLocaleDateString('es-ES', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    /**
     * Escapa HTML para prevenir XSS
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    /**
     * Muestra un error
     */
    showError(message) {
        // Puedes usar SweetAlert2, toast, o tu sistema de notificaciones
        console.error(message);
        
        // Si existe Swal
        if (typeof Swal !== 'undefined') {
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: message,
                toast: true,
                position: 'top-end',
                showConfirmButton: false,
                timer: 3000
            });
        }
    }

    /**
     * Reproduce sonido de notificación
     */
    playNotificationSound() {
        // Crear un sonido simple con Web Audio API
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);

            oscillator.frequency.value = 800;
            oscillator.type = 'sine';

            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);

            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.1);
        } catch (error) {
            // Silenciar error si el navegador no soporta Web Audio API
        }
    }

    /**
     * Limpia y desconecta el chat
     */
    cleanup() {
        if (this.socket) {
            this.socket.disconnect();
        }
        clearTimeout(this.typingTimeout);
    }
}

// Exportar para uso global
window.SessionChat = SessionChat;
