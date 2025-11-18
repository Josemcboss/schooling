/**
 * TESTING MANUAL DE NOTIFICACIONES
 * Script para probar todos los endpoints y eventos Socket.io
 * 
 * Ejecutar desde Postman, Insomnia, o curl
 */

// ============================================
// 0. SETUP INICIAL
// ============================================

// Base URL
const API = 'http://localhost:5000/api';

// Token de autenticación (obtener del login)
const TOKEN = 'your-jwt-token-here';

// Headers por defecto
const HEADERS = {
  'Authorization': `Bearer ${TOKEN}`,
  'Content-Type': 'application/json'
};

// ============================================
// 1. GET ENDPOINTS (SIN PARÁMETROS)
// ============================================

// TEST 1.1: Obtener todas las notificaciones
{
  method: 'GET',
  url: `${API}/notifications`,
  headers: HEADERS
}
// Respuesta esperada: 200 OK, array de notificaciones

// TEST 1.2: Obtener solo sin leer
{
  method: 'GET',
  url: `${API}/notifications?read=false`,
  headers: HEADERS
}
// Respuesta esperada: 200 OK, solo notificaciones sin leer

// TEST 1.3: Filtrar por tipo (session)
{
  method: 'GET',
  url: `${API}/notifications?type=session`,
  headers: HEADERS
}
// Respuesta esperada: 200 OK, solo de tipo session

// TEST 1.4: Filtrar por tipo (payment)
{
  method: 'GET',
  url: `${API}/notifications?type=payment`,
  headers: HEADERS
}
// Respuesta esperada: 200 OK, solo de tipo payment

// TEST 1.5: Paginación
{
  method: 'GET',
  url: `${API}/notifications?limit=10&offset=0`,
  headers: HEADERS
}
// Respuesta esperada: 200 OK, 10 items, página 1

// TEST 1.6: Combinar filtros
{
  method: 'GET',
  url: `${API}/notifications?read=false&type=assignment&limit=5`,
  headers: HEADERS
}
// Respuesta esperada: 200 OK, asignaciones sin leer

// TEST 1.7: Obtener contador de sin leer
{
  method: 'GET',
  url: `${API}/notifications/unread/count`,
  headers: HEADERS
}
// Respuesta esperada: { "unreadCount": X }

// TEST 1.8: Obtener estadísticas
{
  method: 'GET',
  url: `${API}/notifications/stats`,
  headers: HEADERS
}
// Respuesta esperada: { total, unread, byType: {...} }

// TEST 1.9: Obtener notificación individual (reemplazar ID)
{
  method: 'GET',
  url: `${API}/notifications/{NOTIFICATION_ID}`,
  headers: HEADERS
}
// Respuesta esperada: 200 OK, notificación individual

// ============================================
// 2. PATCH ENDPOINTS (LECTURA)
// ============================================

// TEST 2.1: Marcar como leído (individual)
{
  method: 'PATCH',
  url: `${API}/notifications/{NOTIFICATION_ID}/read`,
  headers: HEADERS,
  body: {} // Sin body requerido
}
// Respuesta esperada: 200 OK, notificación marcada como leída

// TEST 2.2: Marcar múltiples como leídas (batch)
{
  method: 'PATCH',
  url: `${API}/notifications/batch/read`,
  headers: HEADERS,
  body: {
    notificationIds: [
      'id1',
      'id2',
      'id3'
    ]
  }
}
// Respuesta esperada: 200 OK, { updated: 3, total: 3 }

// TEST 2.3: Marcar todas como leídas
{
  method: 'PATCH',
  url: `${API}/notifications/mark-all-read`,
  headers: HEADERS,
  body: {}
}
// Respuesta esperada: 200 OK, { updated: X, message: "..." }

// TEST 2.4: Error - Batch vacío
{
  method: 'PATCH',
  url: `${API}/notifications/batch/read`,
  headers: HEADERS,
  body: {
    notificationIds: []
  }
}
// Respuesta esperada: 400 Bad Request, "notificationIds array is required"

// TEST 2.5: Error - Sin array
{
  method: 'PATCH',
  url: `${API}/notifications/batch/read`,
  headers: HEADERS,
  body: {
    notificationIds: 'not-an-array'
  }
}
// Respuesta esperada: 400 Bad Request, "notificationIds array is required"

// ============================================
// 3. DELETE ENDPOINTS
// ============================================

// TEST 3.1: Eliminar notificación individual
{
  method: 'DELETE',
  url: `${API}/notifications/{NOTIFICATION_ID}`,
  headers: HEADERS
}
// Respuesta esperada: 200 OK, { success: true }

// TEST 3.2: Eliminar múltiples (batch)
{
  method: 'DELETE',
  url: `${API}/notifications/batch/delete`,
  headers: HEADERS,
  body: {
    notificationIds: [
      'id1',
      'id2',
      'id3'
    ]
  }
}
// Respuesta esperada: 200 OK, { deleted: 3, total: 3 }

// TEST 3.3: Limpiar todas las notificaciones
{
  method: 'DELETE',
  url: `${API}/notifications/clear-all`,
  headers: HEADERS
}
// Respuesta esperada: 200 OK, { deleted: X, message: "..." }

// TEST 3.4: Error - Eliminar ID no existente
{
  method: 'DELETE',
  url: `${API}/notifications/nonexistent-id`,
  headers: HEADERS
}
// Respuesta esperada: 404 Not Found

// ============================================
// 4. POST ENDPOINT (ADMIN ONLY)
// ============================================

// TEST 4.1: Crear notificación (admin)
{
  method: 'POST',
  url: `${API}/notifications`,
  headers: HEADERS,
  body: {
    userId: 'target-user-id',
    type: 'system',
    title: 'Test notification',
    message: 'This is a test notification from admin',
    deliveryMethods: ['system', 'email']
  }
}
// Respuesta esperada: 201 Created, notificación creada

// TEST 4.2: Error - No admin (usuario normal)
{
  method: 'POST',
  url: `${API}/notifications`,
  headers: HEADERS,
  body: {
    userId: 'user-id',
    type: 'system',
    title: 'Test',
    message: 'Test'
  }
}
// Respuesta esperada: 403 Forbidden, "Only admins can create"

// TEST 4.3: Error - Sin userId
{
  method: 'POST',
  url: `${API}/notifications`,
  headers: HEADERS,
  body: {
    type: 'system',
    title: 'Test',
    message: 'Test'
  }
}
// Respuesta esperada: 400 Bad Request, "userId required"

// TEST 4.4: Error - Tipo inválido
{
  method: 'POST',
  url: `${API}/notifications`,
  headers: HEADERS,
  body: {
    userId: 'user-id',
    type: 'invalid-type',
    title: 'Test',
    message: 'Test'
  }
}
// Respuesta esperada: 400 Bad Request, "Invalid notification type"

// ============================================
// 5. AUTORIZACIÓN / SEGURIDAD
// ============================================

// TEST 5.1: Sin token
{
  method: 'GET',
  url: `${API}/notifications`,
  headers: {
    'Content-Type': 'application/json'
    // Sin Authorization
  }
}
// Respuesta esperada: 401 Unauthorized

// TEST 5.2: Token inválido
{
  method: 'GET',
  url: `${API}/notifications`,
  headers: {
    'Authorization': 'Bearer invalid-token',
    'Content-Type': 'application/json'
  }
}
// Respuesta esperada: 401 Unauthorized

// TEST 5.3: Usuario solo ve sus notificaciones
// - Login con usuario A
// - GET /api/notifications
// - Ver que SOLO ve notificaciones de usuario A
// - NOT ve notificaciones de usuario B

// TEST 5.4: Usuario solo puede marcar como leído sus propias
// - Login con usuario A
// - Intentar PATCH /api/notifications/{OTHER_USER_ID}/read
// - Respuesta esperada: 404 Not Found (no está autorizado a ver)

// ============================================
// 6. VALIDACIONES DE DATOS
// ============================================

// TEST 6.1: Título muy largo
{
  method: 'POST',
  url: `${API}/notifications`,
  headers: HEADERS,
  body: {
    userId: 'user-id',
    type: 'system',
    title: 'a'.repeat(300), // Más de 200 caracteres
    message: 'Test'
  }
}
// Respuesta esperada: 400 Bad Request, "título debe tener entre..."

// TEST 6.2: Título vacío
{
  method: 'POST',
  url: `${API}/notifications`,
  headers: HEADERS,
  body: {
    userId: 'user-id',
    type: 'system',
    title: '',
    message: 'Test'
  }
}
// Respuesta esperada: 400 Bad Request, "título es requerido"

// TEST 6.3: Tipo ENUM válidos
const validTypes = [
  'session',
  'payment',
  'message',
  'assignment',
  'rating',
  'report',
  'reminder',
  'system',
  'promotion',
  'alert'
];
// Todos deben retornar 201/200 exitosamente

// ============================================
// 7. SOCKET.IO TESTING
// ============================================

/*
Usar cliente Socket.io (https://socket.io/docs/v4/socket-io-client/):

const io = require('socket.io-client');
const socket = io('http://localhost:5000', {
  auth: { token: JWT_TOKEN }
});

// TEST 7.1: Conectar
socket.on('connect', () => {
  console.log('✓ Conectado al servidor');
});

// TEST 7.2: Recibir notificación
socket.on('notification-received', (data) => {
  console.log('✓ Nueva notificación:', data);
  // { id, type, title, message, data, createdAt, timestamp }
});

// TEST 7.3: Marcar como leído
socket.emit('notification-read', { notificationId: 'id' });
socket.on('notification-marked-read', (data) => {
  console.log('✓ Marcada como leída:', data);
});

// TEST 7.4: Marcar batch como leído
socket.emit('notification-read-batch', {
  notificationIds: ['id1', 'id2']
});
socket.on('notification-batch-marked-read', (data) => {
  console.log('✓ Batch marcadas como leídas:', data);
});

// TEST 7.5: Eliminar
socket.emit('notification-deleted', { notificationId: 'id' });
socket.on('notification-removed', (data) => {
  console.log('✓ Eliminada:', data);
});

// TEST 7.6: Eliminar batch
socket.emit('notification-delete-batch', {
  notificationIds: ['id1', 'id2']
});
socket.on('notification-batch-removed', (data) => {
  console.log('✓ Batch eliminadas:', data);
});

// TEST 7.7: Solicitar lista
socket.emit('request-notification-list', {
  limit: 10,
  offset: 0,
  unreadOnly: false
});
socket.on('notification-list', (data) => {
  console.log('✓ Lista de notificaciones:', data.notifications);
});

// TEST 7.8: Solicitar contador
socket.emit('request-unread-count', {});
socket.on('unread-count-updated', (data) => {
  console.log('✓ Contador actualizado:', data.unreadCount);
});

// TEST 7.9: Error handling
socket.on('notification-error', (data) => {
  console.error('✗ Error Socket.io:', data);
});

// TEST 7.10: Desconexión
socket.on('disconnect', () => {
  console.log('✗ Desconectado del servidor');
});
*/

// ============================================
// 8. CARGA / PERFORMANCE
// ============================================

// TEST 8.1: Crear 100 notificaciones rapidamente
// curl loop para generar carga

// TEST 8.2: Listar con limite alto
{
  method: 'GET',
  url: `${API}/notifications?limit=1000`,
  headers: HEADERS
}
// Debe responder en < 2 segundos

// TEST 8.3: Batch delete 1000 items
{
  method: 'DELETE',
  url: `${API}/notifications/batch/delete`,
  headers: HEADERS,
  body: {
    notificationIds: Array(1000).fill().map((_, i) => `id-${i}`)
  }
}
// Debe responder rápidamente

// ============================================
// 9. CASOS DE ERROR COMUNES
// ============================================

// ERROR 1: 401 Unauthorized
// Causa: Token faltante o inválido
// Solución: Verificar JWT en Authorization header

// ERROR 2: 403 Forbidden (POST)
// Causa: Usuario no es admin
// Solución: Usar token de admin o no usar POST

// ERROR 3: 404 Not Found
// Causa: Notificación no existe
// Solución: Verificar ID existe y es del usuario actual

// ERROR 4: 400 Bad Request
// Causa: Validación fallida
// Solución: Verificar estructura del payload

// ERROR 5: 500 Internal Server Error
// Causa: Error en servidor
// Solución: Revisar logs del backend

// ============================================
// 10. FLUJO COMPLETO DE TESTING
// ============================================

/*
FLUJO RECOMENDADO:

1. LOGIN
   POST /api/auth/login
   Guardar token

2. CREAR NOTIFICACIÓN (si es admin)
   POST /api/notifications
   Obtener ID de notificación

3. LISTAR
   GET /api/notifications
   Verificar que aparece

4. OBTENER INDIVIDUAL
   GET /api/notifications/{ID}
   Verificar datos

5. MARCAR COMO LEÍDO
   PATCH /api/notifications/{ID}/read
   Verificar estado

6. MARCAR BATCH
   PATCH /api/notifications/batch/read
   Verificar actualizadas

7. ELIMINAR
   DELETE /api/notifications/{ID}
   Verificar eliminada

8. SOCKET.IO
   Conectar con Socket.io
   Enviar eventos
   Escuchar respuestas

9. ERRORES
   Probar casos de error
   Verificar mensajes

10. LIMPIAR
    DELETE /api/notifications/clear-all
    Verificar todo eliminado
*/

// ============================================
// EJEMPLOS CURL
// ============================================

/*
1. Obtener notificaciones
curl -X GET "http://localhost:5000/api/notifications" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json"

2. Marcar como leído
curl -X PATCH "http://localhost:5000/api/notifications/{ID}/read" \
  -H "Authorization: Bearer YOUR_TOKEN"

3. Batch read
curl -X PATCH "http://localhost:5000/api/notifications/batch/read" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"notificationIds":["id1","id2"]}'

4. Eliminar
curl -X DELETE "http://localhost:5000/api/notifications/{ID}" \
  -H "Authorization: Bearer YOUR_TOKEN"

5. Batch delete
curl -X DELETE "http://localhost:5000/api/notifications/batch/delete" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"notificationIds":["id1","id2"]}'

6. Limpiar todo
curl -X DELETE "http://localhost:5000/api/notifications/clear-all" \
  -H "Authorization: Bearer YOUR_TOKEN"
*/

// ============================================
// CHECKLIST DE VERIFICACIÓN
// ============================================

/*
✓ GET endpoints retornan 200
✓ GET con filtros funciona
✓ Paginación funciona
✓ PATCH marcar como leído funciona
✓ PATCH batch funciona
✓ DELETE funciona
✓ DELETE batch funciona
✓ DELETE clear-all funciona
✓ POST admin funciona
✓ POST no-admin retorna 403
✓ Sin token retorna 401
✓ Token inválido retorna 401
✓ ID no existente retorna 404
✓ Validaciones funcionan
✓ Batch vacío retorna 400
✓ Autorización: usuario solo ve propias
✓ Socket.io conecta
✓ Socket.io emite eventos
✓ Socket.io recibe respuestas
✓ Error handling funciona
*/

// ============================================
// FIN DE TESTING
// ============================================
