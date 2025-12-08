/**
 * Assignment Controller
 * Controlador para operaciones CRUD de asignaciones/tareas
 */

const { Assignment, User, Tutor, Student, Session } = require('../models');
const logger = require('../utils/logger');
const { Op } = require('sequelize');
const config = require('../config/environment');

// Función helper para sanitización
const escapeHtml = (text) => {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
};

class AssignmentController {
  /**
   * Crear nueva asignación
   * POST /api/assignments
   */
  static async create(req, res) {
    try {
      const { title, description, instructions, studentId, sessionId, dueDate, priority, rubric, learningGoals, estimatedTime } = req.body;
      const userId = req.user.id;

      // Validaciones handled by validator middleware
      const vencimiento = new Date(dueDate);
      if (vencimiento <= new Date()) {
        return res.status(400).json({ success: false, message: 'La fecha de vencimiento debe ser futura' });
      }

      // Verificar que el estudiante existe
      const student = await Student.findByPk(studentId);
      if (!student) {
        return res.status(404).json({ success: false, message: 'Estudiante no encontrado' });
      }

      // Obtener el ID del perfil de tutor del usuario actual
      const tutor = await Tutor.findOne({ where: { userId } });
      if (!tutor) {
        return res.status(404).json({ success: false, message: 'Perfil de tutor no encontrado' });
      }

      // Verificar sesión si se proporciona
      if (sessionId) {
        const session = await Session.findByPk(sessionId);
        if (!session) {
          return res.status(404).json({ success: false, message: 'Sesión no encontrada' });
        }
      }

      // Crear asignación
      const assignment = await Assignment.create({
        title: escapeHtml(title.trim()),
        description: escapeHtml(description.trim()),
        subject: 'General', // Default subject, can be added to frontend later
        instructions: instructions ? escapeHtml(instructions.trim()) : null,
        tutorId: tutor.id,
        studentId,
        sessionId: sessionId || null,
        status: 'assigned',
        dueDate: vencimiento,
        priority: priority || 'medium',
        maxGrade: 100.00,
        attachments: []
      });

      logger.info(`✅ Asignación creada: ${assignment.id} por tutor ${userId}`);

      res.status(201).json({
        success: true,
        message: 'Asignación creada correctamente',
        assignment: {
          id: assignment.id,
          title: assignment.title,
          status: assignment.status,
          dueDate: assignment.dueDate
        }
      });
    } catch (error) {
      logger.error('❌ Error al crear asignación:', error.message);
      res.status(500).json({ success: false, message: 'Error al crear asignación' });
    }
  }

  /**
   * Obtener asignaciones (con filtros)
   * GET /api/assignments
   */
  static async list(req, res) {
    try {
      const { estado, estudianteId, tutorId, vencidas, proximas, filtro } = req.query;
      const userId = req.user.userId;
      const userRole = req.user.role;

      let where = {};

      // Filtro por rol
      if (userRole === 'estudiante' || userRole === 'student') {
        // Buscar el Student asociado al usuario
        const student = await Student.findOne({ where: { userId } });
        if (student) {
          where.studentId = student.id;
        } else {
          // Si no existe el perfil de estudiante, devolver array vacío
          return res.json({ success: true, total: 0, assignments: [] });
        }
      } else if (userRole === 'tutor') {
        // Buscar el Tutor asociado al usuario
        const tutor = await Tutor.findOne({ where: { userId } });
        if (tutor) {
          where.tutorId = tutor.id;
        } else {
          // Si no existe el perfil de tutor, devolver array vacío
          return res.json({ success: true, total: 0, assignments: [] });
        }
      } else if (userRole === 'admin') {
        // Admin ve todas
      }

      // Filtros adicionales
      if (estado) {
        where.status = estado;
      }
      if (estudianteId) {
        // Permitir filtrar por estudianteId para cualquier usuario autenticado
        where.studentId = estudianteId;
      }
      if (tutorId && (userRole === 'admin' || userRole === 'tutor')) {
        where.tutorId = tutorId;
      }

      // Filtros especiales
      if (vencidas === 'true') {
        where.dueDate = { [Op.lt]: new Date() };
      }
      if (proximas === 'true') {
        const ahora = new Date();
        const una_semana = new Date(ahora.getTime() + 7 * 24 * 60 * 60 * 1000);
        where.dueDate = { [Op.between]: [ahora, una_semana] };
      }

      // Búsqueda por texto
      if (filtro) {
        where[Op.or] = [
          { title: { [Op.iLike]: `%${filtro}%` } },
          { description: { [Op.iLike]: `%${filtro}%` } }
        ];
      }

      const assignments = await Assignment.findAll({
        where,
        include: [
          { 
            model: Tutor, 
            as: 'tutor',
            include: [{ 
              model: User, 
              as: 'user',
              attributes: ['firstName', 'lastName', 'email', 'avatar']
            }]
          },
          { 
            model: Student, 
            as: 'student',
            include: [{ 
              model: User, 
              as: 'user',
              attributes: ['firstName', 'lastName', 'email', 'avatar']
            }]
          }
        ],
        order: [['dueDate', 'ASC']],
        limit: 50
      });

      logger.info(`📋 ${assignments.length} asignaciones obtenidas para ${userRole}`);

      res.json({
        success: true,
        total: assignments.length,
        data: assignments.map(a => ({
          id: a.id,
          title: a.title,
          description: a.description ? a.description.substring(0, 100) + '...' : '',
          status: a.status,
          priority: a.priority,
          dueDate: a.dueDate,
          grade: a.grade,
          tutor: a.tutor && a.tutor.user ? {
            id: a.tutor.id,
            firstName: a.tutor.user.firstName,
            lastName: a.tutor.user.lastName,
            email: a.tutor.user.email,
            avatar: a.tutor.user.avatar
          } : null,
          student: a.student && a.student.user ? {
            id: a.student.id,
            firstName: a.student.user.firstName,
            lastName: a.student.user.lastName,
            email: a.student.user.email,
            avatar: a.student.user.avatar
          } : null
        }))
      });
    } catch (error) {
      logger.error('❌ Error al obtener asignaciones:', error);
      console.error('Stack trace completo:', error);
      res.status(500).json({ success: false, message: 'Error al obtener asignaciones' });
    }
  }

  /**
   * Obtener una asignación por ID
   * GET /api/assignments/:id
   */
  static async getById(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      const assignment = await Assignment.findByPk(id, {
        include: [
          { 
            model: Tutor, 
            as: 'tutor',
            include: [{ model: User, as: 'user', attributes: ['id', 'firstName', 'lastName', 'email', 'avatar'] }]
          },
          { 
            model: Student, 
            as: 'student',
            include: [{ model: User, as: 'user', attributes: ['id', 'firstName', 'lastName', 'email', 'avatar'] }]
          },
          { 
            model: Session, 
            as: 'session', 
            attributes: ['id', 'scheduledStartTime', 'duration', 'subject', 'status']
          }
        ]
      });

      if (!assignment) {
        return res.status(404).json({ success: false, message: 'Asignación no encontrada' });
      }

      // Obtener el tutor del usuario actual para verificar permisos
      const tutor = await Tutor.findOne({ where: { userId } });
      const student = await Student.findOne({ where: { userId } });

      // Verificar acceso (tutor, estudiante, o admin)
      const isTutor = tutor && assignment.tutorId === tutor.id;
      const isStudent = student && assignment.studentId === student.id;
      const isAdmin = req.user.role === 'admin';

      if (!isTutor && !isStudent && !isAdmin) {
        return res.status(403).json({ success: false, message: 'No tienes permiso para ver esta asignación' });
      }

      logger.info(`📖 Asignación ${id} visualizada por usuario ${userId}`);

      // Normalizar y verificar existencia física de archivos adjuntos
      try {
        const fs = require('fs');
        const path = require('path');
        const normalize = (list) => Array.isArray(list) ? list.map(f => {
          if (!f || !f.url) return f;
          // Asegurar prefijo /uploads/assignments/
          const filename = f.url.split(/[\\/]/).pop();
          const normalizedUrl = f.url.startsWith('/uploads/') ? f.url : `/uploads/assignments/${filename}`;
          const diskPath = path.join(__dirname, '../../../uploads/assignments', filename);
          return { ...f, url: normalizedUrl, exists: fs.existsSync(diskPath) };
        }) : [];
        assignment.submissionAttachments = normalize(assignment.submissionAttachments);
        // Si hubiera otros tipos de attachments en el futuro se pueden normalizar aquí
      } catch (fileCheckError) {
        logger.warn(`No se pudo verificar archivos de asignación ${id}: ${fileCheckError.message}`);
      }

      res.json({
        success: true,
        data: assignment
      });
    } catch (error) {
      logger.error('❌ Error al obtener asignación:', error.message, error.stack);
      res.status(500).json({ success: false, message: 'Error al obtener asignación' });
    }
  }

  /**
   * Actualizar asignación
   * PUT /api/assignments/:id
   */
  static async update(req, res) {
    try {
      const { id } = req.params;
      const { title, description, instructions, dueDate, priority, status, subject, estimatedTime, maxGrade } = req.body;
      const userId = req.user.userId;
      const userRole = req.user.role;

      const assignment = await Assignment.findByPk(id);

      if (!assignment) {
        return res.status(404).json({ success: false, message: 'Asignación no encontrada' });
      }

      // Verificar que solo el tutor pueda editar
      if (userRole !== 'admin') {
        const tutor = await Tutor.findOne({ where: { userId } });
        if (!tutor || assignment.tutorId !== tutor.id) {
          return res.status(403).json({ success: false, message: 'Solo el tutor puede editar esta asignación' });
        }
      }

      // Actualizar campos
      if (title !== undefined) assignment.title = escapeHtml(title.trim());
      if (description !== undefined) assignment.description = escapeHtml(description.trim());
      if (instructions !== undefined) assignment.instructions = escapeHtml(instructions.trim());
      if (subject !== undefined) assignment.subject = subject.trim();
      if (dueDate !== undefined) {
        const fecha = new Date(dueDate);
        assignment.dueDate = fecha;
      }
      if (priority !== undefined) assignment.priority = priority;
      if (status !== undefined) assignment.status = status;
      if (estimatedTime !== undefined) assignment.estimatedTime = estimatedTime;
      if (maxGrade !== undefined) assignment.maxGrade = maxGrade;

      await assignment.save();

      logger.info(`✏️  Asignación ${id} actualizada por ${userRole}`);

      res.json({
        success: true,
        message: 'Asignación actualizada',
        data: {
          id: assignment.id,
          title: assignment.title,
          description: assignment.description,
          status: assignment.status,
          priority: assignment.priority,
          dueDate: assignment.dueDate
        }
      });
    } catch (error) {
      logger.error('❌ Error al actualizar asignación:', error.message);
      res.status(500).json({ success: false, message: 'Error al actualizar asignación' });
    }
  }

  /**
   * Entregar asignación (enviar archivos)
   * POST /api/assignments/:id/submit
   */
  static async submit(req, res) {
    try {
      const { id } = req.params;
      const { comentarios, deleteFiles } = req.body;
      const userId = req.user.userId;
      const files = req.files || [];

      logger.info(`📂 Recibidos ${files.length} archivos para asignación ${id}`);

      const assignment = await Assignment.findByPk(id);

      if (!assignment) {
        return res.status(404).json({ success: false, message: 'Asignación no encontrada' });
      }

      // Buscar el Student por userId
      let student = await Student.findOne({ where: { userId } });
      if (!student) {
        // Crear perfil de estudiante automáticamente si no existe
        logger.info(`Auto-creando perfil de estudiante para userId: ${userId}`);
        student = await Student.create({
          userId
        });
        logger.info(`Perfil de estudiante creado automáticamente: ${student.id}`);
      }

      // Verificar que es el estudiante asignado
      if (assignment.studentId !== student.id) {
        logger.warn(`Estudiante ${student.id} intentó entregar asignación de estudiante ${assignment.studentId}`);
        return res.status(403).json({ 
          success: false, 
          message: 'Esta asignación no está asignada a ti. No puedes entregarla.',
          debug: config.isDevelopment ? {
            yourStudentId: student.id,
            assignmentStudentId: assignment.studentId
          } : undefined
        });
      }

      // Verificar estado (puede entregar/re-entregar si no está calificada o completada)
      if (['reviewed', 'completed'].includes(assignment.status)) {
        return res.status(400).json({ success: false, message: `No puedes modificar una asignación en estado ${assignment.status}` });
      }

      // Obtener archivos existentes
      let existingFiles = assignment.submissionAttachments || [];

      // Procesar eliminaciones de archivos
      if (deleteFiles) {
        try {
          const filesToDelete = JSON.parse(deleteFiles);
          if (Array.isArray(filesToDelete) && filesToDelete.length > 0) {
            // Filtrar archivos que no están en la lista de eliminación
            existingFiles = existingFiles.filter((file, index) => !filesToDelete.includes(index));
            logger.info(`🗑️ ${filesToDelete.length} archivo(s) eliminado(s) de asignación ${id}`);
          }
        } catch (parseError) {
          logger.warn('Error al parsear deleteFiles:', parseError.message);
        }
      }

      // Preparar archivos nuevos adjuntos
      const newAttachments = files.map(file => {
        const fileInfo = {
          name: file.originalname,
          url: `/uploads/assignments/${file.filename}`,
          size: file.size,
          type: file.mimetype,
          uploadedAt: new Date()
        };
        logger.info(`📎 Archivo guardado: ${file.filename} -> ${fileInfo.url}`);
        return fileInfo;
      });

      // Combinar archivos existentes (después de eliminaciones) con nuevos
      const finalAttachments = [...existingFiles, ...newAttachments];

      // Actualizar asignación
      assignment.submissionAttachments = finalAttachments;
      assignment.submissionContent = comentarios || assignment.submissionContent;
      assignment.status = 'submitted';
      
      // Solo actualizar submittedAt si es la primera vez
      if (!assignment.submittedAt) {
        assignment.submittedAt = new Date();
      }
      
      // Marcar como tarde si pasó la fecha de vencimiento
      if (new Date() > new Date(assignment.dueDate)) {
        assignment.isLate = true;
      }

      await assignment.save();

      const isUpdate = assignment.submittedAt && (files.length > 0 || deleteFiles);
      logger.info(`✅ Asignación ${id} ${isUpdate ? 'actualizada' : 'entregada'} por estudiante ${student.id}`);

      res.json({
        success: true,
        message: isUpdate ? 'Asignación actualizada correctamente' : 'Asignación entregada correctamente',
        assignment: {
          id: assignment.id,
          status: assignment.status,
          submittedAt: assignment.submittedAt,
          submissionAttachments: assignment.submissionAttachments,
          isLate: assignment.isLate
        }
      });
    } catch (error) {
      logger.error('❌ Error al entregar asignación:', error.message);
      res.status(500).json({ success: false, message: 'Error al entregar asignación' });
    }
  }

  /**
   * Calificar asignación
   * POST /api/assignments/:id/grade
   */
  static async grade(req, res) {
    try {
      const { id } = req.params;
      const { calificacion, comentario, puntuacionRubrica } = req.body;
      const userId = req.user.userId;

      logger.info(`📝 Calificando asignación ${id}: calificacion=${calificacion}, comentario=${comentario}`);

      // Validaciones
      if (calificacion === undefined || calificacion === null) {
        return res.status(400).json({ success: false, message: 'La calificación es requerida' });
      }
      if (isNaN(calificacion) || calificacion < 0 || calificacion > 100) {
        return res.status(400).json({ success: false, message: 'La calificación debe estar entre 0 y 100' });
      }

      const assignment = await Assignment.findByPk(id, {
        include: [{
          model: Tutor,
          as: 'tutor',
          attributes: ['id', 'userId']
        }]
      });

      if (!assignment) {
        return res.status(404).json({ success: false, message: 'Asignación no encontrada' });
      }

      // Verificar que es el tutor
      if (assignment.tutor.userId !== userId && req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'No eres el tutor asignado' });
      }

      // Verificar que fue entregada o ya está revisada
      if (assignment.status !== 'submitted' && assignment.status !== 'reviewed') {
        return res.status(400).json({ success: false, message: 'Solo puedes calificar asignaciones entregadas' });
      }

      // Actualizar calificación
      const gradeValue = parseFloat(calificacion);
      logger.info(`📊 Grade value after parseFloat: ${gradeValue}, type: ${typeof gradeValue}`);
      
      assignment.grade = gradeValue;
      assignment.feedback = comentario ? escapeHtml(comentario.trim()) : null;
      assignment.status = 'reviewed';
      assignment.reviewedAt = new Date();
      if (puntuacionRubrica) {
        assignment.rubricScore = puntuacionRubrica;
      }

      logger.info(`Guardando calificación: grade=${assignment.grade}, status=${assignment.status}`);
      await assignment.save();

      logger.info(`⭐ Asignación ${id} calificada con ${calificacion} puntos`);

      res.json({
        success: true,
        message: 'Asignación calificada',
        assignment: {
          id: assignment.id,
          status: assignment.status,
          grade: assignment.grade,
          feedback: assignment.feedback,
          reviewedAt: assignment.reviewedAt
        }
      });
    } catch (error) {
      logger.error('❌ Error al calificar asignación:', error.message);
      logger.error('Error completo:', error);
      logger.error('Stack trace:', error.stack);
      if (error.errors) {
        logger.error('Validation errors:', JSON.stringify(error.errors, null, 2));
      }
      res.status(500).json({ success: false, message: 'Error al calificar asignación' });
    }
  }

  /**
   * Agregar comentario a asignación
   * POST /api/assignments/:id/comment
   */
  static async addComment(req, res) {
    try {
      const { id } = req.params;
      const { contenido } = req.body;
      const userId = req.user.id;

      if (!contenido || contenido.trim().length < 1) {
        return res.status(400).json({ success: false, message: 'El comentario no puede estar vacío' });
      }

      const assignment = await Assignment.findByPk(id);

      if (!assignment) {
        return res.status(404).json({ success: false, message: 'Asignación no encontrada' });
      }

      // Verificar acceso
      if (assignment.tutorId !== userId && assignment.estudianteId !== userId && req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'No tienes permiso para comentar' });
      }

      const user = await User.findByPk(userId, { attributes: ['firstName', 'lastName'] });
      const rol = assignment.tutorId === userId ? 'tutor' : 'estudiante';

      assignment.agregarComentario(
        `${user.firstName} ${user.lastName}`,
        escapeHtml(contenido.trim()),
        userId,
        rol
      );

      await assignment.save();

      logger.info(`💬 Comentario agregado a asignación ${id}`);

      res.json({
        success: true,
        message: 'Comentario agregado',
        comentario: assignment.comentarios[assignment.comentarios.length - 1]
      });
    } catch (error) {
      logger.error('❌ Error al agregar comentario:', error.message);
      res.status(500).json({ success: false, message: 'Error al agregar comentario' });
    }
  }

  /**
   * Subir archivos a asignación
   * POST /api/assignments/:id/upload
   */
  static async uploadFiles(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.userId;
      const files = req.files || [];

      if (!files || files.length === 0) {
        return res.status(400).json({ success: false, message: 'No se proporcionaron archivos' });
      }

      const assignment = await Assignment.findByPk(id, {
        include: [
          { 
            model: Tutor, 
            as: 'tutor',
            attributes: ['id', 'userId']
          },
          { 
            model: Student, 
            as: 'student',
            attributes: ['id', 'userId']
          }
        ]
      });

      if (!assignment) {
        return res.status(404).json({ success: false, message: 'Asignación no encontrada' });
      }

      // Verificar acceso (tutor para attachments, estudiante para submissionAttachments)
      const isTutor = assignment.tutor && assignment.tutor.userId === userId;
      const isStudent = assignment.student && assignment.student.userId === userId;

      if (!isTutor && !isStudent && req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'No tienes permiso para subir archivos' });
      }

      // Preparar nuevos archivos
      const newAttachments = files.map(file => ({
        name: file.originalname,
        url: `/uploads/assignments/${file.filename}`,
        size: file.size,
        type: file.mimetype,
        uploadedAt: new Date()
      }));

      // Agregar archivos según el rol
      if (isTutor || req.user.role === 'admin') {
        const existingAttachments = assignment.attachments || [];
        assignment.attachments = [...existingAttachments, ...newAttachments];
      } else if (isStudent) {
        const existingSubmissionAttachments = assignment.submissionAttachments || [];
        assignment.submissionAttachments = [...existingSubmissionAttachments, ...newAttachments];
      }

      await assignment.save();

      logger.info(`📎 ${files.length} archivos subidos a asignación ${id}`);

      res.json({
        success: true,
        message: `${files.length} archivo(s) subido(s) correctamente`,
        attachments: isTutor ? assignment.attachments : assignment.submissionAttachments
      });
    } catch (error) {
      logger.error('❌ Error al subir archivos:', error.message);
      res.status(500).json({ success: false, message: 'Error al subir archivos' });
    }
  }

  /**
   * Marcar como completada
   * PUT /api/assignments/:id/complete
   */
  static async complete(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      const assignment = await Assignment.findByPk(id);

      if (!assignment) {
        return res.status(404).json({ success: false, message: 'Asignación no encontrada' });
      }

      // Solo el tutor puede marcar como completada
      if (assignment.tutorId !== userId && req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Solo el tutor puede marcar como completada' });
      }

      if (assignment.estado !== 'graded') {
        return res.status(400).json({ success: false, message: 'Solo puede completarse si está calificada' });
      }

      assignment.estado = 'completed';
      await assignment.save();

      logger.info(`✔️  Asignación ${id} marcada como completada`);

      res.json({
        success: true,
        message: 'Asignación marcada como completada',
        assignment: { id: assignment.id, estado: assignment.estado }
      });
    } catch (error) {
      logger.error('❌ Error al completar asignación:', error.message);
      res.status(500).json({ success: false, message: 'Error al completar asignación' });
    }
  }

  /**
   * Cancelar asignación
   * PUT /api/assignments/:id/cancel
   */
  static async cancel(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const { motivo } = req.body;

      const assignment = await Assignment.findByPk(id);

      if (!assignment) {
        return res.status(404).json({ success: false, message: 'Asignación no encontrada' });
      }

      // Solo el tutor o admin puede cancelar
      if (assignment.tutorId !== userId && req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'No tienes permiso para cancelar' });
      }

      assignment.estado = 'cancelled';
      if (motivo) {
        assignment.agregarComentario('Sistema', `Cancelada: ${motivo}`, userId, 'tutor');
      }

      await assignment.save();

      logger.info(`❌ Asignación ${id} cancelada`);

      res.json({
        success: true,
        message: 'Asignación cancelada',
        assignment: { id: assignment.id, estado: assignment.estado }
      });
    } catch (error) {
      logger.error('❌ Error al cancelar asignación:', error.message);
      res.status(500).json({ success: false, message: 'Error al cancelar asignación' });
    }
  }

  /**
   * Eliminar asignación
   * DELETE /api/assignments/:id
   */
  static async delete(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.userId;
      const userRole = req.user.role;

      const assignment = await Assignment.findByPk(id);

      if (!assignment) {
        return res.status(404).json({ success: false, message: 'Asignación no encontrada' });
      }

      // Solo el tutor o admin puede eliminar
      if (userRole !== 'admin') {
        const tutor = await Tutor.findOne({ where: { userId } });
        if (!tutor || assignment.tutorId !== tutor.id) {
          return res.status(403).json({ success: false, message: 'No tienes permiso para eliminar' });
        }
      }

      // No permitir eliminar si ya fue entregada (opcional - comentado para permitir más flexibilidad)
      // if (['submitted', 'reviewed', 'completed'].includes(assignment.status)) {
      //   return res.status(400).json({ success: false, message: 'No puedes eliminar asignaciones ya entregadas' });
      // }

      await assignment.destroy();

      logger.info(`🗑️  Asignación ${id} eliminada por ${userRole}`);

      res.json({
        success: true,
        message: 'Asignación eliminada correctamente'
      });
    } catch (error) {
      logger.error('❌ Error al eliminar asignación:', error.message);
      res.status(500).json({ success: false, message: 'Error al eliminar asignación' });
    }
  }

  /**
   * Obtener estadísticas de asignaciones
   * GET /api/assignments/stats/overview
   */
  static async getStats(req, res) {
    try {
      const userId = req.user.id;
      const userRole = req.user.role;

      let where = userRole === 'estudiante' ? { estudianteId: userId } : { tutorId: userId };
      if (userRole === 'admin') where = {};

      const total = await Assignment.count({ where });
      const porCalificar = await Assignment.count({ where: { ...where, estado: 'submitted' } });
      const vencidas = await Assignment.count({ where: { ...where, fechaVencimiento: { [Op.lt]: new Date() } } });

      const calificaciones = await Assignment.findAll({
        where: { ...where, calificacion: { [Op.not]: null } },
        attributes: [[sequelize.fn('AVG', sequelize.col('calificacion')), 'promedio']],
        raw: true
      });

      const promedio = calificaciones[0]?.promedio || 0;

      logger.info(`📊 Estadísticas de asignaciones obtenidas`);

      res.json({
        success: true,
        stats: {
          total,
          porCalificar,
          vencidas,
          calificacionPromedio: Math.round(promedio * 100) / 100
        }
      });
    } catch (error) {
      logger.error('❌ Error al obtener estadísticas:', error.message);
      res.status(500).json({ success: false, message: 'Error al obtener estadísticas' });
    }
  }
}

module.exports = AssignmentController;
