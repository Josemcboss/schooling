# TASK 11: Guía de Notificaciones en Tiempo Real

## 📋 Descripción General

El módulo de notificaciones en tiempo real ha sido completamente mejorado con:
- ✅ **Controller completo** (notificationController.js - 445 líneas)
- ✅ **Rutas REST** (notificationRoutes.js - 80 líneas)  
- ✅ **Socket.io en tiempo real** (notificationSocket.js - 290 líneas)
- ✅ **Ejemplo frontend** (notifications-example.html - 1000+ líneas)
- ✅ **Integración backend** (routes/index.js, socket/index.js)

---

## 📦 Archivos Creados

### 1. **notificationController.js** (445 líneas)
Ubicación: `backend/src/controllers/notificationController.js`

**Métodos principales:**
- `getNotifications()` - GET /api/notifications (con filtros: read, type, limit, offset)
- `getUnreadCount()` - GET /api/notifications/unread/count
- `getNotificationById(id)` - GET /api/notifications/:id
- `markAsRead(id)` - PATCH /api/notifications/:id/read
- `markBatchAsRead(ids)` - PATCH /api/notifications/batch/read (operación batch)
- `markAllAsRead()` - PATCH /api/notifications/mark-all-read
- `deleteNotification(id)` - DELETE /api/notifications/:id
- `deleteBatch(ids)` - DELETE /api/notifications/batch/delete
- `clearAll()` - DELETE /api/notifications/clear-all
- `createNotification()` - POST /api/notifications (admin only)
- `sendNotification()` - Helper interno para enviar + Socket.io
- `getStats()` - GET /api/notifications/stats

### 2. **notificationRoutes.js** (80 líneas)
Ubicación: `backend/src/routes/notificationRoutes.js`

**Endpoints:**
```
GET    /api/notifications
GET    /api/notifications/unread/count
GET    /api/notifications/stats
GET    /api/notifications/:id
PATCH  /api/notifications/:id/read
PATCH  /api/notifications/batch/read
PATCH  /api/notifications/mark-all-read
DELETE /api/notifications/:id
DELETE /api/notifications/batch/delete
DELETE /api/notifications/clear-all
POST   /api/notifications (admin only)
```

### 3. **notificationSocket.js** (290 líneas)
Ubicación: `backend/src/socket/notificationSocket.js`

**Funciones exportadas:**
- `initializeNotificationHandlers(io, socket)` - Inicializar handlers para un socket
- `sendNotificationToUser(io, userId, data)` - Enviar a usuario específico
- `broadcastNotification(io, userIds, data)` - Broadcast a múltiples usuarios
- `notifyListUpdate(io, userId, updateType)` - Notificar cambios en lista

**Eventos Socket.io:**
```
Client → Server:
- notification-read         → Marcar individual como leída
- notification-read-batch   → Marcar múltiples como leídas
- notification-deleted      → Eliminar individual
- notification-delete-batch → Eliminar múltiples
- request-notification-list → Solicitar lista actualizada
- request-unread-count      → Solicitar contador

Server → Client:
- notification-received         → Nueva notificación
- notification-marked-read      → Confirmación de lectura
- notification-batch-marked-read → Confirmación batch
- notification-removed          → Confirmación de eliminación
- notification-batch-removed    → Confirmación batch
- unread-count-updated          → Actualización de contador
- notification-error            → Error
```

### 4. **notifications-example.html** (1000+ líneas)
Ubicación: `HTML/notifications-example.html`

**Características:**
- UI moderna con Bootstrap 5.3
- Sidebar con filtros por tipo (session, message, assignment, payment, rating, etc.)
- Estadísticas en tiempo real
- Búsqueda y filtrado avanzado
- Operaciones batch (marcar como leído, eliminar)
- Modales para detalles y confirmación
- Integración Socket.io en tiempo real
- Formato responsivo
- Indicador de conexión en vivo

---

## 🔌 Tipos de Notificaciones Soportados

```javascript
const validTypes = [
  'session',      // Sesión agendada/cancelada/completada
  'payment',      // Pago procesado/fallido/reembolso
  'message',      // Nuevo mensaje en chat
  'assignment',   // Asignación creada/calificada/comentada
  'rating',       // Calificación recibida
  'report',       // Reporte/problema reportado
  'reminder',     // Recordatorio de sesión próxima
  'system',       // Mantenimiento/actualizaciones sistema
  'promotion',    // Promociones/ofertas
  'alert'         // Alertas importantes
];
```

---

## 🚀 Integración con Otros Módulos

### De Session (Crear sesión → Notificar estudiante)
```javascript
const { sendNotificationToUser } = require('../socket/notificationSocket');

// En sessionController.js, al crear sesión:
const notification = await notificationController.sendNotification(
  studentId,
  {
    type: 'session',
    title: 'Nueva sesión agendada',
    message: `Tu tutor ${tutorName} ha agendado una sesión para ${sessionDate}`,
    data: { sessionId },
    deliveryMethods: ['system', 'email']
  },
  io
);
```

### De Payment (Pago procesado → Notificar ambos)
```javascript
// Al completar pago:
await notificationController.sendNotification(studentId, {
  type: 'payment',
  title: 'Pago procesado',
  message: 'Tu pago de $X ha sido procesado exitosamente'
}, io);

await notificationController.sendNotification(tutorId, {
  type: 'payment',
  title: 'Pago recibido',
  message: 'Has recibido $X de pago de sesión'
}, io);
```

### De Assignment (Crear asignación → Notificar estudiantes)
```javascript
// Al crear asignación:
const students = [...]; // array de studentIds
for (const studentId of students) {
  await notificationController.sendNotification(studentId, {
    type: 'assignment',
    title: 'Nueva asignación: Algebra',
    message: 'Tu tutor ha creado una nueva asignación',
    data: { assignmentId, dueDate }
  }, io);
}
```

### De Rating (Calificación recibida → Notificar tutor)
```javascript
// Al calificar:
await notificationController.sendNotification(tutorId, {
  type: 'rating',
  title: `${studentName} te calificó con ${rating} estrellas`,
  message: comment,
  data: { ratingId, sessionId }
}, io);
```

---

## 📱 Uso del Cliente (Frontend)

### API Service (Vanilla JS)
```javascript
// Obtener todas las notificaciones
const response = await fetch('/api/notifications', {
  headers: { 'Authorization': `Bearer ${token}` }
});
const notifications = await response.json();

// Obtener sin leer
const response = await fetch('/api/notifications?read=false', {
  headers: { 'Authorization': `Bearer ${token}` }
});

// Obtener por tipo
const response = await fetch('/api/notifications?type=session', {
  headers: { 'Authorization': `Bearer ${token}` }
});

// Marcar como leída
await fetch('/api/notifications/{id}/read', {
  method: 'PATCH',
  headers: { 'Authorization': `Bearer ${token}` }
});

// Marcar batch como leídas
await fetch('/api/notifications/batch/read', {
  method: 'PATCH',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    notificationIds: ['id1', 'id2', 'id3']
  })
});

// Eliminar
await fetch('/api/notifications/{id}', {
  method: 'DELETE',
  headers: { 'Authorization': `Bearer ${token}` }
});

// Eliminar batch
await fetch('/api/notifications/batch/delete', {
  method: 'DELETE',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    notificationIds: ['id1', 'id2']
  })
});

// Obtener contador de sin leer
const response = await fetch('/api/notifications/unread/count', {
  headers: { 'Authorization': `Bearer ${token}` }
});
const { unreadCount } = await response.json();
```

### Socket.io Events (Real-time)
```javascript
const socket = io('http://localhost:5000', {
  auth: { token: authToken }
});

// Escuchar nuevas notificaciones
socket.on('notification-received', (data) => {
  console.log('Nueva notificación:', data);
  // { id, type, title, message, data, createdAt, timestamp }
});

// Escuchar actualización de contador
socket.on('unread-count-updated', (data) => {
  console.log('Sin leer:', data.unreadCount);
  updateBadgeCount(data.unreadCount);
});

// Solicitar lista actualizada
socket.emit('request-notification-list', {
  limit: 20,
  offset: 0,
  unreadOnly: false
});

// Escuchar lista
socket.on('notification-list', (data) => {
  console.log('Notificaciones:', data.notifications);
});

// Marcar como leída via Socket.io
socket.emit('notification-read', {
  notificationId: 'uuid'
});

// Escuchar confirmación
socket.on('notification-marked-read', (data) => {
  console.log('Marcada como leída:', data);
});

// Eliminar via Socket.io
socket.emit('notification-deleted', {
  notificationId: 'uuid'
});

// Escuchar confirmación
socket.on('notification-removed', (data) => {
  console.log('Eliminada:', data);
});
```

---

## ✅ Testing de Endpoints

### Con curl/Postman:

**1. Obtener todas las notificaciones**
```bash
curl -X GET "http://localhost:5000/api/notifications" \
  -H "Authorization: Bearer TOKEN"
```

**2. Obtener sin leer**
```bash
curl -X GET "http://localhost:5000/api/notifications?read=false" \
  -H "Authorization: Bearer TOKEN"
```

**3. Obtener por tipo**
```bash
curl -X GET "http://localhost:5000/api/notifications?type=session" \
  -H "Authorization: Bearer TOKEN"
```

**4. Obtener sin leer count**
```bash
curl -X GET "http://localhost:5000/api/notifications/unread/count" \
  -H "Authorization: Bearer TOKEN"
```

**5. Obtener estadísticas**
```bash
curl -X GET "http://localhost:5000/api/notifications/stats" \
  -H "Authorization: Bearer TOKEN"
```

**6. Marcar como leída**
```bash
curl -X PATCH "http://localhost:5000/api/notifications/{id}/read" \
  -H "Authorization: Bearer TOKEN"
```

**7. Marcar batch como leídas**
```bash
curl -X PATCH "http://localhost:5000/api/notifications/batch/read" \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"notificationIds": ["id1", "id2"]}'
```

**8. Marcar todas como leídas**
```bash
curl -X PATCH "http://localhost:5000/api/notifications/mark-all-read" \
  -H "Authorization: Bearer TOKEN"
```

**9. Eliminar notificación**
```bash
curl -X DELETE "http://localhost:5000/api/notifications/{id}" \
  -H "Authorization: Bearer TOKEN"
```

**10. Eliminar batch**
```bash
curl -X DELETE "http://localhost:5000/api/notifications/batch/delete" \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"notificationIds": ["id1", "id2"]}'
```

**11. Limpiar todas**
```bash
curl -X DELETE "http://localhost:5000/api/notifications/clear-all" \
  -H "Authorization: Bearer TOKEN"
```

---

## 📊 Estructura de Datos

### Modelo Notification (BD)
```javascript
{
  id: UUID,                    // PK
  userId: UUID,                // FK → User (CASCADE)
  type: ENUM,                  // Tipo de notificación
  title: STRING(200),          // Titulo (1-200 caracteres)
  message: TEXT,               // Mensaje largo (opcional)
  data: JSONB,                 // Datos adicionales
  deliveryMethods: ARRAY,      // ['system', 'email', 'push']
  relatedId: UUID,             // ID de entidad relacionada
  isRead: BOOLEAN,             // Leída o no
  readAt: TIMESTAMP,           // Fecha de lectura
  createdAt: TIMESTAMP,        // Creada
  updatedAt: TIMESTAMP         // Actualizada
}
```

### Response API
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "userId": "uuid",
      "type": "session",
      "title": "Nueva sesión",
      "message": "Tu tutor agendó una sesión",
      "data": { "sessionId": "uuid" },
      "deliveryMethods": ["system"],
      "isRead": false,
      "readAt": null,
      "createdAt": "2024-01-15T10:30:00Z",
      "updatedAt": "2024-01-15T10:30:00Z",
      "user": {
        "id": "uuid",
        "firstName": "Juan",
        "lastName": "Gómez",
        "email": "juan@example.com"
      }
    }
  ],
  "total": 15,
  "page": 1,
  "pages": 1
}
```

---

## 🔒 Seguridad y Validaciones

✅ **Autenticación JWT:** Todas las rutas requieren token válido
✅ **Autorización:** Usuarios solo ven/modifican sus propias notificaciones
✅ **Sanitización:** Inputs validados y sanitizados
✅ **Rate limiting:** API limitada globalmente
✅ **Batch operations:** Límite de 1000 items por request
✅ **Admin only:** POST /api/notifications requiere rol admin

---

## 🎯 Próximos Pasos (TASK 12)

- [ ] Crear tests unitarios para notificationController
- [ ] Crear tests de integración para endpoints
- [ ] Crear tests de Socket.io events
- [ ] Documentar en Swagger/OpenAPI
- [ ] Coverage mínimo 80%

---

## 📝 Checklist de Verificación

- [x] notificationController.js con todos los métodos
- [x] notificationRoutes.js con endpoints REST
- [x] notificationSocket.js con handlers Socket.io
- [x] notifications-example.html con UI completa
- [x] Integración en routes/index.js
- [x] Integración en socket/index.js
- [x] Funciones helper de Socket.io
- [x] Documentación de tipos de notificaciones
- [x] Ejemplos de integración con otros módulos
- [x] Testing manual con curl/Postman
- [ ] Testing unitario (TASK 12)
- [ ] Documentación Swagger (TASK 12)

---

## 📞 Soporte

Para preguntas sobre la integración de notificaciones, consultar:
- `backend/src/controllers/notificationController.js` - Lógica de negocio
- `backend/src/socket/notificationSocket.js` - Eventos en tiempo real
- `HTML/notifications-example.html` - Implementación frontend

---

**Estado:** ✅ TASK 11 COMPLETADO  
**Fecha:** 2024-01-15  
**Versión:** 1.0.0  
**Próximo:** TASK 12 - Testing y Documentación
