# ✅ Checklist de Integración Frontend-Backend

## 🎯 Pasos Completados

### ✅ 1. Archivos de Integración Creados

- [x] **`JS/config.js`** - Configuración global (URLs, endpoints, constantes)
- [x] **`JS/apiService.js`** - Servicio base HTTP con manejo de errores
- [x] **`JS/authService.js`** - Autenticación (login, register, logout, tokens)
- [x] **`JS/services.js`** - Servicios de tutores, estudiantes y sesiones
- [x] **`JS/paymentMessageServices.js`** - Servicios de pagos y mensajes
- [x] **`JS/socketClient.js`** - Cliente Socket.io para tiempo real
- [x] **`JS/utils.js`** - Funciones helper y utilidades
- [x] **`CSS/alerts.css`** - Estilos para mensajes y notificaciones

### ✅ 2. Archivos Actualizados

- [x] **`JS/Login.js`** - Conectado al backend con manejo de errores
- [x] **`JS/Resgscript.js`** - Registro con validaciones del backend
- [x] **`HTML/Login.html`** - Incluye todas las dependencias necesarias

### ✅ 3. Documentación

- [x] **`INTEGRACION.md`** - Guía completa de integración
- [x] **`HTML/_template.html`** - Template HTML con scripts incluidos

---

## 🚀 Pasos para Usar la Integración

### Paso 1: Iniciar el Backend

```bash
cd backend
npm run dev
```

✅ Backend debe estar en: `http://localhost:5000`

### Paso 2: Iniciar el Frontend

```bash
# Desde la raíz del proyecto
http-server -p 8000
```

✅ Frontend debe estar en: `http://localhost:8000`

### Paso 3: Verificar Conexión

Abre la consola del navegador en `http://localhost:8000/HTML/Login.html` y verifica:

```javascript
// Debe estar definido
console.log(CONFIG);
console.log(apiService);
console.log(authService);
console.log(socketClient);
```

---

## 📋 Páginas que Necesitan Actualización

### 🔴 Pendientes (Requieren integración)

#### Páginas de Usuario
- [ ] `HTML/Main.html` - Dashboard principal estudiantes
- [ ] `HTML/Main_tuto.html` - Dashboard principal tutores
- [ ] `HTML/Perfil.html` - Perfil de usuario
- [ ] `HTML/Perfil_Tuto.html` - Perfil de tutor
- [ ] `HTML/Edit_perfil_Estudiante.html` - Editar perfil estudiante
- [ ] `HTML/Edit_Perfil_Tutor.html` - Editar perfil tutor

#### Páginas de Sesiones
- [ ] `HTML/Agendar_tutoria.html` - Agendar nueva sesión
- [ ] `HTML/Secciones.html` - Lista de sesiones estudiante
- [ ] `HTML/Secciones_tutores.html` - Lista de sesiones tutor
- [ ] `HTML/Ver_solicitudes.html` - Ver solicitudes de tutoría

#### Páginas de Asignaciones
- [ ] `HTML/Asignaciones.html` - Lista de asignaciones
- [ ] `HTML/Crea_asig.html` - Crear asignación
- [ ] `HTML/Asignacion_Tuto.html` - Ver asignación (tutor)
- [ ] `HTML/Entrega_Asignaciones.html` - Entregar asignación

#### Páginas de Pagos
- [ ] `HTML/Pago.html` - Realizar pago
- [ ] `HTML/Pago_tutor.html` - Gestión de pagos tutor
- [ ] `HTML/Agregar_tarjeta.html` - Agregar método de pago
- [ ] `HTML/Agregar_Cuen.html` - Agregar cuenta bancaria

#### Páginas de Perfil de Tutores (Vistas Públicas)
- [ ] `HTML/perfil-andrea-masini.html`
- [ ] `HTML/perfil-angel-aquino.html`
- [ ] `HTML/perfil-juan-gómez.html`
- [ ] `HTML/perfil-maría-pérez.html`
- [ ] `HTML/perfil-nicole-tineo.html`

---

## 🔧 Cómo Actualizar Cada Página

### Template Base para Actualizar Páginas

Agregar en el `<head>` de cada HTML:

```html
<!-- Socket.io Client -->
<script src="https://cdn.socket.io/4.6.1/socket.io.min.js"></script>

<!-- Scripts del sistema (en orden) -->
<script src="/JS/config.js"></script>
<script src="/JS/apiService.js"></script>
<script src="/JS/authService.js"></script>
<script src="/JS/services.js"></script>
<script src="/JS/paymentMessageServices.js"></script>
<script src="/JS/socketClient.js"></script>
<script src="/JS/utils.js"></script>

<!-- Estilos para alertas -->
<link rel="stylesheet" href="/CSS/alerts.css" />
```

Agregar en el `<body>`:

```html
<!-- Contenedor de mensajes -->
<div id="message-container" style="display: none;"></div>
```

Agregar al inicio del JavaScript de la página:

```javascript
// Verificar autenticación
document.addEventListener('DOMContentLoaded', () => {
  if (!requireAuth()) return;
  
  // O si requiere rol específico:
  // if (!requireRole('tutor')) return;
  
  // Tu código aquí...
  initPage();
});
```

---

## 📝 Ejemplos de Integración por Tipo de Página

### 🏠 Dashboard Principal (Main.html / Main_tuto.html)

```javascript
async function initPage() {
  showLoading('Cargando...');
  
  try {
    const user = authService.getCurrentUser();
    
    // Cargar sesiones próximas
    const sessions = await sessionService.getSessions({
      status: 'confirmed',
      startDate: new Date().toISOString()
    });
    
    displaySessions(sessions.data);
    
    // Cargar mensajes no leídos
    const unread = await messageService.getUnreadCount();
    updateNotificationBadge(unread.data.unreadCount);
    
    // Conectar Socket.io para notificaciones en tiempo real
    if (!socketClient.isConnected()) {
      socketClient.connect();
    }
    
    // Escuchar eventos
    socketClient.on('message:notification', (data) => {
      showInfo(`Nuevo mensaje de ${data.senderName}`);
      updateNotificationBadge(unread.data.unreadCount + 1);
    });
    
    hideLoading();
  } catch (error) {
    hideLoading();
    showError(error.message);
  }
}
```

### 🔍 Buscar Tutores

```javascript
async function searchTutors() {
  const subject = document.getElementById('subject').value;
  const location = document.getElementById('location').value;
  const minPrice = document.getElementById('minPrice').value;
  const maxPrice = document.getElementById('maxPrice').value;
  
  showLoading('Buscando tutores...');
  
  try {
    const response = await tutorService.searchTutors({
      subject,
      location,
      minPrice,
      maxPrice
    });
    
    displayTutors(response.data);
    hideLoading();
  } catch (error) {
    hideLoading();
    showError(error.message);
  }
}

function displayTutors(tutors) {
  const container = document.getElementById('tutors-list');
  container.innerHTML = '';
  
  tutors.forEach(tutor => {
    const tutorCard = `
      <div class="tutor-card">
        <img src="${tutor.User.avatar || CONFIG.APP.DEFAULT_AVATAR}" alt="${tutor.User.firstName}">
        <h3>${tutor.User.firstName} ${tutor.User.lastName}</h3>
        <p>${tutor.subjects.join(', ')}</p>
        <p>${formatPrice(tutor.hourlyRate)}/hora</p>
        <p>⭐ ${tutor.averageRating || 'N/A'}</p>
        <button onclick="viewTutorProfile('${tutor.userId}')">Ver perfil</button>
      </div>
    `;
    container.innerHTML += tutorCard;
  });
}
```

### 📅 Agendar Sesión

```javascript
async function scheduleSession(event) {
  event.preventDefault();
  
  const tutorId = document.getElementById('tutorId').value;
  const subject = document.getElementById('subject').value;
  const description = document.getElementById('description').value;
  const sessionType = document.getElementById('sessionType').value;
  const startTime = document.getElementById('startTime').value;
  const endTime = document.getElementById('endTime').value;
  
  showLoading('Creando sesión...');
  
  try {
    const response = await sessionService.createSession({
      tutorId,
      subject,
      description,
      sessionType,
      startTime,
      endTime
    });
    
    hideLoading();
    showSuccess('¡Sesión agendada exitosamente!');
    
    // Redirigir a mis sesiones
    setTimeout(() => {
      window.location.href = '/HTML/Secciones.html';
    }, 2000);
  } catch (error) {
    hideLoading();
    showError(error.message);
  }
}
```

### 💳 Realizar Pago

```javascript
async function processPayment(sessionId, amount) {
  showLoading('Procesando pago...');
  
  try {
    // Crear intención de pago
    const response = await paymentService.createPaymentIntent(amount, sessionId);
    
    const clientSecret = response.data.clientSecret;
    
    // Aquí integrarías Stripe Elements
    // Por ahora, simulamos el pago exitoso
    
    hideLoading();
    showSuccess('¡Pago procesado exitosamente!');
    
  } catch (error) {
    hideLoading();
    showError(error.message);
  }
}
```

### 💬 Chat en Tiempo Real

```javascript
function initChat(userId) {
  // Conectar Socket.io
  if (!socketClient.isConnected()) {
    socketClient.connect();
  }
  
  // Unirse a la conversación
  socketClient.joinConversation(userId);
  
  // Cargar mensajes históricos
  loadMessages(userId);
  
  // Escuchar mensajes nuevos
  socketClient.on('message:received', (message) => {
    displayMessage(message);
    playNotificationSound();
  });
  
  // Escuchar indicador de escritura
  socketClient.on('typing:start', (data) => {
    if (data.userId === userId) {
      showTypingIndicator();
    }
  });
  
  socketClient.on('typing:stop', (data) => {
    if (data.userId === userId) {
      hideTypingIndicator();
    }
  });
  
  // Manejar envío de mensaje
  document.getElementById('send-btn').addEventListener('click', () => {
    sendMessage(userId);
  });
  
  // Indicador de escritura
  const messageInput = document.getElementById('message-input');
  let typingTimeout;
  
  messageInput.addEventListener('input', () => {
    socketClient.startTyping(userId);
    
    clearTimeout(typingTimeout);
    typingTimeout = setTimeout(() => {
      socketClient.stopTyping(userId);
    }, 1000);
  });
}

async function sendMessage(receiverId) {
  const input = document.getElementById('message-input');
  const content = input.value.trim();
  
  if (!content) return;
  
  try {
    // Enviar por REST API
    await messageService.sendMessage(receiverId, content);
    
    // También enviar por Socket.io para actualización en tiempo real
    socketClient.sendMessage(receiverId, content);
    
    input.value = '';
  } catch (error) {
    showError(error.message);
  }
}
```

---

## 🎨 Estilos CSS Disponibles

Ya puedes usar estas clases en tu HTML:

```html
<!-- Mensajes -->
<div class="alert alert-error">Error message</div>
<div class="alert alert-success">Success message</div>
<div class="alert alert-warning">Warning message</div>
<div class="alert alert-info">Info message</div>

<!-- Loading spinner -->
<div class="spinner"></div>

<!-- Badge de notificaciones -->
<div style="position: relative;">
  <span class="notification-badge">5</span>
</div>

<!-- Indicador de estado -->
<span class="status-indicator status-online"></span>
<span class="status-indicator status-offline"></span>
<span class="status-indicator status-busy"></span>

<!-- Indicador de escritura -->
<div class="typing-indicator">
  <span></span><span></span><span></span>
</div>
```

---

## 🧪 Testing de Integración

### 1. Test de Autenticación
- [ ] Registro de nuevo usuario
- [ ] Login con credenciales correctas
- [ ] Login con credenciales incorrectas
- [ ] Logout y limpieza de tokens

### 2. Test de Socket.io
- [ ] Conexión automática después de login
- [ ] Recepción de mensajes en tiempo real
- [ ] Indicadores de escritura funcionan
- [ ] Desconexión al cerrar sesión

### 3. Test de API Calls
- [ ] Búsqueda de tutores con filtros
- [ ] Crear sesión de tutoría
- [ ] Ver perfil de tutor
- [ ] Actualizar perfil de usuario

### 4. Test de Manejo de Errores
- [ ] Mensajes de error se muestran correctamente
- [ ] Redirección al login cuando el token expira
- [ ] Validaciones de formularios funcionan

---

## 🚨 Problemas Comunes y Soluciones

| Problema | Solución |
|----------|----------|
| "CONFIG is not defined" | Verificar que `config.js` se cargue antes de otros scripts |
| "Socket.io is not defined" | Incluir CDN de Socket.io en el `<head>` |
| "CORS error" | Verificar que el backend tenga configurado `localhost:8000` en CORS |
| Tokens no se guardan | Verificar que el backend devuelva `accessToken` y `refreshToken` |
| Socket.io no conecta | Verificar que el token sea válido y el backend esté corriendo |

---

## 📞 Contacto y Soporte

Si encuentras problemas:
1. Revisa la consola del navegador (F12)
2. Revisa los logs del backend
3. Verifica que todos los scripts estén cargados en orden
4. Lee la documentación en `INTEGRACION.md`

---

## ✨ Próximos Pasos

Una vez completada la integración de todas las páginas:

1. [ ] Agregar Stripe Elements para pagos
2. [ ] Implementar subida de archivos (avatar, certificados)
3. [ ] Agregar notificaciones push
4. [ ] Optimizar rendimiento
5. [ ] Agregar tests automatizados
6. [ ] Preparar para producción

---

**¡La base de integración está completa!** Ahora puedes actualizar cada página HTML siguiendo los ejemplos de este documento.
