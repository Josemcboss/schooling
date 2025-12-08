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
        const attachButton = document.getElementById('chatAttachButton');
        const fileInput = document.getElementById('chatFileInput');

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

        // Botón de adjuntar archivo
        attachButton?.addEventListener('click', () => {
            fileInput?.click();
        });

        // Selección de archivo
        fileInput?.addEventListener('change', (e) => {
            this.handleFileSelection(e);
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
     * Maneja la selección de archivo
     */
    async handleFileSelection(event) {
        const file = event.target.files[0];
        if (!file) return;

        // Validar tamaño (10MB máximo)
        const maxSize = 10 * 1024 * 1024; // 10MB
        if (file.size > maxSize) {
            this.showError('El archivo es demasiado grande. Tamaño máximo: 10MB');
            event.target.value = ''; // Limpiar input
            return;
        }

        // Validar tipo de archivo (solo imágenes por ahora)
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
        if (!allowedTypes.includes(file.type)) {
            this.showError('Solo se permiten archivos de imagen (JPG, PNG, GIF, WEBP)');
            event.target.value = '';
            return;
        }

        // Mostrar preview
        this.showImagePreview(file);
    }

    /**
     * Muestra un preview de la imagen antes de enviar
     */
    showImagePreview(file) {
        const reader = new FileReader();
        const self = this; // Guardar referencia
        reader.onload = (e) => {
            const previewHtml = `
                <div id="imagePreviewContainer" class="image-preview-container">
                    <div class="image-preview-header">
                        <span>Enviar imagen</span>
                        <button type="button" class="btn-close btn-close-white" id="cancelImageBtn"></button>
                    </div>
                    <div class="image-preview-body">
                        <img src="${e.target.result}" alt="Preview" class="image-preview-img">
                        <div class="image-preview-info">
                            <small>${file.name} (${this.formatFileSize(file.size)})</small>
                        </div>
                    </div>
                    <div class="image-preview-footer">
                        <input type="text" id="imageCaption" class="form-control" placeholder="Agregar un mensaje (opcional)..." maxlength="500">
                        <button type="button" class="btn btn-primary mt-2" id="sendImageBtn">
                            <i class="bi bi-send-fill"></i> Enviar
                        </button>
                    </div>
                </div>
            `;
            
            // Agregar preview al body
            const previewDiv = document.createElement('div');
            previewDiv.innerHTML = previewHtml;
            document.body.appendChild(previewDiv.firstElementChild);
            
            // Agregar event listeners
            document.getElementById('cancelImageBtn').addEventListener('click', () => self.cancelImageUpload());
            document.getElementById('sendImageBtn').addEventListener('click', () => self.sendImage());
        };
        reader.readAsDataURL(file);
    }

    /**
     * Cancela el envío de imagen
     */
    cancelImageUpload() {
        const preview = document.getElementById('imagePreviewContainer');
        if (preview) {
            preview.remove();
        }
        
        // Limpiar input de archivo
        const fileInput = document.getElementById('chatFileInput');
        if (fileInput) {
            fileInput.value = '';
        }
    }

    /**
     * Envía la imagen al servidor
     */
    async sendImage() {
        const fileInput = document.getElementById('chatFileInput');
        const file = fileInput?.files[0];
        
        if (!file) {
            this.showError('No hay archivo seleccionado');
            return;
        }

        const captionInput = document.getElementById('imageCaption');
        const caption = captionInput?.value.trim() || '';

        // Mostrar indicador de carga
        this.showUploadProgress();

        try {
            // Obtener token
            const token = (typeof authService !== 'undefined' && authService.getToken) 
                ? authService.getToken() 
                : localStorage.getItem('accessToken');

            if (!token) {
                throw new Error('No hay token de autenticación');
            }

            // Crear FormData
            const formData = new FormData();
            formData.append('attachment', file); // Backend expects 'attachment' field name

            // Subir archivo
            const uploadResponse = await fetch(`${CONFIG.API_BASE_URL}/messages/upload`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData
            });

            if (!uploadResponse.ok) {
                const errorData = await uploadResponse.json();
                throw new Error(errorData.message || 'Error al subir la imagen');
            }

            const uploadData = await uploadResponse.json();
            const fileInfo = uploadData.data;

            // Crear mensaje con la imagen
            const messageData = {
                conversationId: this.conversation.id,
                content: caption || 'Imagen',
                senderId: this.userId,
                receiverId: this.getReceiverId(),
                messageType: 'image',
                attachments: [{
                    name: fileInfo.originalName,
                    url: fileInfo.url,
                    type: fileInfo.mimetype,
                    size: fileInfo.size
                }]
            };

            if (this.isConnected) {
                // Enviar por Socket.io
                this.socket.emit('message:send', messageData);
            } else {
                this.messageQueue.push(messageData);
                this.showError('Sin conexión. La imagen se enviará cuando se reconecte.');
            }

            // Limpiar preview y input
            this.cancelImageUpload();
            this.hideUploadProgress();

        } catch (error) {
            console.error('Error al enviar imagen:', error);
            this.showError(error.message || 'Error al enviar la imagen');
            this.hideUploadProgress();
        }
    }

    /**
     * Muestra indicador de progreso de subida
     */
    showUploadProgress() {
        const preview = document.getElementById('imagePreviewContainer');
        if (preview) {
            const overlay = document.createElement('div');
            overlay.id = 'uploadProgressOverlay';
            overlay.className = 'upload-progress-overlay';
            overlay.innerHTML = `
                <div class="spinner-border text-primary" role="status">
                    <span class="visually-hidden">Subiendo...</span>
                </div>
                <p class="mt-2">Subiendo imagen...</p>
            `;
            preview.appendChild(overlay);
        }
    }

    /**
     * Oculta indicador de progreso
     */
    hideUploadProgress() {
        const overlay = document.getElementById('uploadProgressOverlay');
        if (overlay) {
            overlay.remove();
        }
    }

    /**
     * Formatea el tamaño del archivo
     */
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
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

        // Construir contenido del mensaje según el tipo
        let messageContent = '';
        
        if (message.messageType === 'image' && message.attachments && message.attachments.length > 0) {
            // Mensaje con imagen
            const attachment = message.attachments[0];
            messageContent = `
                <div class="message-image-container">
                    <img src="${attachment.url}" alt="${attachment.name}" class="message-image" data-image-url="${attachment.url}" data-image-name="${attachment.name}">
                </div>
                ${message.content && message.content !== 'Imagen' ? `<div class="message-content">${this.escapeHtml(message.content)}</div>` : ''}
            `;
        } else {
            // Mensaje de texto normal
            messageContent = `<div class="message-content">${this.escapeHtml(message.content)}</div>`;
        }

        messageEl.innerHTML = `
            <div class="message-sender">${this.escapeHtml(senderName)}</div>
            ${messageContent}
            <div class="message-time">${timestamp}</div>
        `;

        messagesContainer.appendChild(messageEl);
        
        // Agregar event listener a la imagen si existe
        if (message.messageType === 'image') {
            const imgEl = messageEl.querySelector('.message-image');
            if (imgEl) {
                imgEl.addEventListener('click', () => {
                    this.viewImage(imgEl.dataset.imageUrl, imgEl.dataset.imageName);
                });
            }
        }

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
     * Abre la imagen en un modal para verla en grande
     */
    viewImage(url, name) {
        const modalHtml = `
            <div id="imageViewModal" class="image-view-modal">
                <div class="image-view-content">
                    <button type="button" class="btn-close btn-close-white image-view-close" id="closeImageModal"></button>
                    <img src="${url}" alt="${name}" class="image-view-img">
                    <div class="image-view-footer">
                        <span>${this.escapeHtml(name)}</span>
                        <a href="${url}" download="${name}" class="btn btn-sm btn-light">
                            <i class="bi bi-download"></i> Descargar
                        </a>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modalHtml);
        
        // Agregar event listeners
        const modal = document.getElementById('imageViewModal');
        const closeBtn = document.getElementById('closeImageModal');
        
        closeBtn.addEventListener('click', () => modal.remove());
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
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
