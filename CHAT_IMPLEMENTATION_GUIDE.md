# 💬 Implementación de Chat para Sesiones - Schooling

## 📋 Resumen

Se ha implementado un sistema de chat en tiempo real para las sesiones de tutoría usando Socket.io. El chat se activa automáticamente cuando un tutor confirma una sesión.

## 🎯 Características Implementadas

### Backend
- ✅ **Auto-creación de conversaciones**: Cuando un tutor confirma una sesión, se crea automáticamente una conversación
- ✅ **Endpoint de conversación**: `GET /api/v1/sessions/:id/conversation` para obtener el chat de una sesión
- ✅ **Autorización**: Solo el estudiante, el tutor o un admin pueden acceder al chat
- ✅ **Socket.io configurado**: Eventos de chat en tiempo real ya disponibles

### Frontend
- ✅ **Componente reutilizable**: `sessionChat.js` con toda la lógica del chat
- ✅ **Página de detalle de sesión**: `Session_Detail.html` con chat integrado
- ✅ **Estilos modernos**: `sessionChat.css` con animaciones y tema responsivo
- ✅ **Indicador de escritura**: Muestra cuando el otro usuario está escribiendo
- ✅ **Estado de conexión**: Indicador visual de conexión online/offline
- ✅ **Reconexión automática**: Socket.io reconecta automáticamente si se pierde la conexión

## 📁 Archivos Creados

### JavaScript
- **`JS/sessionChat.js`**: Componente de chat reutilizable
  - Maneja la conexión Socket.io con autenticación JWT
  - Envía y recibe mensajes en tiempo real
  - Indicador de escritura
  - Manejo de errores y reconexión
  - Validación de mensajes
  - Scroll automático
  - Sonido de notificación

### HTML
- **`HTML/Session_Detail.html`**: Página de detalle de sesión con chat
  - Muestra información completa de la sesión
  - Participantes (estudiante y tutor)
  - Chat en tiempo real
  - Acciones según rol y estado de sesión
  - Botones para confirmar, iniciar, completar, cancelar sesión
  - Responsive design

### CSS
- **`CSS/sessionChat.css`**: Estilos del chat
  - Mensajes diferenciados (enviados vs recibidos)
  - Animaciones suaves
  - Indicador de escritura animado
  - Estado de conexión
  - Scrollbar personalizado
  - Dark mode support
  - Responsive

## 🚀 Cómo Usar

### 1. Acceder a una Sesión

Desde cualquier lugar de la aplicación, navega a una sesión específica:

```
/HTML/Session_Detail.html?id={SESSION_ID}
```

Ejemplo:
```
http://localhost:5000/HTML/Session_Detail.html?id=123
```

### 2. Flujo del Chat

1. **Estudiante solicita sesión** → Estado: `pending`
   - El chat NO está disponible todavía
   
2. **Tutor confirma sesión** → Estado: `confirmed`
   - Se crea automáticamente la conversación
   - ✅ **El chat se activa**
   
3. **Tutor inicia sesión** → Estado: `in-progress`
   - El chat sigue disponible
   
4. **Tutor completa sesión** → Estado: `completed`
   - El chat permanece disponible para consultas

### 3. Usar el Chat

```javascript
// El chat se inicializa automáticamente en Session_Detail.html
// No necesitas hacer nada, solo escribir y enviar mensajes

// Si quieres usar el componente en otra página:
const chat = new SessionChat(sessionId, userId, userRole);
await chat.init();
```

## 🔧 Configuración Técnica

### Backend - Endpoint de Conversación

```javascript
// GET /api/v1/sessions/:id/conversation
// Requiere autenticación
// Autoriza: estudiante, tutor o admin de la sesión

// Respuesta:
{
  "success": true,
  "data": {
    "id": 1,
    "studentUserId": 1,
    "tutorUserId": 2,
    "sessionId": 3,
    "subject": "Chat de sesión: Matemáticas",
    "status": "active",
    "messages": [
      {
        "id": 1,
        "conversationId": 1,
        "senderId": 1,
        "content": "Hola, tengo una duda",
        "createdAt": "2025-11-24T10:00:00Z",
        "sender": {
          "id": 1,
          "firstName": "Juan",
          "lastName": "Pérez",
          "email": "juan@example.com"
        }
      }
    ]
  }
}
```

### Frontend - Inicialización

```javascript
// En Session_Detail.html
const sessionChat = new SessionChat(
    sessionId,      // ID de la sesión
    userId,         // ID del usuario actual
    userRole        // Rol: 'student', 'tutor', 'admin'
);

await sessionChat.init();
```

### Socket.io - Eventos Disponibles

#### Enviar Mensaje
```javascript
socket.emit('send-message', {
    conversationId: 1,
    content: 'Hola, ¿cómo estás?',
    senderId: 1
});
```

#### Recibir Mensaje
```javascript
socket.on('receive-message', (data) => {
    console.log('Nuevo mensaje:', data);
});
```

#### Indicador de Escritura
```javascript
// Emitir que está escribiendo
socket.emit('typing', {
    conversationId: 1,
    isTyping: true
});

// Recibir indicador
socket.on('user-typing', (data) => {
    if (data.isTyping) {
        showTypingIndicator();
    }
});
```

## 🎨 Personalización de Estilos

Los colores principales se definen en `sessionChat.css`:

```css
:root {
    --primary: #667eea;
    --secondary: #764ba2;
}
```

Para cambiar los colores del chat, modifica estas variables o los estilos específicos:

```css
/* Mensajes enviados */
.chat-message-sent {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

/* Mensajes recibidos */
.chat-message-received {
    background: white;
    border: 1px solid #e5e7eb;
}
```

## 📱 Responsive Design

El chat es completamente responsive y se adapta a:
- 📱 Móviles (< 768px)
- 💻 Tablets (768px - 1024px)
- 🖥️ Desktop (> 1024px)

En móviles:
- El chat ocupa el 100% del ancho
- Los mensajes se ajustan a 85% máximo
- Los botones de acción se apilan verticalmente

## 🔒 Seguridad

### Autenticación
- Todos los endpoints requieren JWT válido
- Socket.io valida el token en cada conexión
- Tokens expirados redirigen al login

### Autorización
- Solo participantes de la sesión pueden ver el chat
- Validación en backend y frontend
- Mensajes se validan antes de enviar

### Validación
- Longitud máxima de mensaje: 5000 caracteres
- Escape HTML para prevenir XSS
- Validación de datos recibidos

## ⚡ Performance

### Optimizaciones
- Mensajes se cargan una vez al inicio
- Nuevos mensajes se agregan sin recargar
- Reconexión automática con cola de mensajes
- Scroll virtual para mensajes largos
- Animaciones con CSS (hardware accelerated)

### Rate Limiting
- Frontend: máximo 1 mensaje cada 500ms
- Backend: límites configurados en Socket.io

## 🐛 Debugging

### Logs en Consola
```javascript
// Los logs están activados en sessionChat.js
✅ Conectado al chat
📬 Nuevo mensaje: {...}
⚠️ Desconectado del chat
❌ Error de conexión: ...
```

### Verificar Conexión
```javascript
// En la consola del navegador
console.log(sessionChat.isConnected); // true/false
console.log(sessionChat.conversation); // Datos de la conversación
```

### Estado de Socket.io
```javascript
console.log(sessionChat.socket.connected); // true/false
console.log(sessionChat.socket.id); // ID de la conexión
```

## 🔄 Integración con Otras Páginas

Para agregar el chat a otras páginas HTML:

### 1. Incluir dependencias
```html
<!-- Socket.io -->
<script src="https://cdn.socket.io/4.5.4/socket.io.min.js"></script>

<!-- Config y Auth -->
<script src="/JS/config.js"></script>
<script src="/JS/authService.js"></script>

<!-- Session Chat -->
<link rel="stylesheet" href="/CSS/sessionChat.css">
<script src="/JS/sessionChat.js"></script>
```

### 2. Agregar HTML del chat
```html
<div class="chat-container">
    <div class="d-flex justify-content-between align-items-center mb-3">
        <h5><i class="bi bi-chat-dots"></i> Chat</h5>
        <span id="chatConnectionStatus" class="connection-status status-offline">
            <i class="bi bi-circle-fill"></i> Desconectado
        </span>
    </div>

    <div id="chatMessages" class="chat-messages"></div>

    <div class="chat-input-container">
        <div class="input-group">
            <textarea id="chatMessageInput" class="form-control chat-input" 
                placeholder="Escribe tu mensaje..." rows="1"></textarea>
            <button class="btn btn-primary" id="chatSendButton">
                <i class="bi bi-send-fill"></i>
            </button>
        </div>
    </div>
</div>
```

### 3. Inicializar JavaScript
```javascript
const sessionChat = new SessionChat(sessionId, userId, userRole);
await sessionChat.init();
```

## 📊 Siguiente Paso: Pruebas

Para probar el chat:

1. **Crear una sesión** (como estudiante)
2. **Confirmar la sesión** (como tutor) → Esto crea el chat
3. **Abrir Session_Detail.html** con el ID de la sesión
4. **Enviar mensajes** entre estudiante y tutor

### URLs de Prueba

```
# Ver detalle de sesión (reemplaza {ID} con el ID real)
http://localhost:5000/HTML/Session_Detail.html?id={ID}

# Ejemplos de endpoints para testing con Postman/Thunder Client:
GET http://localhost:5000/api/v1/sessions/{ID}/conversation
PUT http://localhost:5000/api/v1/sessions/{ID}/confirm
```

## 🎉 ¡Listo!

El chat está completamente implementado y listo para usar. Las conversaciones se crean automáticamente cuando se confirman las sesiones, y los participantes pueden chatear en tiempo real.

### Características principales:
- ✅ Chat en tiempo real con Socket.io
- ✅ Indicador de escritura
- ✅ Estado de conexión
- ✅ Reconexión automática
- ✅ Diseño moderno y responsive
- ✅ Sonidos de notificación
- ✅ Animaciones suaves
- ✅ Seguridad con JWT
- ✅ Validación de datos

---

**Desarrollado para Schooling** 🎓
**Fecha:** Noviembre 24, 2025
