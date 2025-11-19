const { User, Student, Session, Assignment } = require('../models');
const { Op } = require('sequelize');
const logger = require('../utils/logger');

class StudentController {
  // GET /api/students/me - Get current authenticated student
  async getMe(req, res) {
    logger.info('StudentController.getMe called', { user: req.user }); // Add this log
    try {
      const user = req.user;
      if (!user || user.role !== 'student') {
        return res.status(403).json({ success: false, message: 'Acceso denegado. Requiere rol de estudiante' });
      }

      // Try to find existing student
      let student = await Student.findOne({
        where: { userId: user.userId },
        include: [
          {
            model: User,
            as: 'user',
            attributes: ['id', 'email', 'firstName', 'lastName', 'role', 'avatar']
          }
        ]
      });

      // If no student record exists, create one automatically
      if (!student) {
        logger.info('Creating new student profile for user', { userId: user.userId }); // Add this log
        student = await Student.create({
          userId: user.userId
        });
        
        student = await Student.findByPk(student.id, {
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['id', 'email', 'firstName', 'lastName', 'role', 'avatar']
            }
          ]
        });
        
        logger.info('Auto-created student profile', { userId: user.userId, studentId: student.id });
      }

      res.json({ success: true, data: student });
    } catch (err) {
      logger.error('CRITICAL Error in StudentController.getMe', err); // Enhance this log
      res.status(500).json({ success: false, message: 'Error obteniendo información del estudiante' });
    }
  }

  // GET /api/students/:id - Get student by ID (public or authenticated)
  async getById(req, res) {
    try {
      const { id } = req.params;
      const student = await Student.findOne({
        where: { id },
        include: [
          {
            model: User,
            as: 'user',
            attributes: ['id', 'email', 'firstName', 'lastName', 'role', 'avatar', 'createdAt']
          }
        ]
      });

      if (!student) {
        return res.status(404).json({ success: false, message: 'Student not found' });
      }

      res.json({ success: true, data: student });
    } catch (err) {
      logger.error('Error in StudentController.getById', err);
      res.status(500).json({ success: false, message: 'Error obteniendo estudiante' });
    }
  }

  // POST /api/students/profile - Create student profile (requires auth + student role)
  async createProfile(req, res) {
    try {
      const user = req.user;
      if (!user || user.role !== 'student') {
        return res.status(403).json({ success: false, message: 'Acceso denegado. Se requiere rol de estudiante' });
      }

      // Check if student profile already exists
      const existingStudent = await Student.findOne({ where: { userId: user.userId } });
      if (existingStudent) {
        return res.status(400).json({ success: false, message: 'Ya tienes un perfil de estudiante creado' });
      }

      const { gradeLevel, school, learningGoals, subjectsOfInterest, parentContact } = req.body;

      const student = await Student.create({
        userId: user.userId,
        gradeLevel,
        school,
        learningGoals,
        subjectsOfInterest,
        parentContact
      });

      const fullStudent = await Student.findByPk(student.id, {
        include: [{ model: User, as: 'user', attributes: ['id', 'firstName', 'lastName', 'email'] }]
      });

      logger.info('Student profile created', { userId: user.userId, studentId: student.id });
      return res.status(201).json({ success: true, message: 'Perfil de estudiante creado exitosamente', data: fullStudent });
    } catch (err) {
      logger.error('Error in StudentController.createProfile', err);
      return res.status(500).json({ success: false, message: 'Error creando perfil de estudiante' });
    }
  }

  // PUT /api/students/profile - Update student profile (requires auth + student role)
  async updateProfile(req, res) {
    try {
      const user = req.user;
      if (!user || user.role !== 'student') {
        return res.status(403).json({ success: false, message: 'Acceso denegado' });
      }

      const { gradeLevel, school, learningGoals, subjectsOfInterest, parentContact } = req.body;
      const student = await Student.findOne({ where: { userId: user.userId } });
      
      if (!student) {
        return res.status(404).json({ success: false, message: 'Perfil de estudiante no encontrado. Crea uno primero.' });
      }

      await student.update({ 
        gradeLevel, 
        school, 
        learningGoals, 
        subjectsOfInterest,
        parentContact
      });

      const updatedStudent = await Student.findByPk(student.id, {
        include: [{ model: User, as: 'user', attributes: ['id', 'firstName', 'lastName', 'email'] }]
      });

      logger.info('Student profile updated', { userId: user.userId, studentId: student.id });
      return res.json({ success: true, message: 'Perfil actualizado', data: updatedStudent });
    } catch (err) {
      logger.error('Error in StudentController.updateProfile', err);
      return res.status(500).json({ success: false, message: 'Error actualizando perfil' });
    }
  }

  // GET /api/students - List all students (admin only)
  async listAll(req, res) {
    try {
      const { page = 1, limit = 20 } = req.query;
      const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);

      const { count, rows: students } = await Student.findAndCountAll({
        include: [
          { model: User, as: 'user', attributes: ['id', 'firstName', 'lastName', 'email', 'isActive', 'createdAt'] }
        ],
        offset,
        limit: parseInt(limit, 10),
        order: [['createdAt', 'DESC']]
      });

      return res.json({
        success: true,
        data: students,
        pagination: {
          page: parseInt(page, 10),
          limit: parseInt(limit, 10),
          total: count,
          totalPages: Math.ceil(count / parseInt(limit, 10))
        }
      });
    } catch (err) {
      logger.error('Error in StudentController.listAll', err);
      return res.status(500).json({ success: false, message: 'Error listando estudiantes' });
    }
  }

  // DELETE /api/students/:id - Delete student (admin only)
  async deleteStudent(req, res) {
    try {
      const { id } = req.params;
      const student = await Student.findByPk(id);

      if (!student) {
        return res.status(404).json({ success: false, message: 'Estudiante no encontrado' });
      }

      await student.destroy();
      logger.info('Student deleted', { studentId: id, deletedBy: req.user.userId });
      
      return res.json({ success: true, message: 'Estudiante eliminado exitosamente' });
    } catch (err) {
      logger.error('Error in StudentController.deleteStudent', err);
      return res.status(500).json({ success: false, message: 'Error eliminando estudiante' });
    }
  }

  // GET /api/students/me/sessions - Get my sessions as student
  async getMySessions(req, res) {
    try {
      const user = req.user;
      if (!user || user.role !== 'student') {
        return res.status(403).json({ success: false, message: 'Acceso denegado' });
      }

      const student = await Student.findOne({ where: { userId: user.userId } });
      if (!student) {
        return res.status(404).json({ success: false, message: 'Perfil de estudiante no encontrado' });
      }

      const sessions = await Session.findAll({
        where: { studentId: student.id },
        include: [
          { model: User, as: 'tutor', attributes: ['id', 'firstName', 'lastName', 'avatar'] }
        ],
        order: [['scheduledStartTime', 'DESC']]
      });

      return res.json({ success: true, data: sessions });
    } catch (err) {
      logger.error('Error in StudentController.getMySessions', err);
      return res.status(500).json({ success: false, message: 'Error obteniendo sesiones' });
    }
  }

  // GET /api/students/me/assignments - Get my assignments as student
  async getMyAssignments(req, res) {
    try {
      const user = req.user;
      if (!user || user.role !== 'student') {
        return res.status(403).json({ success: false, message: 'Acceso denegado' });
      }

      const student = await Student.findOne({ where: { userId: user.userId } });
      if (!student) {
        return res.status(404).json({ success: false, message: 'Perfil de estudiante no encontrado' });
      }

      const assignments = await Assignment.findAll({
        where: { studentId: student.id },
        include: [
          { model: User, as: 'tutor', attributes: ['id', 'firstName', 'lastName'] }
        ],
        order: [['dueDate', 'ASC']]
      });

      return res.json({ success: true, data: assignments });
    } catch (err) {
      logger.error('Error in StudentController.getMyAssignments', err);
      return res.status(500).json({ success: false, message: 'Error obteniendo asignaciones' });
    }
  }

  // GET /api/students/search - Search students
  async search(req, res) {
    try {
      const { subject, topic } = req.query;
      
      const where = {};
      
      // If subject is provided, look in interests
      // Note: This assumes 'interests' is an ARRAY column in Postgres
      if (subject) {
        where.interests = { [Op.contains]: [subject] };
      }

      const students = await Student.findAll({
        where,
        include: [
          {
            model: User,
            as: 'user',
            attributes: ['id', 'firstName', 'lastName', 'email', 'avatar']
          }
        ]
      });

      // Map to format expected by frontend
      const results = students.map(s => ({
        id: s.id,
        firstName: s.user?.firstName || 'Estudiante',
        lastName: s.user?.lastName || '',
        profilePicture: s.user?.avatar,
        rating: 5.0 // Mock rating for now
      }));

      return res.json({ success: true, students: results });
    } catch (err) {
      logger.error('Error in StudentController.search', err);
      // Return empty list instead of error to avoid breaking UI
      return res.json({ success: true, students: [] });
    }
  }
}

module.exports = new StudentController();
