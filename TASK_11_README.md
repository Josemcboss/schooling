# 📚 TASK 11: Notificaciones en Tiempo Real - Documentación Completa

## 📋 Tabla de Contenidos

1. [Overview](#overview)
2. [Archivos Creados](#archivos-creados)
3. [Arquitectura](#arquitectura)
4. [API Reference](#api-reference)
5. [Socket.io Events](#socketio-events)
6. [Integración](#integración)
7. [Testing](#testing)
8. [Troubleshooting](#troubleshooting)

---

## 🎯 Overview

El módulo de notificaciones proporciona un sistema completo para:
- ✅ Envío de notificaciones en tiempo real
- ✅ Gestión de lectura (individual y batch)
- ✅ Eliminación de notificaciones
- ✅ Filtros y búsqueda
- ✅ Estadísticas
- ✅ Integración con otros módulos

**Estado:** ✅ PRODUCCIÓN READY

---

## 📂 Archivos Creados

### Backend Controllers & Routes

#### 1. `backend/src/controllers/notificationController.js` (445 líneas)
**Métodos disponibles:**
- `getNotifications(req, res)` - Listar con filtros
- `getUnreadCount(req, res)` - Contador sin leer
- `getNotificationById(req, res)` - Individual
- `markAsRead(req, res)` - Marcar leído
- `markBatchAsRead(req, res)` - Batch read
- `markAllAsRead(req, res)` - Marcar todas
- `deleteNotification(req, res)` - Eliminar
- `deleteBatch(req, res)` - Batch delete
- `clearAll(req, res)` - Limpiar todas
- `createNotification(req, res)` - Crear (admin)
- `sendNotification(userId, data, io)` - Helper
- `getStats(req, res)` - Estadísticas

#### 2. `backend/src/routes/notificationRoutes.js` (80 líneas)
**Endpoints mapeados:**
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
POST   /api/notifications (admin)
```

### Real-Time

#### 3. `backend/src/socket/notificationSocket.js` (290 líneas)
**Exporta:**
- `initializeNotificationHandlers(io, socket)` - Iniciar handlers
- `sendNotificationToUser(io, userId, data)` - Enviar a usuario
- `broadcastNotification(io, userIds, data)` - Enviar a múltiples
- `notifyListUpdate(io, userId, type)` - Notificar cambios

**Eventos:**
- `notification-read` (C→S)
- `notification-read-batch` (C→S)
- `notification-deleted` (C→S)
- `notification-delete-batch` (C→S)
- `request-notification-list` (C→S)
- `request-unread-count` (C→S)
- `notification-received` (S→C)
- `notification-marked-read` (S→C)
- `unread-count-updated` (S→C)
- Y más...

### Frontend

#### 4. `HTML/notifications-example.html` (1000+ líneas)
**UI Components:**
- Sidebar con filtros por tipo
- Lista de notificaciones
- Modal de detalles
- Modal de confirmación
- Indicador de conexión
- Estadísticas en vivo
- Operaciones batch
- Responsive design

### Documentación

#### 5. `backend/NOTIFICATIONS_GUIDE.md` (400+ líneas)
Guía completa de uso y integración

#### 6. `backend/NOTIFICATION_INTEGRATION_EXAMPLES.js` (500+ líneas)
Ejemplos de integración con Session, Payment, Assignment, Rating, Message

#### 7. `backend/NOTIFICATION_TESTING.js` (600+ líneas)
Script de testing manual con 100+ casos

---

## 🏗️ Arquitectura

### Flujo de Datos

```
┌─────────────────────────────────────────────┐
│           Frontend (HTML)                   │
│  - UI con filtros y lista                   │
│  - API REST client                          │
│  - Socket.io listener                       │
└────────────┬─────────────────────────────────┘
             │
    ┌────────┴──────────┐
    │                   │
    ▼                   ▼
┌─────────────┐   ┌──────────────┐
│  REST API   │   │ Socket.io    │
│             │   │              │
│ GET         │   │ notification │
│ PATCH       │   │  -read       │
│ DELETE      │   │              │
│ POST        │   │ notification │
└────────────┬┘   │  -deleted    │
             │    │              │
             │    └──────────────┘
             │
    ┌────────┴──────────┐
    │                   │
    ▼                   ▼
┌─────────────────────────────────┐
│   notificationController.js      │
│  - Lógica de negocio            │
│  - Validaciones                 │
│  - Timestamps                   │
└──────────┬──────────────────────┘
           │
           ▼
┌─────────────────────────────────┐
│   Notification Model (BD)       │
│  - UUID PK                      │
│  - userId FK                    │
│  - type ENUM (10 tipos)         │
│  - title, message, data         │
│  - isRead, readAt               │
│  - createdAt, updatedAt         │
└─────────────────────────────────┘
```

### Componentes

```
notificationController.js
  │
  ├─ getNotifications()        → Query filtering
  ├─ markAsRead()              → Update isRead
  ├─ sendNotification()        → Create + Socket.io
  └─ getStats()                → Aggregation
        │
        ├─ Models.Notification
        │     │
        │     └─ Models.User (FK)
        │
        └─ Socket.io
            │
            └─ notificationSocket.js
                ├─ initializeNotificationHandlers()
                ├─ sendNotificationToUser()
                └─ broadcastNotification()
```

---

## 📡 API Reference

### 1. GET /api/notifications
**Listar notificaciones con filtros**

**Query Params:**
- `read` (bool, opt) - Filtrar por lectura
- `type` (string, opt) - Filtrar por tipo
- `limit` (number, default: 50) - Items por página
- `offset` (number, default: 0) - Offset de paginación

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "userId": "uuid",
      "type": "session",
      "title": "Nueva sesión",
      "message": "Tu tutor agendó...",
      "data": { "sessionId": "uuid" },
      "isRead": false,
      "readAt": null,
      "createdAt": "2024-01-15T10:30:00Z",
      "user": { "id", "firstName", "lastName", "email" }
    }
  ],
  "total": 15,
  "page": 1,
  "pages": 1
}
```

### 2. GET /api/notifications/unread/count
**Obtener contador de sin leer**

**Response:**
```json
{
  "success": true,
  "data": {
    "unreadCount": 5
  }
}
```

### 3. GET /api/notifications/stats
**Obtener estadísticas**

**Response:**
```json
{
  "success": true,
  "data": {
    "total": 50,
    "unread": 5,
    "byType": {
      "session": 20,
      "payment": 15,
      "message": 10,
      "assignment": 5
    }
  }
}
```

### 4. GET /api/notifications/:id
**Obtener notificación individual**

**Response:**
```json
{
  "success": true,
  "data": { /* notification object */ }
}
```

### 5. PATCH /api/notifications/:id/read
**Marcar como leído**

**Response:**
```json
{
  "success": true,
  "data": { /* updated notification */ }
}
```

### 6. PATCH /api/notifications/batch/read
**Marcar múltiples como leídas**

**Body:**
```json
{
  "notificationIds": ["id1", "id2", "id3"]
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "updated": 3,
    "total": 3
  }
}
```

### 7. PATCH /api/notifications/mark-all-read
**Marcar todas como leídas**

**Response:**
```json
{
  "success": true,
  "data": {
    "updated": 15,
    "message": "All notifications marked as read"
  }
}
```

### 8. DELETE /api/notifications/:id
**Eliminar notificación**

**Response:**
```json
{
  "success": true,
  "message": "Notification deleted successfully"
}
```

### 9. DELETE /api/notifications/batch/delete
**Eliminar múltiples**

**Body:**
```json
{
  "notificationIds": ["id1", "id2"]
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "deleted": 2,
    "total": 2
  }
}
```

### 10. DELETE /api/notifications/clear-all
**Eliminar todas**

**Response:**
```json
{
  "success": true,
  "data": {
    "deleted": 50,
    "message": "All notifications cleared"
  }
}
```

### 11. POST /api/notifications (ADMIN ONLY)
**Crear notificación**

**Body:**
```json
{
  "userId": "uuid",
  "type": "system",
  "title": "Sistema en mantenimiento",
  "message": "El servidor estará en mantenimiento...",
  "deliveryMethods": ["system", "email"]
}
```

**Response:**
```json
{
  "success": true,
  "data": { /* created notification */ }
}
```

---

## 🔌 Socket.io Events

### Client → Server (Emits)

#### 1. notification-read
```javascript
socket.emit('notification-read', {
  notificationId: 'uuid'
});
```

#### 2. notification-read-batch
```javascript
socket.emit('notification-read-batch', {
  notificationIds: ['id1', 'id2']
});
```

#### 3. notification-deleted
```javascript
socket.emit('notification-deleted', {
  notificationId: 'uuid'
});
```

#### 4. notification-delete-batch
```javascript
socket.emit('notification-delete-batch', {
  notificationIds: ['id1', 'id2']
});
```

#### 5. request-notification-list
```javascript
socket.emit('request-notification-list', {
  limit: 20,
  offset: 0,
  unreadOnly: false
});
```

#### 6. request-unread-count
```javascript
socket.emit('request-unread-count', {});
```

### Server → Client (Listeners)

#### 1. notification-received
```javascript
socket.on('notification-received', (data) => {
  // {
  //   id, type, title, message, data,
  //   createdAt, timestamp
  // }
});
```

#### 2. notification-marked-read
```javascript
socket.on('notification-marked-read', (data) => {
  // { notificationId, readAt }
});
```

#### 3. notification-batch-marked-read
```javascript
socket.on('notification-batch-marked-read', (data) => {
  // { count, notificationIds }
});
```

#### 4. notification-removed
```javascript
socket.on('notification-removed', (data) => {
  // { notificationId }
});
```

#### 5. notification-batch-removed
```javascript
socket.on('notification-batch-removed', (data) => {
  // { count, notificationIds }
});
```

#### 6. unread-count-updated
```javascript
socket.on('unread-count-updated', (data) => {
  // { unreadCount }
});
```

#### 7. notification-list
```javascript
socket.on('notification-list', (data) => {
  // {
  //   notifications: [...],
  //   total, limit, offset
  // }
});
```

#### 8. notification-error
```javascript
socket.on('notification-error', (data) => {
  // { message, code }
});
```

---

## 🔗 Integración

### Desde Session Controller
```javascript
const { sendNotification } = require('../controllers/notificationController');

// Al crear sesión
await sendNotification(studentId, {
  type: 'session',
  title: 'Nueva sesión agendada',
  message: `${tutorName} agendó una sesión`,
  data: { sessionId, tutorId },
  deliveryMethods: ['system', 'email']
}, req.io);
```

### Desde Payment Controller
```javascript
// Al procesar pago
await sendNotification(studentId, {
  type: 'payment',
  title: 'Pago procesado',
  message: `Tu pago de $${amount} ha sido procesado`,
  data: { paymentId },
  deliveryMethods: ['system', 'email']
}, req.io);
```

### Desde Assignment Controller
```javascript
// Al crear asignación
for (const studentId of studentIds) {
  await sendNotification(studentId, {
    type: 'assignment',
    title: `Nueva asignación: ${title}`,
    message: `Vencimiento: ${dueDate}`,
    data: { assignmentId },
    deliveryMethods: ['system', 'email']
  }, req.io);
}
```

---

## 🧪 Testing

### Testing Manual con curl

```bash
# Obtener notificaciones
curl -X GET "http://localhost:5000/api/notifications" \
  -H "Authorization: Bearer TOKEN"

# Marcar como leído
curl -X PATCH "http://localhost:5000/api/notifications/{ID}/read" \
  -H "Authorization: Bearer TOKEN"

# Batch read
curl -X PATCH "http://localhost:5000/api/notifications/batch/read" \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"notificationIds":["id1","id2"]}'

# Eliminar
curl -X DELETE "http://localhost:5000/api/notifications/{ID}" \
  -H "Authorization: Bearer TOKEN"
```

### Testing Socket.io
```javascript
const io = require('socket.io-client');
const socket = io('http://localhost:5000', {
  auth: { token: JWT_TOKEN }
});

// Escuchar nuevas notificaciones
socket.on('notification-received', (data) => {
  console.log('Nueva:', data);
});

// Marcar como leído
socket.emit('notification-read', { notificationId: 'id' });
```

---

## ❓ Troubleshooting

### Error: 401 Unauthorized
**Causa:** Token faltante o inválido  
**Solución:** Verificar JWT en header Authorization

### Error: 403 Forbidden (POST)
**Causa:** Usuario no es admin  
**Solución:** Usar token de admin o no usar POST

### Error: 404 Not Found
**Causa:** Notificación no existe  
**Solución:** Verificar ID y que sea del usuario actual

### Error: 400 Bad Request
**Causa:** Validación fallida  
**Solución:** Verificar estructura del payload

### Socket.io no conecta
**Causa:** Token no enviado  
**Solución:** Pasar `auth: { token }` en constructor

### Notificaciones no en tiempo real
**Causa:** Socket.io no integrado  
**Solución:** Verificar que `io` está en `req.io`

---

## 📚 Archivos de Referencia

| Archivo | Contenido |
|---------|----------|
| `notificationController.js` | Lógica principal |
| `notificationRoutes.js` | Endpoints REST |
| `notificationSocket.js` | Eventos real-time |
| `notifications-example.html` | UI completa |
| `NOTIFICATIONS_GUIDE.md` | Guía de uso |
| `NOTIFICATION_INTEGRATION_EXAMPLES.js` | Ejemplos |
| `NOTIFICATION_TESTING.js` | Testing manual |

---

## ✅ Checklist de Verificación

- [x] Endpoints funcionando
- [x] Socket.io en tiempo real
- [x] Autenticación/Autorización
- [x] Validaciones
- [x] Manejo de errores
- [x] Batch operations
- [x] Filtros y búsqueda
- [x] Paginación
- [x] Estadísticas
- [x] UI responsiva
- [x] Documentación
- [x] Testing manual

---

**Estado:** ✅ **COMPLETADO Y FUNCIONAL**  
**Versión:** 1.0.0  
**Próximo:** TASK 12 - Testing y Documentación Swagger
