/**
 * Assignment Controller
 * Controlador para operaciones CRUD de asignaciones/tareas
 */

const { Assignment, User, Tutor, Student, Session } = require('../models');
const logger = require('../utils/logger');
const { Op } = require('sequelize');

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
      const { titulo, descripcion, instrucciones, studentId, sessionId, fechaVencimiento, prioridad, rubrica, metasAprendizaje, tiempoEstimado } = req.body;
      const tutorId = req.user.id; // This is User ID. Wait, Assignment.tutorId references Tutors table?

      // Validaciones
      if (!titulo || titulo.trim().length < 3) {
        return res.status(400).json({ success: false, message: 'El título es requerido (mín. 3 caracteres)' });
      }
      if (!descripcion || descripcion.trim().length < 10) {
        return res.status(400).json({ success: false, message: 'La descripción es requerida (mín. 10 caracteres)' });
      }
      if (!studentId) {
        return res.status(400).json({ success: false, message: 'El ID del estudiante es requerido' });
      }
      if (!fechaVencimiento) {
        return res.status(400).json({ success: false, message: 'La fecha de vencimiento es requerida' });
      }

      const vencimiento = new Date(fechaVencimiento);
      if (vencimiento <= new Date()) {
        return res.status(400).json({ success: false, message: 'La fecha de vencimiento debe ser futura' });
      }

      // Verificar que el estudiante existe
      const student = await Student.findByPk(studentId);
      if (!student) {
        return res.status(404).json({ success: false, message: 'Estudiante no encontrado' });
      }

      // Obtener el ID del perfil de tutor del usuario actual
      const tutor = await Tutor.findOne({ where: { userId: tutorId } });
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
        titulo: escapeHtml(titulo.trim()),
        descripcion: escapeHtml(descripcion.trim()),
        instrucciones: instrucciones ? escapeHtml(instrucciones.trim()) : null,
        tutorId: tutor.id, // Usar el ID del perfil de tutor
        studentId,
        sessionId: sessionId || null,
        estado: 'assigned',
        fechaVencimiento: vencimiento,
        prioridad: prioridad || 'media',
        rubrica: rubrica || null,
        metasAprendizaje: metasAprendizaje || [],
        tiempoEstimado: tiempoEstimado || null
      });

      logger.info(`✅ Asignación creada: ${assignment.id} por tutor ${tutorId}`);

      res.status(201).json({
        success: true,
        message: 'Asignación creada correctamente',
        assignment: {
          id: assignment.id,
          titulo: assignment.titulo,
          estado: assignment.estado,
          fechaVencimiento: assignment.fechaVencimiento,
          diasParaVencer: assignment.diasParaVencer()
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
      if (estudianteId && userRole === 'admin') {
        where.studentId = estudianteId;
      }
      if (tutorId && userRole === 'admin') {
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
          { model: User, as: 'tutor', attributes: ['id', 'firstName', 'lastName', 'email', 'avatar'] },
          { model: User, as: 'estudiante', attributes: ['id', 'firstName', 'lastName', 'email', 'avatar'] },
          { model: Session, as: 'sesion', attributes: ['id', 'sessionDate', 'startTime'] }
        ]
      });

      if (!assignment) {
        return res.status(404).json({ success: false, message: 'Asignación no encontrada' });
      }

      // Verificar acceso (tutor, estudiante, o admin)
      if (assignment.tutorId !== userId && assignment.estudianteId !== userId && req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'No tienes permiso para ver esta asignación' });
      }

      logger.info(`📖 Asignación ${id} visualizada`);

      res.json({
        success: true,
        assignment: {
          ...assignment.toJSON(),
          diasParaVencer: assignment.diasParaVencer(),
          esVencida: assignment.esVencida(),
          diasRetraso: assignment.calcularDiasRetraso(),
          esEnTiempo: assignment.esEnTiempo(),
          progreso: assignment.obtenerProgresoVisual()
        }
      });
    } catch (error) {
      logger.error('❌ Error al obtener asignación:', error.message);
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
      const { titulo, descripcion, instrucciones, fechaVencimiento, prioridad, rubrica, metasAprendizaje } = req.body;
      const userId = req.user.id;

      const assignment = await Assignment.findByPk(id);

      if (!assignment) {
        return res.status(404).json({ success: false, message: 'Asignación no encontrada' });
      }

      // Verificar que solo el tutor pueda editar
      if (assignment.tutorId !== userId && req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Solo el tutor puede editar esta asignación' });
      }

      // Actualizar campos
      if (titulo) assignment.titulo = escapeHtml(titulo.trim());
      if (descripcion) assignment.descripcion = escapeHtml(descripcion.trim());
      if (instrucciones) assignment.instrucciones = escapeHtml(instrucciones.trim());
      if (fechaVencimiento) {
        const fecha = new Date(fechaVencimiento);
        if (fecha > new Date()) {
          assignment.fechaVencimiento = fecha;
        }
      }
      if (prioridad) assignment.prioridad = prioridad;
      if (rubrica) assignment.rubrica = rubrica;
      if (metasAprendizaje) assignment.metasAprendizaje = metasAprendizaje;

      await assignment.save();

      logger.info(`✏️  Asignación ${id} actualizada`);

      res.json({
        success: true,
        message: 'Asignación actualizada',
        assignment: assignment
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
      const { comentarios } = req.body;
      const userId = req.user.id;
      const files = req.files || [];

      const assignment = await Assignment.findByPk(id);

      if (!assignment) {
        return res.status(404).json({ success: false, message: 'Asignación no encontrada' });
      }

      // Verificar que es el estudiante
      if (assignment.estudianteId !== userId) {
        return res.status(403).json({ success: false, message: 'No eres el estudiante asignado' });
      }

      // Verificar estado
      if (!assignment.puedeSerEntregada()) {
        return res.status(400).json({ success: false, message: `No puedes entregar en estado ${assignment.estado}` });
      }

      // Agregar archivos
      for (const file of files) {
        assignment.agregarArchivoEntrega(file.originalname, `/uploads/assignments/${file.filename}`, file.size, file.mimetype);
      }

      // Agregar comentario del estudiante
      if (comentarios) {
        assignment.agregarComentario('Estudiante', comentarios, userId, 'estudiante');
      }

      // Actualizar estado
      assignment.estado = 'submitted';
      assignment.fechaEntrega = new Date();

      await assignment.save();

      logger.info(`✅ Asignación ${id} entregada por estudiante`);

      res.json({
        success: true,
        message: 'Asignación entregada correctamente',
        assignment: {
          id: assignment.id,
          estado: assignment.estado,
          fechaEntrega: assignment.fechaEntrega,
          archivosEntrega: assignment.archivosEntrega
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
      const userId = req.user.id;

      // Validaciones
      if (calificacion === undefined || calificacion === null) {
        return res.status(400).json({ success: false, message: 'La calificación es requerida' });
      }
      if (isNaN(calificacion) || calificacion < 0 || calificacion > 100) {
        return res.status(400).json({ success: false, message: 'La calificación debe estar entre 0 y 100' });
      }

      const assignment = await Assignment.findByPk(id);

      if (!assignment) {
        return res.status(404).json({ success: false, message: 'Asignación no encontrada' });
      }

      // Verificar que es el tutor
      if (assignment.tutorId !== userId && req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'No eres el tutor asignado' });
      }

      // Verificar que fue entregada
      if (!assignment.puedeSerCalificada()) {
        return res.status(400).json({ success: false, message: 'Solo puedes calificar asignaciones entregadas' });
      }

      // Actualizar calificación
      assignment.calificacion = parseFloat(calificacion);
      assignment.comentarioCalificacion = comentario ? escapeHtml(comentario.trim()) : null;
      assignment.estado = 'graded';
      assignment.fechaCalificacion = new Date();
      if (puntuacionRubrica) {
        assignment.puntuacionRubrica = puntuacionRubrica;
      }

      // Agregar comentario del tutor
      if (comentario) {
        assignment.agregarComentario('Tutor', comentario, userId, 'tutor');
      }

      await assignment.save();

      logger.info(`⭐ Asignación ${id} calificada con ${calificacion} puntos`);

      res.json({
        success: true,
        message: 'Asignación calificada',
        assignment: {
          id: assignment.id,
          estado: assignment.estado,
          calificacion: assignment.calificacion,
          comentarioCalificacion: assignment.comentarioCalificacion,
          fechaCalificacion: assignment.fechaCalificacion
        }
      });
    } catch (error) {
      logger.error('❌ Error al calificar asignación:', error.message);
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
      const userId = req.user.id;
      const files = req.files || [];

      if (!files || files.length === 0) {
        return res.status(400).json({ success: false, message: 'No se proporcionaron archivos' });
      }

      const assignment = await Assignment.findByPk(id);

      if (!assignment) {
        return res.status(404).json({ success: false, message: 'Asignación no encontrada' });
      }

      // Verificar acceso (tutor o admin para agregar recursos, estudiante para entregas)
      const esTutor = assignment.tutorId === userId;
      const esEstudiante = assignment.estudianteId === userId;

      if (!esTutor && !esEstudiante && req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'No tienes permiso para subir archivos' });
      }

      // Agregar archivos
      for (const file of files) {
        if (esTutor || req.user.role === 'admin') {
          assignment.agregarArchivo(file.originalname, `/uploads/assignments/${file.filename}`, file.size, file.mimetype);
        } else if (esEstudiante) {
          assignment.agregarArchivoEntrega(file.originalname, `/uploads/assignments/${file.filename}`, file.size, file.mimetype);
        }
      }

      await assignment.save();

      logger.info(`📎 ${files.length} archivos subidos a asignación ${id}`);

      res.json({
        success: true,
        message: `${files.length} archivo(s) subido(s) correctamente`,
        archivos: esTutor ? assignment.archivos : assignment.archivosEntrega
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
      const userId = req.user.id;

      const assignment = await Assignment.findByPk(id);

      if (!assignment) {
        return res.status(404).json({ success: false, message: 'Asignación no encontrada' });
      }

      // Solo el tutor o admin puede eliminar
      if (assignment.tutorId !== userId && req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'No tienes permiso para eliminar' });
      }

      // No permitir eliminar si ya fue entregada
      if (['submitted', 'graded', 'completed'].includes(assignment.estado)) {
        return res.status(400).json({ success: false, message: 'No puedes eliminar asignaciones ya entregadas' });
      }

      await assignment.destroy();

      logger.info(`🗑️  Asignación ${id} eliminada`);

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
