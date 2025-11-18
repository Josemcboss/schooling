# 🔗 Guía de Integración Frontend-Backend

## 📋 Resumen

Esta guía explica cómo conectar el frontend de Schooling con el backend API para que funcionen sin errores.

## 🚀 Configuración Inicial

### 1. **Iniciar el Backend**

```bash
cd backend
npm run dev
```

El servidor estará disponible en: `http://localhost:5000`

### 2. **Iniciar el Frontend**

```bash
# Desde la raíz del proyecto
http-server -p 8000
```

El frontend estará disponible en: `http://localhost:8000`

## 📂 Archivos Creados para la Integración

### **Archivos de Configuración y Servicios**

1. **`JS/config.js`** - Configuración global
   - URLs del backend API
   - Endpoints de todos los módulos
   - Claves de localStorage
   - Mensajes de error comunes
   - Configuración de la aplicación

2. **`JS/apiService.js`** - Servicio base de API
   - Maneja todas las peticiones HTTP (GET, POST, PUT, DELETE)
   - Gestión de tokens de autenticación
   - Manejo de errores centralizado
   - Soporte para subida de archivos

3. **`JS/authService.js`** - Servicio de autenticación
   - Registro de usuarios
   - Inicio de sesión
   - Cierre de sesión
   - Recuperación de contraseña
   - Verificación de email
   - Refresh de tokens
   - Middleware de protección de páginas

4. **`JS/services.js`** - Servicios principales
   - **TutorService**: Búsqueda, perfiles, certificados
   - **StudentService**: Perfiles, sesiones, asignaciones
   - **SessionService**: Crear, confirmar, iniciar, completar sesiones

5. **`JS/paymentMessageServices.js`** - Servicios de pagos y mensajes
   - **PaymentService**: Stripe, intenciones de pago, reembolsos
   - **MessageService**: Chat, conversaciones, archivos adjuntos

6. **`JS/socketClient.js`** - Cliente Socket.io
   - Conexión WebSocket en tiempo real
   - Eventos de mensajería
   - Indicadores de escritura
   - Presencia de usuarios
   - Videollamadas (WebRTC)

### **Archivos Actualizados**

- **`JS/Login.js`** - Conectado al backend
- **`JS/Resgscript.js`** - Registro con validaciones del backend
- **`HTML/Login.html`** - Incluye todas las dependencias

## 🔧 Cómo Usar los Servicios

### **Autenticación**

```javascript
// Registro
try {
  const response = await authService.register({
    firstName: 'Juan',
    lastName: 'Pérez',
    email: 'juan@example.com',
    password: 'Password123',
    role: 'student'
  });
  console.log('Usuario registrado:', response.data);
} catch (error) {
  console.error('Error:', error.message);
}

// Login
try {
  const response = await authService.login('juan@example.com', 'Password123');
  console.log('Login exitoso:', response.data);
  // Se guardan automáticamente los tokens y datos del usuario
} catch (error) {
  console.error('Error:', error.message);
}

// Verificar si está autenticado
if (authService.isAuthenticated()) {
  const user = authService.getCurrentUser();
  console.log('Usuario actual:', user);
}

// Logout
await authService.logout();
```

### **Buscar Tutores**

```javascript
// Buscar tutores con filtros
try {
  const response = await tutorService.searchTutors({
    subject: 'Matemáticas',
    minPrice: 10,
    maxPrice: 50,
    location: 'Santo Domingo'
  });
  
  console.log('Tutores encontrados:', response.data);
  response.data.forEach(tutor => {
    console.log(`${tutor.User.firstName} - $${tutor.hourlyRate}/hr`);
  });
} catch (error) {
  console.error('Error:', error.message);
}
```

### **Crear Sesión de Tutoría**

```javascript
// Crear nueva sesión
try {
  const response = await sessionService.createSession({
    tutorId: 'tutor-uuid',
    subject: 'Matemáticas',
    description: 'Ayuda con álgebra',
    sessionType: 'online',
    startTime: '2024-01-15T10:00:00Z',
    endTime: '2024-01-15T11:00:00Z'
  });
  
  console.log('Sesión creada:', response.data);
  console.log('Link de Jitsi:', response.data.meetingUrl);
} catch (error) {
  console.error('Error:', error.message);
}
```

### **Chat en Tiempo Real**

```javascript
// Conectar Socket.io (se conecta automáticamente si está autenticado)
socketClient.connect();

// Unirse a una conversación
socketClient.joinConversation('user-uuid');

// Escuchar mensajes nuevos
socketClient.on('message:received', (message) => {
  console.log('Nuevo mensaje:', message);
  // Actualizar UI con el nuevo mensaje
  displayMessage(message);
});

// Enviar mensaje
socketClient.sendMessage(
  'receiver-uuid',
  'Hola! ¿Cómo estás?',
  'text'
);

// Indicar que estás escribiendo
let typingTimeout;
const messageInput = document.getElementById('message-input');
messageInput.addEventListener('input', () => {
  socketClient.startTyping('receiver-uuid');
  
  clearTimeout(typingTimeout);
  typingTimeout = setTimeout(() => {
    socketClient.stopTyping('receiver-uuid');
  }, 1000);
});

// Escuchar cuando alguien está escribiendo
socketClient.on('typing:start', (data) => {
  showTypingIndicator(data.userId);
});

socketClient.on('typing:stop', (data) => {
  hideTypingIndicator(data.userId);
});
```

### **Pagos con Stripe**

```javascript
// Crear intención de pago
try {
  const response = await paymentService.createPaymentIntent(
    50, // monto en USD
    'session-uuid' // ID de la sesión
  );
  
  const clientSecret = response.data.clientSecret;
  // Usar el clientSecret con Stripe Elements
  
} catch (error) {
  console.error('Error:', error.message);
}

// Obtener historial de pagos
const payments = await paymentService.getPayments({
  page: 1,
  limit: 10
});
```

## 🛡️ Protección de Páginas

### **Requerir Autenticación**

Agregar al inicio de cualquier página que requiera login:

```html
<script>
  // Verificar autenticación al cargar la página
  document.addEventListener('DOMContentLoaded', () => {
    if (!requireAuth()) {
      // El usuario será redirigido al login automáticamente
      return;
    }
    
    // Código de la página...
  });
</script>
```

### **Requerir Rol Específico**

```html
<script>
  document.addEventListener('DOMContentLoaded', () => {
    if (!requireRole('tutor')) {
      // Solo tutores pueden acceder
      return;
    }
    
    // Código para tutores...
  });
</script>
```

## 📱 Incluir Scripts en Páginas HTML

**Orden correcto de carga:**

```html
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Tu Página</title>
    
    <!-- CSS -->
    <link rel="stylesheet" href="/CSS/globals.css" />
    <link rel="stylesheet" href="/CSS/styleguide.css" />
    
    <!-- Socket.io Client (desde CDN) -->
    <script src="https://cdn.socket.io/4.6.1/socket.io.min.js"></script>
    
    <!-- Scripts del sistema (¡EN ESTE ORDEN!) -->
    <script src="/JS/config.js"></script>
    <script src="/JS/apiService.js"></script>
    <script src="/JS/authService.js"></script>
    <script src="/JS/services.js"></script>
    <script src="/JS/paymentMessageServices.js"></script>
    <script src="/JS/socketClient.js"></script>
</head>
<body>
    <!-- Contenedor de mensajes (opcional pero recomendado) -->
    <div id="message-container" style="display: none;"></div>
    
    <!-- Tu contenido aquí -->
    
    <!-- Script específico de la página (al final) -->
    <script src="/JS/tu-script.js"></script>
</body>
</html>
```

## ⚠️ Manejo de Errores

Todos los servicios manejan errores automáticamente y muestran mensajes apropiados:

```javascript
try {
  const response = await tutorService.searchTutors({});
} catch (error) {
  // El error ya fue procesado y el mensaje es legible
  if (error.message === CONFIG.ERROR_MESSAGES.UNAUTHORIZED) {
    // El usuario será redirigido al login automáticamente
  } else {
    // Mostrar el error al usuario
    showError(error.message);
  }
}
```

## 🔐 Variables de Entorno del Backend

Asegúrate de configurar el archivo `.env` en `backend/`:

```env
# Server
NODE_ENV=development
PORT=5000

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=schooling_db
DB_USER=postgres
DB_PASSWORD=tu_password

# JWT
JWT_SECRET=tu_secret_key_seguro
JWT_EXPIRES_IN=24h
JWT_REFRESH_SECRET=tu_refresh_secret
JWT_REFRESH_EXPIRES_IN=30d

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# SendGrid
SENDGRID_API_KEY=SG....
SENDGRID_FROM_EMAIL=noreply@schooling.com

# CORS
CORS_ORIGIN=http://localhost:3000,http://localhost:8000

# Frontend URL
FRONTEND_URL=http://localhost:8000
```

## 🧪 Probar la Integración

### **1. Test de Login**

1. Abre `http://localhost:8000/HTML/Login.html`
2. Usa credenciales de prueba o registra un usuario nuevo
3. Deberías ver en la consola del navegador:
   ```
   Socket.io connecting...
   Socket.io connected: <socket-id>
   Login exitoso
   ```

### **2. Test de Socket.io**

Abre la consola del navegador y verifica:

```javascript
// Verificar conexión
console.log('Socket conectado:', socketClient.isConnected());

// Verificar usuario actual
console.log('Usuario actual:', authService.getCurrentUser());
```

## 📝 Notas Importantes

1. **CORS**: El backend ya está configurado para aceptar peticiones desde `localhost:8000`

2. **Tokens**: Se guardan automáticamente en localStorage y se incluyen en todas las peticiones

3. **Refresh Token**: Si el token expira, se intenta refrescar automáticamente

4. **Socket.io**: Se conecta automáticamente cuando el usuario está autenticado

5. **Errores 401**: Redirigen automáticamente al login

## 🐛 Problemas Comunes

### **"Network Error" o "Connection Refused"**
- Asegúrate de que el backend esté corriendo en puerto 5000
- Verifica que no haya firewall bloqueando la conexión

### **"Unauthorized" al iniciar sesión**
- Verifica las credenciales
- Asegúrate de que la base de datos esté corriendo
- Revisa la consola del backend para más detalles

### **Socket.io no conecta**
- Verifica que Socket.io CDN esté cargado
- Asegúrate de que el token de autenticación sea válido
- Revisa la consola del navegador para errores

### **CORS Errors**
- Asegúrate de que el frontend esté en puerto 8000
- Verifica la configuración CORS_ORIGIN en el backend

## 📚 Recursos Adicionales

- **Documentación API**: `http://localhost:5000/api`
- **Health Check**: `http://localhost:5000/api/health`
- **Socket.io Events**: Ver `JS/socketClient.js` para lista completa de eventos

## 🎯 Próximos Pasos

1. ✅ Backend corriendo en puerto 5000
2. ✅ Frontend corriendo en puerto 8000
3. ✅ Servicios de integración creados
4. ✅ Login y registro conectados
5. 🔄 Actualizar páginas restantes (Main.html, Perfil.html, etc.)
6. 🔄 Implementar interfaces de chat
7. 🔄 Integrar Stripe Elements para pagos
8. 🔄 Agregar notificaciones en tiempo real

---

**¿Necesitas ayuda?** Revisa la consola del navegador y del backend para mensajes de error detallados.
