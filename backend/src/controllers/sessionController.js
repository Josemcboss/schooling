const { Session, Tutor, Student, User, Payment, Notification, Rating } = require('../models');
const { Op } = require('sequelize');
const logger = require('../utils/logger');
const jitsiService = require('../utils/jitsiService');
const emailService = require('../utils/emailService');

class SessionController {
  /**
   * POST /api/sessions - Create a new session (booking request)
   * Accessible by students
   */
  async createSession(req, res) {
    try {
      const user = req.user;
      const { tutorId, scheduledStartTime, duration, subject, notes, modality = 'online', location } = req.body;

      // Verify student profile exists
      const student = await Student.findOne({ where: { userId: user.userId } });
      if (!student) {
        return res.status(404).json({ success: false, message: 'Perfil de estudiante no encontrado' });
      }

      // Verify tutor exists and is available
      const tutor = await Tutor.findByPk(tutorId, {
        include: [{ model: User, as: 'user', attributes: ['id', 'firstName', 'lastName', 'email'] }]
      });

      if (!tutor) {
        return res.status(404).json({ success: false, message: 'Tutor no encontrado' });
      }

      if (!tutor.isActive) {
        return res.status(400).json({ success: false, message: 'El tutor no está activo en el sistema' });
      }

      // Validate time is in the future
      const startTime = new Date(scheduledStartTime);
      const now = new Date();
      if (startTime <= now) {
        return res.status(400).json({ success: false, message: 'La fecha de inicio debe ser futura' });
      }

      // Calculate end time
      const endTime = new Date(startTime.getTime() + duration * 60000);

      // Check for scheduling conflicts with tutor
      const conflicts = await Session.findAll({
        where: {
          tutorId,
          status: { [Op.notIn]: ['cancelled', 'completed'] },
          [Op.or]: [
            {
              scheduledStartTime: {
                [Op.between]: [startTime, endTime]
              }
            },
            {
              scheduledEndTime: {
                [Op.between]: [startTime, endTime]
              }
            },
            {
              [Op.and]: [
                { scheduledStartTime: { [Op.lte]: startTime } },
                { scheduledEndTime: { [Op.gte]: endTime } }
              ]
            }
          ]
        }
      });

      if (conflicts.length > 0) {
        return res.status(409).json({ 
          success: false, 
          message: 'El tutor ya tiene una sesión programada en ese horario',
          conflicts: conflicts.map(s => ({
            id: s.id,
            start: s.scheduledStartTime,
            end: s.scheduledEndTime
          }))
        });
      }

      // Calculate price
      const pricePerHour = parseFloat(tutor.hourlyRate);
      console.log('=== PRICE CALCULATION DEBUG ===');
      console.log('Tutor hourlyRate:', tutor.hourlyRate);
      console.log('Parsed pricePerHour:', pricePerHour);
      console.log('Duration:', duration);
      console.log('Is NaN?:', isNaN(pricePerHour));
      console.log('Is negative?:', pricePerHour < 0);
      
      if (isNaN(pricePerHour) || pricePerHour < 0) {
        console.error('❌ Invalid hourly rate detected');
        return res.status(400).json({ 
          success: false, 
          message: 'La tarifa por hora del tutor es inválida' 
        });
      }
      const totalPrice = (pricePerHour * duration) / 60;
      
      console.log('Calculated totalPrice:', totalPrice);
      console.log('Total price fixed:', parseFloat(totalPrice.toFixed(2)));

      // Validate price
      if (isNaN(totalPrice) || totalPrice < 0) {
        console.error('❌ Invalid total price:', totalPrice);
        return res.status(400).json({ 
          success: false, 
          message: 'Error calculando el precio de la sesión' 
        });
      }

      // Create session
      const sessionData = {
        tutorId,
        studentId: student.id,
        title: subject, // Use subject as title
        scheduledStartTime: startTime,
        scheduledEndTime: endTime,
        duration,
        subject,
        notes,
        modality,
        location: modality === 'in-person' ? location : null,
        status: 'scheduled',
        price: parseFloat(totalPrice.toFixed(2)), // Ensure it's a valid decimal
        currency: tutor.currency || 'USD'
      };
      
      console.log('=== SESSION DATA ===');
      console.log(JSON.stringify(sessionData, null, 2));
      console.log('====================');
      
      const session = await Session.create(sessionData);

      // Generate Jitsi meeting URL for online sessions
      if (modality === 'online') {
        const tutorName = `${tutor.user.firstName} ${tutor.user.lastName}`;
        const studentUser = await User.findByPk(user.userId);
        const studentName = `${studentUser.firstName} ${studentUser.lastName}`;
        
        const meetingUrl = jitsiService.generateMeetingUrl(session.id, tutorName, studentName);
        await session.update({ meetingUrl });
      }

      // Send email notification to tutor
      try {
        const studentUser = await User.findByPk(user.userId);
        await emailService.sendEmail({
          to: tutor.user.email,
          subject: 'Nueva solicitud de sesión - Schooling',
          template: 'session-request',
          data: {
            tutorName: tutor.user.firstName,
            studentName: `${studentUser.firstName} ${studentUser.lastName}`,
            subject,
            scheduledTime: startTime.toLocaleString(),
            duration: `${duration} minutos`,
            price: `$${totalPrice.toFixed(2)}`,
            sessionId: session.id
          }
        });
      } catch (emailError) {
        logger.error('Failed to send session notification email', emailError);
      }

      // Create notification for tutor (non-blocking)
      try {
        await Notification.create({
          userId: tutor.userId,
          type: 'session',
          title: 'Nueva solicitud de sesión',
          message: `Tienes una nueva solicitud de sesión para ${subject}`,
          relatedId: session.id,
          priority: 'high'
        });
      } catch (notifError) {
        logger.warn('Error creating notification for new session', { error: notifError.message });
      }

      const fullSession = await Session.findByPk(session.id, {
        include: [
          { model: Tutor, as: 'tutor', include: [{ model: User, as: 'user' }] },
          { model: Student, as: 'student', include: [{ model: User, as: 'user' }] }
        ]
      });

      logger.info('Session created', { sessionId: session.id, studentId: student.id, tutorId });
      return res.status(201).json({ success: true, message: 'Sesión creada exitosamente', data: fullSession });
    } catch (err) {
      logger.error('Error in SessionController.createSession', err);
      return res.status(500).json({ success: false, message: 'Error creando sesión' });
    }
  }

  /**
   * GET /api/sessions/:id - Get session by ID
   */
  async getById(req, res) {
    try {
      const { id } = req.params;
      const user = req.user;

      const session = await Session.findByPk(id, {
        include: [
          { model: Tutor, as: 'tutor', include: [{ model: User, as: 'user' }] },
          { model: Student, as: 'student', include: [{ model: User, as: 'user' }] }
        ]
      });

      if (!session) {
        return res.status(404).json({ success: false, message: 'Sesión no encontrada' });
      }

      // Check authorization (only tutor, student, or admin can view)
      const isAuthorized = 
        user.role === 'admin' ||
        session.tutor.userId === user.userId ||
        session.student.userId === user.userId;

      if (!isAuthorized) {
        return res.status(403).json({ success: false, message: 'No tienes permiso para ver esta sesión' });
      }

      // Generate fresh meeting link if needed
      if (session.modality === 'online' && session.status === 'confirmed') {
        const meetingInfo = jitsiService.generateSecureMeetingLink(session, user);
        session.dataValues.meetingInfo = meetingInfo;
      }

      return res.json({ success: true, data: session });
    } catch (err) {
      logger.error('Error in SessionController.getById', err);
      return res.status(500).json({ success: false, message: 'Error obteniendo sesión' });
    }
  }

  /**
   * GET /api/sessions - List sessions with filters
   */
  async listSessions(req, res) {
    try {
      const user = req.user;
      const { status, tutorId, studentId, startDate, endDate, page = 1, limit = 20 } = req.query;

      const where = {};
      
      // Role-based filtering
      if (user.role === 'tutor') {
        const tutor = await Tutor.findOne({ where: { userId: user.userId } });
        if (tutor) where.tutorId = tutor.id;
      } else if (user.role === 'student') {
        const student = await Student.findOne({ where: { userId: user.userId } });
        if (student) where.studentId = student.id;
      }

      // Query filters
      if (status) where.status = status;
      if (tutorId) where.tutorId = tutorId;
      if (studentId) where.studentId = studentId;
      if (startDate || endDate) {
        where.scheduledStartTime = {};
        if (startDate) where.scheduledStartTime[Op.gte] = new Date(startDate);
        if (endDate) where.scheduledStartTime[Op.lte] = new Date(endDate);
      }

      const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);

      const { count, rows: sessions } = await Session.findAndCountAll({
        where,
        include: [
          { model: Tutor, as: 'tutor', include: [{ model: User, as: 'user' }] },
          { model: Student, as: 'student', include: [{ model: User, as: 'user' }] }
        ],
        offset,
        limit: parseInt(limit, 10),
        order: [['scheduledStartTime', 'DESC']]
      });

      return res.json({
        success: true,
        data: sessions,
        pagination: {
          page: parseInt(page, 10),
          limit: parseInt(limit, 10),
          total: count,
          totalPages: Math.ceil(count / parseInt(limit, 10))
        }
      });
    } catch (err) {
      logger.error('Error in SessionController.listSessions', err);
      return res.status(500).json({ success: false, message: 'Error listando sesiones' });
    }
  }

  /**
   * PUT /api/sessions/:id/confirm - Confirm session (tutor only)
   */
  async confirmSession(req, res) {
    try {
      const { id } = req.params;
      const user = req.user;

      const session = await Session.findByPk(id, {
        include: [
          { model: Tutor, as: 'tutor', include: [{ model: User, as: 'user' }] },
          { model: Student, as: 'student', include: [{ model: User, as: 'user' }] }
        ]
      });

      if (!session) {
        return res.status(404).json({ success: false, message: 'Sesión no encontrada' });
      }

      // Verify tutor authorization
      if (session.tutor.userId !== user.userId && user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Solo el tutor puede confirmar la sesión' });
      }

      if (session.status !== 'scheduled') {
        return res.status(400).json({ success: false, message: `No se puede confirmar una sesión en estado: ${session.status}` });
      }

      await session.update({ status: 'confirmed', confirmedAt: new Date() });

      // Create conversation for the session
      try {
        const { Conversation } = require('../models');
        
        // Check if conversation already exists
        let conversation = await Conversation.findOne({
          where: {
            sessionId: session.id
          }
        });

        if (!conversation) {
          conversation = await Conversation.create({
            studentUserId: session.student.userId,
            tutorUserId: session.tutor.userId,
            sessionId: session.id,
            subject: `Chat de sesión: ${session.subject}`,
            status: 'active'
          });
          
          logger.info('Conversation created for session', { 
            conversationId: conversation.id, 
            sessionId: session.id 
          });
        }
      } catch (convError) {
        logger.error('Failed to create conversation for session', convError);
        // No detener el flujo si falla la creación del chat
      }

      // Send confirmation email to student
      try {
        await emailService.sendEmail({
          to: session.student.user.email,
          subject: 'Sesión confirmada - Schooling',
          template: 'session-confirmed',
          data: {
            studentName: session.student.user.firstName,
            tutorName: `${session.tutor.user.firstName} ${session.tutor.user.lastName}`,
            subject: session.subject,
            scheduledTime: session.scheduledStartTime.toLocaleString(),
            meetingUrl: session.meetingUrl || 'Por definir'
          }
        });
      } catch (emailError) {
        logger.error('Failed to send confirmation email', emailError);
      }

      // Create notification (non-blocking)
      try {
        await Notification.create({
          userId: session.student.userId,
          type: 'session',
          title: 'Sesión confirmada',
          message: `Tu sesión de ${session.subject} ha sido confirmada`,
          relatedId: session.id,
          priority: 'high'
        });
      } catch (notifError) {
        logger.warn('Error creating notification for confirmed session', { error: notifError.message });
      }

      logger.info('Session confirmed', { sessionId: id, tutorId: session.tutor.id });
      return res.json({ success: true, message: 'Sesión confirmada exitosamente', data: session });
    } catch (err) {
      logger.error('Error in SessionController.confirmSession', err);
      return res.status(500).json({ success: false, message: 'Error confirmando sesión' });
    }
  }

  /**
   * PUT /api/sessions/:id/start - Start session
   */
  async startSession(req, res) {
    try {
      const { id } = req.params;
      const user = req.user;

      const session = await Session.findByPk(id, {
        include: [
          { model: Tutor, as: 'tutor' },
          { model: Student, as: 'student' }
        ]
      });

      if (!session) {
        return res.status(404).json({ success: false, message: 'Sesión no encontrada' });
      }

      // Verify authorization (tutor or student can start)
      const isAuthorized = 
        session.tutor.userId === user.userId ||
        session.student.userId === user.userId ||
        user.role === 'admin';

      if (!isAuthorized) {
        return res.status(403).json({ success: false, message: 'No autorizado para iniciar esta sesión' });
      }

      // Permitir iniciar sesiones en estado 'scheduled' o 'confirmed'
      if (session.status !== 'confirmed' && session.status !== 'scheduled') {
        return res.status(400).json({ success: false, message: 'La sesión debe estar programada o confirmada para iniciarse' });
      }

      await session.update({ 
        status: 'in-progress', 
        actualStartTime: new Date() 
      });

      logger.info('Session started', { sessionId: id });
      return res.json({ success: true, message: 'Sesión iniciada', data: session });
    } catch (err) {
      logger.error('Error in SessionController.startSession', err);
      return res.status(500).json({ success: false, message: 'Error iniciando sesión' });
    }
  }

  /**
   * PUT /api/sessions/:id/complete - Complete session
   */
  async completeSession(req, res) {
    try {
      const { id } = req.params;
      const user = req.user;
      const { notes, sessionSummary } = req.body;

      const session = await Session.findByPk(id, {
        include: [
          { model: Tutor, as: 'tutor', include: [{ model: User, as: 'user' }] },
          { 
            model: Student, 
            as: 'student', 
            include: [
              { model: User, as: 'user' }
            ] 
          }
        ]
      });

      if (!session) {
        return res.status(404).json({ success: false, message: 'Sesión no encontrada' });
      }

      // Only tutor can complete session
      if (session.tutor.userId !== user.userId && user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Solo el tutor puede completar la sesión' });
      }

      // Allow completing sessions that are confirmed or in-progress
      if (!['confirmed', 'in-progress'].includes(session.status)) {
        return res.status(400).json({ 
          success: false, 
          message: `No se puede completar una sesión con estado "${session.status}". La sesión debe estar confirmada o en progreso.` 
        });
      }

      // If session was confirmed (not started), set start time to now
      const actualStartTime = session.actualStartTime || new Date();
      
      await session.update({ 
        status: 'completed',
        actualStartTime,
        actualEndTime: new Date(),
        notes: notes || session.notes,
        sessionSummary
      });

      // Create notification for student (non-blocking)
      try {
        await Notification.create({
          userId: session.student.userId,
          type: 'session',
          title: 'Sesión completada',
          message: `Tu sesión de ${session.subject} ha sido completada`,
          relatedId: session.id,
          priority: 'medium'
        });
      } catch (notifError) {
        logger.warn('Error creating notification for completed session', { error: notifError.message });
      }

      logger.info('Session completed', { sessionId: id });
      return res.json({ success: true, message: 'Sesión completada exitosamente', data: session });
    } catch (err) {
      logger.error('Error in SessionController.completeSession', err);
      return res.status(500).json({ success: false, message: 'Error completando sesión' });
    }
  }

  /**
   * PUT /api/sessions/:id/cancel - Cancel session
   */
  async cancelSession(req, res) {
    try {
      const { id } = req.params;
      const user = req.user;
      const { reason } = req.body;

      const session = await Session.findByPk(id, {
        include: [
          { model: Tutor, as: 'tutor', include: [{ model: User, as: 'user' }] },
          { model: Student, as: 'student', include: [{ model: User, as: 'user' }] }
        ]
      });

      if (!session) {
        return res.status(404).json({ success: false, message: 'Sesión no encontrada' });
      }

      // Check authorization
      const isAuthorized = 
        session.tutor.userId === user.userId ||
        session.student.userId === user.userId ||
        user.role === 'admin';

      if (!isAuthorized) {
        return res.status(403).json({ success: false, message: 'No autorizado para cancelar esta sesión' });
      }

      if (['completed', 'cancelled'].includes(session.status)) {
        return res.status(400).json({ success: false, message: 'No se puede cancelar una sesión completada o ya cancelada' });
      }

      // Determine who is cancelling (student or tutor)
      const cancelledBy = session.student.userId === user.userId ? 'student' : 'tutor';

      await session.update({ 
        status: 'cancelled',
        cancellationReason: reason,
        cancelledBy: cancelledBy,
        cancelledAt: new Date()
      });

      // Notify the other party (non-blocking)
      const notifyUserId = session.tutor.userId === user.userId ? session.student.userId : session.tutor.userId;
      try {
        await Notification.create({
          userId: notifyUserId,
          type: 'session',
          title: 'Sesión cancelada',
          message: `La sesión de ${session.subject} ha sido cancelada${reason ? ': ' + reason : ''}`,
          relatedId: session.id,
          priority: 'high'
        });
      } catch (notifError) {
        logger.warn('Error creating notification for cancelled session', { error: notifError.message });
      }

      // Send email notification
      const notifyEmail = session.tutor.userId === user.userId ? session.student.user.email : session.tutor.user.email;
      try {
        await emailService.sendEmail({
          to: notifyEmail,
          subject: 'Sesión cancelada - Schooling',
          template: 'session-cancelled',
          data: {
            subject: session.subject,
            scheduledTime: session.scheduledStartTime.toLocaleString(),
            reason: reason || 'No especificado'
          }
        });
      } catch (emailError) {
        logger.error('Failed to send cancellation email', emailError);
      }

      logger.info('Session cancelled', { sessionId: id, cancelledBy: user.userId });
      return res.json({ success: true, message: 'Sesión cancelada exitosamente', data: session });
    } catch (err) {
      logger.error('Error in SessionController.cancelSession', err);
      return res.status(500).json({ success: false, message: 'Error cancelando sesión' });
    }
  }

  /**
   * PUT /api/sessions/:id/reschedule - Reschedule session
   */
  async rescheduleSession(req, res) {
    try {
      const { id } = req.params;
      const user = req.user;
      const { newStartTime, duration } = req.body;

      const session = await Session.findByPk(id, {
        include: [
          { model: Tutor, as: 'tutor', include: [{ model: User, as: 'user' }] },
          { model: Student, as: 'student', include: [{ model: User, as: 'user' }] }
        ]
      });

      if (!session) {
        return res.status(404).json({ success: false, message: 'Sesión no encontrada' });
      }

      // Check authorization
      const isAuthorized = 
        session.tutor.userId === user.userId ||
        session.student.userId === user.userId ||
        user.role === 'admin';

      if (!isAuthorized) {
        return res.status(403).json({ success: false, message: 'No autorizado para reprogramar esta sesión' });
      }

      if (['completed', 'cancelled', 'in-progress'].includes(session.status)) {
        return res.status(400).json({ success: false, message: `No se puede reprogramar una sesión en estado: ${session.status}` });
      }

      const startTime = new Date(newStartTime);
      const now = new Date();
      if (startTime <= now) {
        return res.status(400).json({ success: false, message: 'La nueva fecha debe ser futura' });
      }

      const newDuration = duration || session.duration;
      const endTime = new Date(startTime.getTime() + newDuration * 60000);

      // Check for conflicts
      const conflicts = await Session.findAll({
        where: {
          id: { [Op.ne]: id },
          tutorId: session.tutorId,
          status: { [Op.notIn]: ['cancelled', 'completed'] },
          [Op.or]: [
            { scheduledStartTime: { [Op.between]: [startTime, endTime] } },
            { scheduledEndTime: { [Op.between]: [startTime, endTime] } },
            {
              [Op.and]: [
                { scheduledStartTime: { [Op.lte]: startTime } },
                { scheduledEndTime: { [Op.gte]: endTime } }
              ]
            }
          ]
        }
      });

      if (conflicts.length > 0) {
        return res.status(409).json({ 
          success: false, 
          message: 'Conflicto de horario con otra sesión' 
        });
      }

      await session.update({
        scheduledStartTime: startTime,
        scheduledEndTime: endTime,
        duration: newDuration,
        status: 'rescheduled',
        rescheduledBy: user.userId,
        rescheduledAt: new Date()
      });

      // Notify the other party (non-blocking)
      const notifyUserId = session.tutor.userId === user.userId ? session.student.userId : session.tutor.userId;
      try {
        await Notification.create({
          userId: notifyUserId,
          type: 'session',
          title: 'Sesión reprogramada',
          message: `La sesión de ${session.subject} ha sido reprogramada`,
          relatedId: session.id,
          priority: 'high'
        });
      } catch (notifError) {
        logger.warn('Error creating notification for rescheduled session', { error: notifError.message });
      }

      logger.info('Session rescheduled', { sessionId: id, rescheduledBy: user.userId });
      return res.json({ success: true, message: 'Sesión reprogramada exitosamente', data: session });
    } catch (err) {
      logger.error('Error in SessionController.rescheduleSession', err);
      return res.status(500).json({ success: false, message: 'Error reprogramando sesión' });
    }
  }

  /**
   * GET /api/sessions/availability/:tutorId - Check tutor availability
   */
  async checkAvailability(req, res) {
    try {
      const { tutorId } = req.params;
      const { startDate, endDate } = req.query;

      const tutor = await Tutor.findByPk(tutorId);
      if (!tutor) {
        return res.status(404).json({ success: false, message: 'Tutor no encontrado' });
      }

      const start = new Date(startDate);
      const end = new Date(endDate);

      const bookedSessions = await Session.findAll({
        where: {
          tutorId,
          status: { [Op.notIn]: ['cancelled', 'completed'] },
          scheduledStartTime: {
            [Op.between]: [start, end]
          }
        },
        order: [['scheduledStartTime', 'ASC']],
        attributes: ['id', 'scheduledStartTime', 'scheduledEndTime', 'status']
      });

      return res.json({
        success: true,
        data: {
          tutorId,
          isAvailable: tutor.isAvailable,
          bookedSlots: bookedSessions,
          period: { start, end }
        }
      });
    } catch (err) {
      logger.error('Error in SessionController.checkAvailability', err);
      return res.status(500).json({ success: false, message: 'Error verificando disponibilidad' });
    }
  }

  /**
   * Obtener sesiones del estudiante
   */
  async getStudentSessions(req, res) {
    try {
      const { userId } = req.user;
      const { studentId } = req.query; // Permitir buscar por studentId específico
      
      if (!userId) {
        logger.warn('getStudentSessions: userId no encontrado en req.user');
        return res.status(401).json({ success: false, message: 'Usuario no autenticado' });
      }

      let student;

      // Si se proporciona studentId, buscar ese estudiante (para tutores viendo perfil)
      if (studentId) {
        logger.info(`getStudentSessions: Buscando student por studentId: ${studentId}`);
        student = await Student.findOne({ 
          where: { id: studentId }
        });
      } else {
        // Si no, buscar el estudiante del usuario autenticado
        logger.info(`getStudentSessions: Buscando student para userId: ${userId}`);
        student = await Student.findOne({ 
          where: { userId }
        });
      }
      
      if (!student) {
        logger.info(`No student profile found`);
        return res.status(404).json({ success: false, message: 'Perfil de estudiante no encontrado' });
      }

      logger.info(`getStudentSessions: Encontrado student ${student.id}, buscando sesiones...`);

      // Obtener sesiones del estudiante con includes necesarios
      const sessions = await Session.findAll({
        where: { studentId: student.id },
        include: [
          { 
            model: Tutor, 
            as: 'tutor', 
            include: [{ 
              model: User, 
              as: 'user',
              attributes: ['id', 'firstName', 'lastName', 'email', 'avatar']
            }] 
          },
          { 
            model: Student, 
            as: 'student', 
            include: [{ 
              model: User, 
              as: 'user',
              attributes: ['id', 'firstName', 'lastName', 'email', 'avatar']
            }] 
          },
          {
            model: Rating,
            as: 'ratings',
            required: false,
            attributes: ['id', 'rating', 'comment', 'createdAt', 'raterUserId', 'ratedUserId']
          }
        ],
        order: [['scheduledStartTime', 'DESC']],
        limit: 50
      });

      logger.info(`Retrieved ${sessions.length} sessions for student ${student.id}`);
      return res.status(200).json({ success: true, data: sessions });
    } catch (err) {
      console.error('DETAILED ERROR in getStudentSessions:', err);
      logger.error('Error in SessionController.getStudentSessions', {
        error: err.message,
        stack: err.stack,
        userId: req.user?.userId
      });
      return res.status(500).json({ success: false, message: 'Error obteniendo sesiones', error: err.message });
    }
  }

  /**
   * Obtener sesiones del tutor
   */
  async getTutorSessions(req, res) {
    try {
      const { userId } = req.user;
      
      if (!userId) {
        logger.warn('getTutorSessions: userId no encontrado en req.user');
        return res.status(401).json({ success: false, message: 'Usuario no autenticado' });
      }

      logger.info(`getTutorSessions: Buscando tutor para userId: ${userId}`);

      // Encontrar el tutor
      let tutor = await Tutor.findOne({ 
        where: { userId }
      });
      
      if (!tutor) {
        logger.info(`No tutor profile found for userId: ${userId}, attempting to create...`);
        
        // Intentar crear el perfil de tutor automáticamente
        try {
          tutor = await Tutor.create({
            userId,
            bio: null,
            specialties: [],
            education: [],
            certifications: [],
            experience: null,
            yearsOfExperience: 0,
            hourlyRate: 0.00,
            rating: 0.00,
            totalRatings: 0,
            totalSessions: 0,
            isVerified: false,
            isActive: true
          });
          logger.info(`Tutor profile auto-created for userId: ${userId}, tutorId: ${tutor.id}`);
        } catch (createError) {
          logger.error('Error auto-creating tutor profile:', createError);
          return res.status(404).json({ 
            success: false, 
            message: 'Perfil de tutor no encontrado. Por favor completa tu perfil primero.',
            userId 
          });
        }
      }

      logger.info(`getTutorSessions: Encontrado tutor ${tutor.id}, buscando sesiones...`);

      // Obtener sesiones del tutor con includes necesarios
      const sessions = await Session.findAll({
        where: { tutorId: tutor.id },
        logging: console.log, // Enable SQL logging
        include: [
          { 
            model: Student, 
            as: 'student', 
            include: [{ 
              model: User, 
              as: 'user',
              attributes: ['id', 'firstName', 'lastName', 'email', 'avatar']
            }] 
          },
          { 
            model: Tutor, 
            as: 'tutor', 
            include: [{ 
              model: User, 
              as: 'user',
              attributes: ['id', 'firstName', 'lastName', 'email', 'avatar']
            }] 
          },
          {
            model: Rating,
            as: 'ratings',
            required: false,
            attributes: ['id', 'rating', 'comment', 'createdAt', 'raterUserId', 'ratedUserId']
          }
        ],
        order: [['scheduledStartTime', 'DESC']],
        limit: 50
      });

      logger.info(`Retrieved ${sessions.length} sessions for tutor ${tutor.id}`);
      
      // Debug: Log each session status
      sessions.forEach(session => {
        console.log(`Session ${session.id}: status=${session.status}, tutorId=${session.tutorId}, studentId=${session.studentId}`);
      });
      
      return res.status(200).json({ success: true, data: sessions });
    } catch (err) {
      console.error('DETAILED ERROR in getTutorSessions:', err);
      logger.error('Error in SessionController.getTutorSessions', {
        error: err.message,
        stack: err.stack,
        userId: req.user?.userId
      });
      return res.status(500).json({ success: false, message: 'Error obteniendo sesiones', error: err.message });
    }
  }

  /**
   * GET /api/sessions/stats - Get session statistics
   */
  async getSessionStats(req, res) {
    try {
      const { startDate, endDate } = req.query;
      const sequelize = require('../config/database');
      
      const where = {};
      if (startDate && endDate) {
        where.scheduledStartTime = {
          [Op.between]: [new Date(startDate), new Date(endDate)]
        };
      }

      // Total sessions
      const total = await Session.count({ where });
      
      // Sessions by status
      const byStatus = await Session.findAll({
        attributes: [
          'status',
          [sequelize.fn('COUNT', sequelize.col('id')), 'count']
        ],
        where,
        group: ['status'],
        raw: true
      });

      // Completion rate
      const completed = await Session.count({ where: { ...where, status: 'completed' } });
      const completionRate = total > 0 ? ((completed / total) * 100).toFixed(2) : 0;

      // Average duration
      const avgDuration = await Session.findOne({
        attributes: [[sequelize.fn('AVG', sequelize.col('duration')), 'average']],
        where: { ...where, status: 'completed' },
        raw: true
      });

      logger.info('Session stats retrieved');
      
      res.json({
        success: true,
        data: {
          total,
          completed,
          completionRate: parseFloat(completionRate),
          averageDuration: avgDuration?.average || 0,
          byStatus: byStatus.reduce((acc, item) => {
            acc[item.status] = item.count;
            return acc;
          }, {})
        }
      });
    } catch (error) {
      logger.error('Error getting session stats:', error);
      res.status(500).json({ success: false, message: 'Error al obtener estadísticas de sesiones' });
    }
  }

  /**
   * GET /api/sessions/tutor/stats - Get tutor session statistics
   */
  async getTutorStats(req, res) {
    try {
      const user = req.user;
      const tutor = await Tutor.findOne({ where: { userId: user.userId } });

      if (!tutor) {
        return res.status(404).json({ success: false, message: 'Perfil de tutor no encontrado' });
      }

      const totalSessions = await Session.count({
        where: { tutorId: tutor.id }
      });

      const completedSessions = await Session.count({
        where: { tutorId: tutor.id, status: 'completed' }
      });

      // Calculate total earnings from completed sessions
      const earnings = await Session.sum('price', {
        where: { tutorId: tutor.id, status: 'completed' }
      });

      return res.json({
        success: true,
        totalSessions,
        completedSessions,
        totalEarnings: earnings || 0
      });
    } catch (err) {
      logger.error('Error in SessionController.getTutorStats', err);
      return res.status(500).json({ success: false, message: 'Error obteniendo estadísticas' });
    }
  }

  /**
   * GET /api/sessions/:id/conversation - Get conversation for a session
   */
  async getSessionConversation(req, res) {
    try {
      const { id } = req.params;
      const user = req.user;
      const { Conversation, Message, User } = require('../models');

      // Verify session exists and user has access
      const session = await Session.findByPk(id, {
        include: [
          { 
            model: Tutor, 
            as: 'tutor',
            include: [{ model: User, as: 'user' }]
          },
          { 
            model: Student, 
            as: 'student',
            include: [{ model: User, as: 'user' }]
          }
        ]
      });

      if (!session) {
        return res.status(404).json({ success: false, message: 'Sesión no encontrada' });
      }

      // Check authorization
      const isStudent = session.student && session.student.userId === user.userId;
      const isTutor = session.tutor && session.tutor.userId === user.userId;
      
      if (!isStudent && !isTutor && user.role !== 'admin') {
        return res.status(403).json({ 
          success: false, 
          message: 'No tienes acceso a esta conversación' 
        });
      }

      // Get or create conversation
      let conversation = await Conversation.findOne({
        where: { sessionId: id },
        include: [
          { model: User, as: 'studentUser', attributes: ['id', 'firstName', 'lastName', 'email', 'avatar'] },
          { model: User, as: 'tutorUser', attributes: ['id', 'firstName', 'lastName', 'email', 'avatar'] }
        ]
      });

      if (!conversation) {
        // Create conversation if it doesn't exist
        conversation = await Conversation.create({
          studentUserId: session.student.userId,
          tutorUserId: session.tutor.userId,
          sessionId: session.id,
          subject: `Chat de sesión: ${session.subject}`,
          status: 'active'
        });

        // Reload with users
        conversation = await Conversation.findByPk(conversation.id, {
          include: [
            { model: User, as: 'studentUser', attributes: ['id', 'firstName', 'lastName', 'email', 'avatar'] },
            { model: User, as: 'tutorUser', attributes: ['id', 'firstName', 'lastName', 'email', 'avatar'] }
          ]
        });

        logger.info('Conversation created on demand', { 
          conversationId: conversation.id, 
          sessionId: session.id 
        });
      }

      // Fetch messages separately to avoid join issues
      console.log('Fetching messages for conversation:', conversation.id);
      const messages = await Message.findAll({
        where: { conversationId: conversation.id },
        order: [['createdAt', 'ASC']],
        limit: 50,
        include: [
          {
            model: User,
            as: 'sender',
            attributes: ['id', 'firstName', 'lastName', 'email']
          }
        ],
        logging: console.log
      });
      console.log('Messages fetched:', messages.length);

      // Attach messages to conversation object
      const conversationData = conversation.toJSON();
      conversationData.messages = messages;

      return res.json({
        success: true,
        data: conversationData
      });
    } catch (err) {
      logger.error('Error in SessionController.getSessionConversation', err);
      return res.status(500).json({ 
        success: false, 
        message: 'Error obteniendo conversación',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  }

  /**
   * GET /api/sessions/pending-requests - Get pending session requests by subject for tutor
   */
  async getPendingRequests(req, res) {
    try {
      const { userId } = req.user;
      const { subject, subjects } = req.query;
      
      if (!userId) {
        return res.status(401).json({ success: false, message: 'Usuario no autenticado' });
      }

      logger.info(`getPendingRequests: Buscando solicitudes para tutor userId: ${userId}, subject: ${subject}, subjects: ${subjects}`);

      // Encontrar el tutor
      const tutor = await Tutor.findOne({ 
        where: { userId }
      });
      
      if (!tutor) {
        return res.status(404).json({ 
          success: false, 
          message: 'Perfil de tutor no encontrado'
        });
      }

      // Construir condiciones de búsqueda
      const whereConditions = {
        tutorId: tutor.id,
        status: 'scheduled' // Solicitudes pendientes
      };

      // Filtrar por materia(s) si se proporciona
      if (subject) {
        whereConditions.subject = subject;
      } else if (subjects) {
        // Si se envían múltiples materias (de una categoría), filtrar por todas
        const subjectsArray = subjects.split(',').map(s => s.trim()).filter(s => s);
        if (subjectsArray.length > 0) {
          whereConditions.subject = { [Op.in]: subjectsArray };
        }
      }

      // Obtener sesiones pendientes
      const pendingSessions = await Session.findAll({
        where: whereConditions,
        include: [
          { 
            model: Student, 
            as: 'student', 
            include: [{ 
              model: User, 
              as: 'user',
              attributes: ['id', 'firstName', 'lastName', 'email', 'avatar']
            }] 
          }
        ],
        order: [['createdAt', 'DESC']]
      });

      // Extraer estudiantes únicos de las sesiones
      const uniqueStudents = [];
      const studentIds = new Set();

      pendingSessions.forEach(session => {
        if (session.student && !studentIds.has(session.student.id)) {
          studentIds.add(session.student.id);
          uniqueStudents.push({
            ...session.student.toJSON(),
            requestedSubject: session.subject,
            sessionId: session.id,
            scheduledTime: session.scheduledStartTime
          });
        }
      });

      logger.info(`Found ${uniqueStudents.length} unique students with pending requests`);
      return res.status(200).json({ 
        success: true, 
        data: uniqueStudents,
        total: uniqueStudents.length
      });
    } catch (err) {
      logger.error('Error in SessionController.getPendingRequests', {
        error: err.message,
        stack: err.stack
      });
      return res.status(500).json({ 
        success: false, 
        message: 'Error obteniendo solicitudes pendientes',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  }

  /**
   * DELETE /api/sessions/:id - Eliminar sesión completada
   */
  async deleteSession(req, res) {
    try {
      const { id } = req.params;
      const user = req.user;

      const session = await Session.findByPk(id, {
        include: [
          { model: Tutor, as: 'tutor' },
          { model: Student, as: 'student' }
        ]
      });

      if (!session) {
        return res.status(404).json({ success: false, message: 'Sesión no encontrada' });
      }

      // Verificar que el usuario sea participante de la sesión
      const isParticipant = 
        session.tutor.userId === user.userId ||
        session.student.userId === user.userId ||
        user.role === 'admin';

      if (!isParticipant) {
        return res.status(403).json({ success: false, message: 'No autorizado para eliminar esta sesión' });
      }

      // Solo permitir eliminar sesiones completadas o canceladas
      if (!['completed', 'cancelled'].includes(session.status)) {
        return res.status(400).json({ 
          success: false, 
          message: 'Solo se pueden eliminar sesiones completadas o canceladas' 
        });
      }

      // Eliminar conversaciones asociadas primero
      const { Conversation } = require('../models');
      await Conversation.destroy({ where: { sessionId: id } });

      await session.destroy();

      logger.info('Session deleted', { sessionId: id, deletedBy: user.userId });
      return res.json({ success: true, message: 'Sesión eliminada exitosamente' });
    } catch (err) {
      logger.error('Error in SessionController.deleteSession', err);
      return res.status(500).json({ success: false, message: 'Error eliminando sesión' });
    }
  }
}

module.exports = new SessionController();

