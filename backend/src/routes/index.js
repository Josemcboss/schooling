const express = require('express');
const router = express.Router();

// Importar rutas
const authRoutes = require('./authRoutes');
const userRoutes = require('./userRoutes');
const tutorRoutes = require('./tutorRoutes');
const studentRoutes = require('./studentRoutes');
const sessionRoutes = require('./sessionRoutes');
const paymentRoutes = require('./paymentRoutes');
const messageRoutes = require('./messageRoutes');
const chatRoutes = require('./chatRoutes');
const assignmentRoutes = require('./assignmentRoutes');
const notificationRoutes = require('./notificationRoutes');
const ratingRoutes = require('./ratingRoutes');
const reportRoutes = require('./reportRoutes');
const adminRoutes = require('./adminRoutes');
const bankAccountRoutes = require('./bankAccountRoutes');

// Ruta de health check
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'API funcionando correctamente',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Montar rutas
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
// Rutas para tutores
router.use('/tutors', tutorRoutes);
router.use('/students', studentRoutes);
router.use('/sessions', sessionRoutes);
router.use('/payments', paymentRoutes);
router.use('/messages', messageRoutes);
router.use('/chat', chatRoutes);
router.use('/assignments', assignmentRoutes);
router.use('/notifications', notificationRoutes);
router.use('/ratings', ratingRoutes);
router.use('/reports', reportRoutes);
router.use('/admin', adminRoutes);
router.use('/bank-accounts', bankAccountRoutes);

// Ruta para documentación de la API
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Bienvenido a la API de Schooling',
    version: '1.0.0',
    endpoints: {
      auth: {
        register: 'POST /api/auth/register',
        login: 'POST /api/auth/login',
        profile: 'GET /api/auth/profile',
        updateProfile: 'PUT /api/auth/profile',
        changePassword: 'POST /api/auth/change-password',
        refreshToken: 'POST /api/auth/refresh-token'
      },
      users: {
        getAll: 'GET /api/users (Admin)',
        getById: 'GET /api/users/:id',
        getTutors: 'GET /api/users/tutors',
        update: 'PUT /api/users/:id (Admin)',
        delete: 'DELETE /api/users/:id (Admin)',
        stats: 'GET /api/users/stats (Admin)'
      },
      tutors: {
        search: 'GET /api/tutors/search',
        getById: 'GET /api/tutors/:id',
        createProfile: 'POST /api/tutors/profile (Auth, Tutor)',
        updateProfile: 'PUT /api/tutors/profile (Auth, Tutor)',
        uploadCertificate: 'POST /api/tutors/certificate (Auth, Tutor, multipart)',
        listAll: 'GET /api/tutors (Admin)',
        delete: 'DELETE /api/tutors/:id (Admin)'
      },
      students: {
        getById: 'GET /api/students/:id',
        createProfile: 'POST /api/students/profile (Auth, Student)',
        updateProfile: 'PUT /api/students/profile (Auth, Student)',
        getMySessions: 'GET /api/students/me/sessions (Auth, Student)',
        getMyAssignments: 'GET /api/students/me/assignments (Auth, Student)',
        listAll: 'GET /api/students (Admin)',
        delete: 'DELETE /api/students/:id (Admin)'
      },
      sessions: {
        create: 'POST /api/sessions (Auth)',
        list: 'GET /api/sessions (Auth)',
        getById: 'GET /api/sessions/:id (Auth)',
        checkAvailability: 'GET /api/sessions/availability/:tutorId',
        confirm: 'PUT /api/sessions/:id/confirm (Auth, Tutor)',
        start: 'PUT /api/sessions/:id/start (Auth)',
        complete: 'PUT /api/sessions/:id/complete (Auth, Tutor)',
        cancel: 'PUT /api/sessions/:id/cancel (Auth)',
        reschedule: 'PUT /api/sessions/:id/reschedule (Auth)'
      },
      payments: {
        createIntent: 'POST /api/payments/create-intent (Auth)',
        setupIntent: 'POST /api/payments/setup-intent (Auth)',
        webhook: 'POST /api/payments/webhook (Stripe)',
        list: 'GET /api/payments (Auth)',
        getById: 'GET /api/payments/:id (Auth)',
        stats: 'GET /api/payments/stats (Auth)',
        refund: 'POST /api/payments/:id/refund (Auth)',
        listMethods: 'GET /api/payments/methods (Auth)',
        removeMethod: 'DELETE /api/payments/methods/:id (Auth)'
      },
      messages: {
        send: 'POST /api/messages (Auth)',
        getConversations: 'GET /api/messages/conversations (Auth)',
        getConversationWith: 'GET /api/messages/conversation/:userId (Auth)',
        markAsRead: 'PUT /api/messages/:id/read (Auth)',
        markAllAsRead: 'PUT /api/messages/conversation/:userId/read-all (Auth)',
        delete: 'DELETE /api/messages/:id (Auth)',
        upload: 'POST /api/messages/upload (Auth, multipart)',
        unreadCount: 'GET /api/messages/unread/count (Auth)',
        sessionMessages: 'GET /api/messages/session/:sessionId (Auth)'
      },
      chat: {
        getConversations: 'GET /api/chat/conversations (Auth)',
        getMessages: 'GET /api/chat/messages/:userId (Auth)',
        sendMessage: 'POST /api/chat/messages (Auth)',
        uploadFile: 'POST /api/chat/upload (Auth, multipart, max 5MB)',
        markMessageAsRead: 'PUT /api/chat/messages/:id/read (Auth)',
        deleteMessage: 'DELETE /api/chat/messages/:id (Auth)',
        socketEvents: {
          connect: 'user-connect (userId)',
          sendMessage: 'send-message (data)',
          userTyping: 'user-typing (receiverId)',
          userStoppedTyping: 'user-stopped-typing (receiverId)',
          messageRead: 'message-read (data)',
          checkUserStatus: 'check-user-status (userId)',
          messageReaction: 'message-reaction (data)',
          onMessageReceived: 'message-received (listener)',
          onMessageSent: 'message-sent (listener)',
          onUserTypingIndicator: 'user-typing-indicator (listener)',
          onMessageReadReceipt: 'message-read-receipt (listener)',
          onUserOnline: 'user-online (listener)',
          onUserOffline: 'user-offline (listener)',
          onUserStatus: 'user-status (listener)'
        }
      },
      assignments: {
        create: 'POST /api/assignments (Auth, Tutor)',
        list: 'GET /api/assignments (Auth)',
        getById: 'GET /api/assignments/:id (Auth)',
        update: 'PUT /api/assignments/:id (Auth, Tutor)',
        submit: 'POST /api/assignments/:id/submit (Auth, Estudiante, multipart, max 10MB)',
        grade: 'POST /api/assignments/:id/grade (Auth, Tutor)',
        addComment: 'POST /api/assignments/:id/comment (Auth)',
        uploadFiles: 'POST /api/assignments/:id/upload (Auth, multipart, max 10MB)',
        complete: 'PUT /api/assignments/:id/complete (Auth, Tutor)',
        cancel: 'PUT /api/assignments/:id/cancel (Auth, Tutor)',
        delete: 'DELETE /api/assignments/:id (Auth, Tutor)',
        getStats: 'GET /api/assignments/stats/overview (Auth)'
      },
      notifications: {
        list: 'GET /api/notifications (Auth)',
        unreadCount: 'GET /api/notifications/unread/count (Auth)',
        stats: 'GET /api/notifications/stats (Auth)',
        getById: 'GET /api/notifications/:id (Auth)',
        markAsRead: 'PATCH /api/notifications/:id/read (Auth)',
        markBatchAsRead: 'PATCH /api/notifications/batch/read (Auth)',
        markAllAsRead: 'PATCH /api/notifications/mark-all-read (Auth)',
        delete: 'DELETE /api/notifications/:id (Auth)',
        deleteBatch: 'DELETE /api/notifications/batch/delete (Auth)',
        clearAll: 'DELETE /api/notifications/clear-all (Auth)',
        create: 'POST /api/notifications (Admin only)',
        socketEvents: {
          notificationRead: 'notification-read (data)',
          notificationReadBatch: 'notification-read-batch (data)',
          notificationDeleted: 'notification-deleted (data)',
          notificationDeleteBatch: 'notification-delete-batch (data)',
          requestNotificationList: 'request-notification-list (data)',
          requestUnreadCount: 'request-unread-count ()',
          onNotificationReceived: 'notification-received (listener)',
          onUnreadCountUpdated: 'unread-count-updated (listener)',
          onNotificationMarkedRead: 'notification-marked-read (listener)',
          onNotificationRemoved: 'notification-removed (listener)'
        }
      },
      ratings: {
        create: 'POST /api/ratings (Auth)',
        getUserRatings: 'GET /api/ratings/user/:userId (Auth)',
        getSessionRating: 'GET /api/ratings/session/:sessionId (Auth)',
        getUserAverage: 'GET /api/ratings/average/:userId (Public)',
        update: 'PUT /api/ratings/:ratingId (Auth)',
        delete: 'DELETE /api/ratings/:ratingId (Auth)'
      },
      reports: {
        create: 'POST /api/reports (Auth)',
        getAll: 'GET /api/reports (Auth, Admin)',
        getUserReports: 'GET /api/reports/user/:userId (Auth)',
        updateStatus: 'PUT /api/reports/:reportId (Auth, Admin)',
        getStats: 'GET /api/reports/stats (Auth, Admin)'
      },
      health: 'GET /api/health'
    }
  });
});

module.exports = router;
