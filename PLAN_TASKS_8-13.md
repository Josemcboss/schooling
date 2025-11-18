# 📋 PLAN DE IMPLEMENTACIÓN - TASKS 8-13

## Fecha: 29 de Octubre de 2025

---

## 📊 Resumen de Tasks

| Task | Descripción | Complejidad | Prioridad |
|------|-------------|-------------|-----------|
| 8 | Chat Tiempo Real (Socket.io) | 🟠 Media | 1 |
| 9 | Módulo de Asignaciones (CRUD) | 🟠 Media | 2 |
| 10 | Calificaciones y Reportes | 🟡 Baja | 3 |
| 11 | Notificaciones (Time Real) | 🟡 Baja | 4 |
| 12 | Testing y Documentación | 🔴 Alta | 5 |
| 13 | Integración Frontend HTML/JS | 🟡 Baja | 6 |

---

## 🎯 TASK 8: Chat Tiempo Real con Socket.io

### Requisitos
- ✅ Servidor WebSocket con Socket.io
- ✅ Event listeners: join, send-message, typing, message-received
- ✅ Endpoints REST:
  - GET /api/chat/conversations
  - GET /api/chat/messages/:userId
  - POST /api/chat/messages
  - POST /api/chat/upload (máx 5MB)
- ✅ Ejemplo conexión frontend

### Archivos a Crear
```
backend/src/models/Message.js
backend/src/models/Conversation.js
backend/src/controllers/chatController.js
backend/src/routes/chatRoutes.js
backend/src/socket/chatSocket.js
frontend-examples/chat-example.html
frontend-examples/chat-client.js
```

### Endpoints
```javascript
GET    /api/chat/conversations      // Listar conversaciones del usuario
GET    /api/chat/messages/:userId   // Historial de mensajes
POST   /api/chat/messages          // Enviar mensaje
POST   /api/chat/upload            // Subir archivo (máx 5MB)
```

### Socket Events
```javascript
'join'           // Conectar a conversación
'send-message'   // Enviar mensaje
'typing'         // Indicador de escritura
'message-received' // Recibir mensaje en tiempo real
```

---

## 🎯 TASK 9: Módulo de Asignaciones

### Requisitos
- ✅ CRUD completo (POST, GET, PUT, DELETE)
- ✅ POST /api/assignments (solo tutores)
- ✅ GET /api/assignments?status
- ✅ PUT /api/assignments/:id/submit (solo estudiantes)
- ✅ POST /api/assignments/upload (file upload)
- ✅ Validación: inputs, deadline, rol

### Archivos a Crear
```
backend/src/models/Assignment.js
backend/src/controllers/assignmentController.js
backend/src/routes/assignmentRoutes.js
```

### Estados
```
pending     // No entregada
submitted   // Entregada
graded      // Calificada
```

### Endpoints
```javascript
POST   /api/assignments              // Crear (tutor)
GET    /api/assignments?status=X     // Listar por estado
PUT    /api/assignments/:id          // Editar (tutor)
PUT    /api/assignments/:id/submit   // Entregar (estudiante)
DELETE /api/assignments/:id          // Eliminar (tutor)
POST   /api/assignments/upload       // Upload archivo
```

---

## 🎯 TASK 10: Calificaciones y Reportes

### Requisitos
- ✅ POST /api/ratings (calificar)
- ✅ GET /api/ratings/:userId
- ✅ POST /api/reports
- ✅ GET /api/reports/student/:studentId
- ✅ Validaciones de negocio
- ✅ Notificaciones automáticas

### Archivos a Crear
```
backend/src/models/Rating.js
backend/src/models/Report.js
backend/src/controllers/ratingController.js
backend/src/controllers/reportController.js
backend/src/routes/ratingRoutes.js
backend/src/routes/reportRoutes.js
```

### Endpoints
```javascript
POST   /api/ratings                 // Crear calificación
GET    /api/ratings/:userId         // Ver calificaciones de usuario
PUT    /api/ratings/:id             // Actualizar calificación

POST   /api/reports                 // Crear reporte
GET    /api/reports/student/:id     // Ver reportes del estudiante
GET    /api/reports/:id             // Ver reporte específico
```

---

## 🎯 TASK 11: Notificaciones

### Requisitos
- ✅ GET /api/notifications
- ✅ PUT /api/notifications/:id/read
- ✅ PUT /api/notifications/read-all
- ✅ POST /api/notifications
- ✅ Socket.io para tiempo real
- ✅ Tipos: sesión, pago, chat, asignación, calificación

### Archivos (Ya existe):
```
backend/src/models/Notification.js (existente)
backend/src/controllers/notificationController.js (crear/mejorar)
backend/src/routes/notificationRoutes.js (crear/mejorar)
```

### Tipos de Notificaciones
```javascript
'session'       // Nueva sesión
'payment'       // Pago procesado
'chat'          // Nuevo mensaje
'assignment'    // Nueva asignación
'rating'        // Nueva calificación
'report'        // Nuevo reporte
```

---

## 🎯 TASK 12: Testing y Documentación

### Requisitos
- ✅ Jest + Supertest
- ✅ Swagger en /api-docs
- ✅ Ejemplos para cada endpoint
- ✅ Casos de error y éxito
- ✅ Flujos completos

### Archivos a Crear
```
backend/__tests__/auth.test.js
backend/__tests__/chat.test.js
backend/__tests__/assignments.test.js
backend/src/swagger/swaggerConfig.js
backend/src/swagger/swaggerDocs.js
docs/API.md
docs/TESTING.md
```

### Configuración
```json
{
  "jest": {
    "testEnvironment": "node",
    "coveragePathIgnorePatterns": ["/node_modules/"]
  }
}
```

---

## 🎯 TASK 13: Integración Frontend HTML/JS

### Requisitos
- ✅ CORS configurado correctamente
- ✅ Ejemplos de fetch para login
- ✅ Requests autenticados (Bearer token)
- ✅ Socket.io client
- ✅ Todos endpoints retornan JSON

### Archivos a Crear
```
frontend-examples/auth-example.html
frontend-examples/chat-example.html
frontend-examples/assignments-example.html
frontend-examples/api-reference.md
```

### Ejemplos Incluir
```javascript
// Fetch con autenticación
fetch('/api/endpoint', {
    method: 'POST',
    headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
    },
    body: JSON.stringify({...})
})

// Socket.io client
const socket = io('http://localhost:5000', {
    auth: { token: localStorage.getItem('token') }
});
```

---

## 📅 Timeline Estimado

| Task | Tiempo |
|------|--------|
| TASK 8 (Chat) | 1.5h |
| TASK 9 (Asignaciones) | 1h |
| TASK 10 (Calificaciones) | 1h |
| TASK 11 (Notificaciones) | 1h |
| TASK 12 (Testing) | 2h |
| TASK 13 (Frontend) | 1h |
| **TOTAL** | **~7.5h** |

---

## ✅ Checklist de Implementación

### TASK 8
- [ ] Modelos Message y Conversation
- [ ] ChatSocket event listeners
- [ ] ChatController endpoints
- [ ] ChatRoutes
- [ ] Frontend example
- [ ] Documentación

### TASK 9
- [ ] Modelo Assignment
- [ ] AssignmentController
- [ ] AssignmentRoutes
- [ ] Validaciones
- [ ] Upload handler
- [ ] Tests

### TASK 10
- [ ] Modelos Rating y Report
- [ ] Controllers
- [ ] Routes
- [ ] Notificaciones automáticas
- [ ] Validaciones

### TASK 11
- [ ] Controller mejorado
- [ ] Routes mejoradas
- [ ] Socket.io integration
- [ ] Tipos de notificaciones

### TASK 12
- [ ] Jest setup
- [ ] Tests unitarios
- [ ] Tests de integración
- [ ] Swagger setup
- [ ] Documentación

### TASK 13
- [ ] CORS config
- [ ] Ejemplos HTML
- [ ] API reference
- [ ] Guía de integración

---

## 🔒 Consideraciones de Seguridad

- ✅ Validación de rol en cada endpoint
- ✅ Sanitización de inputs
- ✅ Rate limiting en endpoints críticos
- ✅ Validación de archivos (tipo, tamaño)
- ✅ SQL injection prevention (ORM)
- ✅ CORS whitelist
- ✅ JWT validation

---

## 📦 Dependencias Nuevas Necesarias

```json
{
  "dependencies": {
    "socket.io": "^4.5.0",
    "multer": "^1.4.5"
  },
  "devDependencies": {
    "jest": "^29.0.0",
    "supertest": "^6.3.0",
    "swagger-jsdoc": "^6.2.0",
    "swagger-ui-express": "^5.0.0"
  }
}
```

---

## 🚀 Orden de Implementación

1. **TASK 8** - Proporciona base para chat en tiempo real
2. **TASK 9** - Sistema de asignaciones independiente
3. **TASK 10** - Usa sesiones y asignaciones
4. **TASK 11** - Soporte para todas las notificaciones
5. **TASK 12** - Testing de todo lo anterior
6. **TASK 13** - Ejemplos de integración

---

**Versión:** 1.0  
**Estado:** 📋 PLANEADO  
**Siguiente Paso:** Comenzar TASK 8
