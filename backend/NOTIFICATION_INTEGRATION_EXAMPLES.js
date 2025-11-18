/**
 * EJEMPLOS DE INTEGRACIÓN DE NOTIFICACIONES
 * 
 * Este archivo muestra cómo integrar el módulo de notificaciones
 * en otros controllers (Session, Payment, Assignment, Rating)
 */

// ============================================
// 1. INTEGRACIÓN CON SESSION CONTROLLER
// ============================================

// En sessionController.js:
const { sendNotification } = require('../controllers/notificationController');

exports.createSession = async (req, res) => {
  try {
    const { tutorId, studentId, scheduledStartTime, subject } = req.body;
    
    // ... crear sesión en BD ...
    const newSession = await Session.create({
      tutorId,
      studentId,
      scheduledStartTime,
      subject,
      status: 'pending'
    });

    // NOTIFICAR AL ESTUDIANTE
    await sendNotification(studentId, {
      type: 'session',
      title: `Nueva sesión de ${subject}`,
      message: `Tu tutor te ha agendado una sesión para ${new Date(scheduledStartTime).toLocaleDateString('es-ES')}`,
      data: {
        sessionId: newSession.id,
        tutorId,
        scheduledTime: scheduledStartTime,
        subject
      },
      deliveryMethods: ['system', 'email'],
      relatedId: newSession.id
    }, req.io);

    // NOTIFICAR AL TUTOR
    const student = await User.findByPk(studentId);
    await sendNotification(tutorId, {
      type: 'session',
      title: `Sesión con ${student.firstName} ${student.lastName} agendada`,
      message: `Has agendado una sesión de ${subject} para ${new Date(scheduledStartTime).toLocaleDateString('es-ES')}`,
      data: {
        sessionId: newSession.id,
        studentId,
        studentName: `${student.firstName} ${student.lastName}`,
        subject
      },
      deliveryMethods: ['system']
    }, req.io);

    res.status(201).json({
      success: true,
      data: newSession
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.completeSession = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const session = await Session.findByPk(sessionId);
    
    // ... completar sesión ...
    session.status = 'completed';
    session.completedAt = new Date();
    await session.save();

    // NOTIFICAR AL ESTUDIANTE - Sesión completada
    await sendNotification(session.studentId, {
      type: 'session',
      title: 'Sesión completada',
      message: 'Tu sesión ha sido completada. ¡Califica a tu tutor!',
      data: {
        sessionId: session.id,
        completedAt: session.completedAt
      },
      deliveryMethods: ['system']
    }, req.io);

    // NOTIFICAR AL TUTOR - Sesión completada
    await sendNotification(session.tutorId, {
      type: 'session',
      title: 'Sesión completada',
      message: 'La sesión ha sido completada exitosamente',
      data: {
        sessionId: session.id,
        completedAt: session.completedAt
      },
      deliveryMethods: ['system']
    }, req.io);

    res.json({
      success: true,
      data: session
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ============================================
// 2. INTEGRACIÓN CON PAYMENT CONTROLLER
// ============================================

const { sendNotification } = require('../controllers/notificationController');

exports.processPayment = async (req, res) => {
  try {
    const { paymentIntentId, studentId, tutorId, amount } = req.body;
    
    // ... procesar pago con Stripe ...
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
    
    if (paymentIntent.status === 'succeeded') {
      // Guardar en BD
      const payment = await Payment.create({
        paymentIntentId,
        studentId,
        tutorId,
        amount,
        currency: 'USD',
        status: 'completed'
      });

      // NOTIFICAR AL ESTUDIANTE - Pago procesado
      await sendNotification(studentId, {
        type: 'payment',
        title: 'Pago procesado exitosamente',
        message: `Tu pago de $${amount} USD ha sido procesado. El tutor recibirá los fondos pronto.`,
        data: {
          paymentId: payment.id,
          amount,
          currency: 'USD',
          tutorName: (await User.findByPk(tutorId)).firstName
        },
        deliveryMethods: ['system', 'email']
      }, req.io);

      // NOTIFICAR AL TUTOR - Pago recibido
      await sendNotification(tutorId, {
        type: 'payment',
        title: `Pago recibido de $${amount}`,
        message: `Has recibido $${amount} USD de un estudiante. Revisa tu saldo.`,
        data: {
          paymentId: payment.id,
          amount,
          currency: 'USD',
          studentName: (await User.findByPk(studentId)).firstName
        },
        deliveryMethods: ['system', 'email']
      }, req.io);

      res.json({
        success: true,
        data: payment
      });
    } else {
      // NOTIFICAR AL ESTUDIANTE - Pago fallido
      await sendNotification(studentId, {
        type: 'payment',
        title: 'Pago no procesado',
        message: 'Tu pago no pudo ser procesado. Intenta nuevamente con otra tarjeta.',
        data: {
          paymentIntentId,
          status: paymentIntent.status
        },
        deliveryMethods: ['system']
      }, req.io);

      res.json({
        success: false,
        message: 'Payment failed'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ============================================
// 3. INTEGRACIÓN CON ASSIGNMENT CONTROLLER
// ============================================

const { sendNotification } = require('../controllers/notificationController');

exports.createAssignment = async (req, res) => {
  try {
    const { title, description, dueDate, studentIds, tutorId } = req.body;
    
    // ... crear asignación ...
    const assignment = await Assignment.create({
      title,
      description,
      dueDate,
      tutorId
    });

    // NOTIFICAR A TODOS LOS ESTUDIANTES - Asignación creada
    for (const studentId of studentIds) {
      await sendNotification(studentId, {
        type: 'assignment',
        title: `Nueva asignación: ${title}`,
        message: `Tu tutor ha creado una asignación. Vencimiento: ${new Date(dueDate).toLocaleDateString('es-ES')}`,
        data: {
          assignmentId: assignment.id,
          title,
          dueDate,
          tutorName: (await User.findByPk(tutorId)).firstName
        },
        deliveryMethods: ['system', 'email']
      }, req.io);
    }

    res.status(201).json({
      success: true,
      data: assignment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.gradeAssignment = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    const { grade, feedback } = req.body;
    
    const assignment = await Assignment.findByPk(assignmentId);
    assignment.grade = grade;
    assignment.feedback = feedback;
    assignment.status = 'graded';
    await assignment.save();

    // NOTIFICAR AL ESTUDIANTE - Asignación calificada
    await sendNotification(assignment.studentId, {
      type: 'assignment',
      title: `${assignment.title} calificada con ${grade}/100`,
      message: `Tu tutor ha calificado tu asignación. Retroalimentación: ${feedback}`,
      data: {
        assignmentId: assignment.id,
        grade,
        feedback,
        title: assignment.title
      },
      deliveryMethods: ['system', 'email']
    }, req.io);

    res.json({
      success: true,
      data: assignment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.submitAssignment = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    const { submissionText } = req.body;
    
    const assignment = await Assignment.findByPk(assignmentId);
    assignment.submission = submissionText;
    assignment.submittedAt = new Date();
    assignment.status = 'submitted';
    await assignment.save();

    // NOTIFICAR AL TUTOR - Asignación entregada
    const student = await User.findByPk(assignment.studentId);
    await sendNotification(assignment.tutorId, {
      type: 'assignment',
      title: `${student.firstName} entregó: ${assignment.title}`,
      message: 'Una asignación ha sido entregada. Revísala y califícala.',
      data: {
        assignmentId: assignment.id,
        studentName: `${student.firstName} ${student.lastName}`,
        submittedAt: assignment.submittedAt,
        title: assignment.title
      },
      deliveryMethods: ['system']
    }, req.io);

    res.json({
      success: true,
      data: assignment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ============================================
// 4. INTEGRACIÓN CON RATING CONTROLLER
// ============================================

const { sendNotification } = require('../controllers/notificationController');

exports.createRating = async (req, res) => {
  try {
    const { sessionId, score, comment } = req.body;
    const studentId = req.user.id;
    
    const session = await Session.findByPk(sessionId);
    
    // ... crear rating ...
    const rating = await Rating.create({
      sessionId,
      studentId,
      tutorId: session.tutorId,
      score,
      comment
    });

    // NOTIFICAR AL TUTOR - Calificación recibida
    const student = await User.findByPk(studentId);
    await sendNotification(session.tutorId, {
      type: 'rating',
      title: `${student.firstName} te calificó con ${score}/5 ⭐`,
      message: `Comentario: "${comment}"`,
      data: {
        ratingId: rating.id,
        sessionId,
        score,
        studentName: `${student.firstName} ${student.lastName}`,
        comment
      },
      deliveryMethods: ['system', 'email']
    }, req.io);

    res.status(201).json({
      success: true,
      data: rating
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ============================================
// 5. INTEGRACIÓN CON MESSAGE CONTROLLER
// ============================================

const { sendNotification } = require('../controllers/notificationController');

exports.sendMessage = async (req, res) => {
  try {
    const { conversationId, receiverId, content } = req.body;
    const senderId = req.user.id;
    
    // ... crear mensaje ...
    const message = await Message.create({
      conversationId,
      senderId,
      receiverId,
      content,
      status: 'sent'
    });

    // NOTIFICAR AL RECEPTOR - Nuevo mensaje (opcional, ya está en Socket.io)
    const sender = await User.findByPk(senderId);
    await sendNotification(receiverId, {
      type: 'message',
      title: `Nuevo mensaje de ${sender.firstName} ${sender.lastName}`,
      message: content.substring(0, 50) + (content.length > 50 ? '...' : ''),
      data: {
        messageId: message.id,
        conversationId,
        senderName: `${sender.firstName} ${sender.lastName}`
      },
      deliveryMethods: ['system']
    }, req.io);

    res.status(201).json({
      success: true,
      data: message
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ============================================
// PATRONES GENERALES
// ============================================

/**
 * Patrón para enviar notificaciones:
 * 
 * 1. Importar el helper:
 *    const { sendNotification } = require('../controllers/notificationController');
 * 
 * 2. Llamar después de crear/modificar entidad:
 *    await sendNotification(userId, {
 *      type: 'tipo',              // De la lista de 10 tipos
 *      title: 'Título corto',     // 1-200 caracteres
 *      message: 'Mensaje largo',  // Texto descriptivo
 *      data: { ... },             // Datos adicionales
 *      deliveryMethods: ['system'], // Canales (system, email, push)
 *      relatedId: entityId        // ID de la entidad relacionada
 *    }, req.io);
 * 
 * 3. El helper automáticamente:
 *    ✓ Crea la notificación en BD
 *    ✓ Emite vía Socket.io al usuario
 *    ✓ Devuelve el objeto creado
 * 
 * 4. Todos los errores se capturan y logean
 * 
 */

// ============================================
// ESTRUCTURA DE DATOS DE NOTIFICACIÓN
// ============================================

const notificationData = {
  // Identificador de usuario
  userId: 'uuid-estudiante',
  
  // Tipo de notificación (enum)
  type: 'session', // session | payment | message | assignment | rating | etc
  
  // Título corto (para badge, preview)
  title: 'Nueva sesión agendada',
  
  // Mensaje largo (body del email, descripción)
  message: 'Tu tutor Juan ha agendado una sesión para mañana a las 3 PM',
  
  // Datos adicionales (para acciones, contexto)
  data: {
    sessionId: 'uuid-sesion',
    tutorName: 'Juan Gómez',
    subject: 'Matemáticas',
    time: '3:00 PM'
  },
  
  // Canales de entrega
  deliveryMethods: [
    'system',  // En-app (siempre)
    'email',   // Email (opcional)
    'push'     // Push notification (opcional)
  ],
  
  // ID de entidad relacionada (para link/context)
  relatedId: 'uuid-sesion'
};

// ============================================
// USO EN SERVIDOR HTTP (req.io disponible)
// ============================================

/**
 * req.io está disponible en todos los endpoints
 * porque se asigna en backend/index.js:
 * 
 * app.use((req, res, next) => {
 *   req.io = io;  // Socket.io instance
 *   next();
 * });
 */

// Por lo tanto, siempre puedes hacer:
await sendNotification(userId, data, req.io);

// ============================================
// FUNCIONES HELPER DE SOCKET.io
// ============================================

/**
 * Importar helpers de notificationSocket.js:
 */
const {
  sendNotificationToUser,
  broadcastNotification,
  notifyListUpdate
} = require('../socket/notificationSocket');

/**
 * 1. Enviar a usuario específico
 */
sendNotificationToUser(io, userId, {
  id: notifId,
  type: 'session',
  title: 'Nueva sesión',
  message: 'Se ha agendado una sesión',
  data: {},
  createdAt: new Date()
});

/**
 * 2. Broadcast a múltiples usuarios
 */
broadcastNotification(io, [userId1, userId2, userId3], {
  id: notifId,
  type: 'system',
  title: 'Mantenimiento del sistema',
  message: 'El servidor está en mantenimiento',
  data: {},
  createdAt: new Date()
});

/**
 * 3. Notificar actualización de lista
 */
notifyListUpdate(io, userId, 'refresh');
