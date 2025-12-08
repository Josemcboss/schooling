const { Tutor, User, Rating, Student } = require('../models');
const { Op } = require('sequelize');
const logger = require('../utils/logger');

class TutorController {
  // GET /api/tutors/search - Public endpoint to search tutors
  async search(req, res) {
    try {
      const {
        specialization,
        subject,
        location,
        minPrice,
        maxPrice,
        minRating,
        page = 1,
        limit = 100  // Aumentado a 100 para mostrar todos los tutores
      } = req.query;

      const where = { isActive: true }; // Only show active tutors
      
      // Si se proporciona subject o specialization, buscar en el array specialties
      if (subject && subject !== 'undefined') {
        where.specialties = { [Op.contains]: [subject] };
      } else if (specialization && specialization !== 'undefined') {
        // Buscar tutores que tengan alguna especialidad relacionada con la categoría
        // Por ejemplo, si buscan "Matemáticas", incluir tutores con Álgebra, Geometría, etc.
        where.specialties = { [Op.overlap]: [specialization] };
      }
      
      if (minPrice) where.hourlyRate = { ...(where.hourlyRate || {}), [Op.gte]: parseFloat(minPrice) };
      if (maxPrice) where.hourlyRate = { ...(where.hourlyRate || {}), [Op.lte]: parseFloat(maxPrice) };

      const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);

      // Include average rating via association
      const { count, rows: tutors } = await Tutor.findAndCountAll({
        where,
        include: [
          { model: User, as: 'user', attributes: ['id', 'firstName', 'lastName', 'email', 'avatar'] },
          { model: Rating, as: 'ratingsReceived' }
        ],
        offset,
        limit: parseInt(limit, 10),
        order: [['createdAt', 'DESC']]
      });

      // Compute average rating and filter by minRating if provided
      const results = tutors.map(t => {
        const data = t.toJSON();
        const ratings = data.ratingsReceived || [];
        const avgRating = ratings.length ? (ratings.reduce((s, r) => s + (r.rating || 0), 0) / ratings.length) : 0;
        return { ...data, avgRating, ratingsCount: ratings.length };
      }).filter(t => (minRating ? t.avgRating >= parseFloat(minRating) : true));

      return res.json({ 
        success: true, 
        data: results,
        tutors: results, // Agregar también como 'tutors' para compatibilidad con frontend
        pagination: {
          page: parseInt(page, 10),
          limit: parseInt(limit, 10),
          total: count,
          totalPages: Math.ceil(count / parseInt(limit, 10))
        }
      });
    } catch (err) {
      logger.error('Error in TutorController.search', err);
      return res.status(500).json({ success: false, message: 'Error buscando tutores' });
    }
  }

  // GET /api/tutors/:id - Public endpoint to get tutor details
  async getById(req, res) {
    try {
      const { id } = req.params;
      const tutor = await Tutor.findByPk(id, {
        include: [
          { model: User, as: 'user', attributes: ['id', 'firstName', 'lastName', 'email', 'isEmailVerified', 'avatar', 'createdAt'] },
          { 
            model: Rating, 
            as: 'ratingsReceived', 
            include: [
              { 
                model: Student, 
                as: 'student',
                include: [
                  { model: User, as: 'user', attributes: ['firstName', 'lastName'] }
                ]
              }
            ]
          }
        ]
      });

      if (!tutor) return res.status(404).json({ success: false, message: 'Tutor no encontrado' });

      const data = tutor.toJSON();
      const ratings = data.ratingsReceived || [];
      const avgRating = ratings.length ? (ratings.reduce((s, r) => s + (r.rating || 0), 0) / ratings.length) : 0;

      return res.json({ 
        success: true, 
        data: { 
          ...data, 
          avgRating,
          ratingsCount: ratings.length
        } 
      });
    } catch (err) {
      logger.error('Error in TutorController.getById', err);
      return res.status(500).json({ success: false, message: 'Error obteniendo tutor' });
    }
  }

  // GET /api/tutors/me - Get current tutor profile
  async getMe(req, res) {
    try {
      const { userId } = req.user;
      const tutor = await Tutor.findOne({ 
        where: { userId },
        include: [
          { model: User, as: 'user', attributes: ['id', 'firstName', 'lastName', 'email', 'avatar', 'phoneNumber'] }
        ]
      });

      if (!tutor) {
        return res.status(404).json({ success: false, message: 'Perfil de tutor no encontrado' });
      }

      return res.json({ success: true, data: tutor });
    } catch (err) {
      logger.error('Error in TutorController.getMe', err);
      return res.status(500).json({ success: false, message: 'Error obteniendo perfil' });
    }
  }

  // POST /api/tutors/profile - Create tutor profile (requires auth + tutor role)
  async createProfile(req, res) {
    try {
      const user = req.user;
      if (!user || user.role !== 'tutor') {
        return res.status(403).json({ success: false, message: 'Acceso denegado. Se requiere rol de tutor' });
      }

      // Check if tutor profile already exists
      const existingTutor = await Tutor.findOne({ where: { userId: user.userId } });
      if (existingTutor) {
        return res.status(400).json({ success: false, message: 'Ya tienes un perfil de tutor creado' });
      }

      const { bio, hourlyRate, subjects, location, education, experience, languages, specialties } = req.body;

      const tutor = await Tutor.create({
        userId: user.userId,
        bio,
        hourlyRate,
        subjects,
        location,
        education,
        experience,
        languages,
        specialties,
        isAvailable: true
      });

      const fullTutor = await Tutor.findByPk(tutor.id, {
        include: [{ model: User, as: 'user', attributes: ['id', 'firstName', 'lastName', 'email'] }]
      });

      logger.info('Tutor profile created', { userId: user.userId, tutorId: tutor.id });
      return res.status(201).json({ success: true, message: 'Perfil de tutor creado exitosamente', data: fullTutor });
    } catch (err) {
      logger.error('Error in TutorController.createProfile', err);
      return res.status(500).json({ success: false, message: 'Error creando perfil de tutor' });
    }
  }

  // PUT /api/tutors/profile - Update tutor profile (requires auth + tutor role)
  async updateProfile(req, res) {
    try {
      const user = req.user;
      if (!user || user.role !== 'tutor') {
        return res.status(403).json({ success: false, message: 'Acceso denegado' });
      }

      const { bio, hourlyRate, subjects, location, education, experience, languages, specialties, isAvailable } = req.body;
      const tutor = await Tutor.findOne({ where: { userId: user.userId } });
      
      if (!tutor) {
        return res.status(404).json({ success: false, message: 'Perfil de tutor no encontrado. Crea uno primero.' });
      }

      await tutor.update({ 
        bio, 
        hourlyRate, 
        subjects, 
        location, 
        education, 
        experience,
        languages,
        specialties,
        isAvailable
      });

      const updatedTutor = await Tutor.findByPk(tutor.id, {
        include: [{ model: User, as: 'user', attributes: ['id', 'firstName', 'lastName', 'email'] }]
      });

      logger.info('Tutor profile updated', { userId: user.userId, tutorId: tutor.id });
      return res.json({ success: true, message: 'Perfil actualizado', data: updatedTutor });
    } catch (err) {
      logger.error('Error in TutorController.updateProfile', err);
      return res.status(500).json({ success: false, message: 'Error actualizando perfil' });
    }
  }

  // POST /api/tutors/certificate - Upload certificate (requires auth + tutor role)
  async uploadCertificate(req, res) {
    try {
      const user = req.user;
      if (!user || user.role !== 'tutor') {
        return res.status(403).json({ success: false, message: 'Acceso denegado' });
      }

      if (!req.file) {
        return res.status(400).json({ success: false, message: 'Archivo requerido' });
      }

      const tutor = await Tutor.findOne({ where: { userId: user.userId } });
      if (!tutor) {
        return res.status(404).json({ success: false, message: 'Perfil de tutor no encontrado' });
      }

      // Save file path to DB (normalize path for cross-platform)
      const certificatePath = req.file.path.replace(/\\/g, '/');
      
      // Append to certificates array if exists, otherwise create new array
      const currentCertificates = tutor.certificates || [];
      currentCertificates.push({
        filename: req.file.filename,
        originalName: req.file.originalname,
        path: certificatePath,
        uploadedAt: new Date()
      });

      await tutor.update({ certificates: currentCertificates });

      logger.info('Certificate uploaded', { userId: user.userId, tutorId: tutor.id });
      return res.json({ 
        success: true, 
        message: 'Certificado subido exitosamente', 
        data: { 
          certificatePath,
          filename: req.file.filename 
        } 
      });
    } catch (err) {
      logger.error('Error in TutorController.uploadCertificate', err);
      return res.status(500).json({ success: false, message: 'Error subiendo certificado' });
    }
  }

  // GET /api/tutors - List all tutors (admin only)
  async listAll(req, res) {
    try {
      const { page = 1, limit = 20 } = req.query;
      const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);

      const { count, rows: tutors } = await Tutor.findAndCountAll({
        include: [
          { model: User, as: 'user', attributes: ['id', 'firstName', 'lastName', 'email', 'isActive', 'createdAt'] }
        ],
        offset,
        limit: parseInt(limit, 10),
        order: [['createdAt', 'DESC']]
      });

      return res.json({
        success: true,
        data: tutors,
        pagination: {
          page: parseInt(page, 10),
          limit: parseInt(limit, 10),
          total: count,
          totalPages: Math.ceil(count / parseInt(limit, 10))
        }
      });
    } catch (err) {
      logger.error('Error in TutorController.listAll', err);
      return res.status(500).json({ success: false, message: 'Error listando tutores' });
    }
  }

  // DELETE /api/tutors/:id - Delete tutor (admin only)
  async deleteTutor(req, res) {
    try {
      const { id } = req.params;
      const tutor = await Tutor.findByPk(id);

      if (!tutor) {
        return res.status(404).json({ success: false, message: 'Tutor no encontrado' });
      }

      await tutor.destroy();
      logger.info('Tutor deleted', { tutorId: id, deletedBy: req.user.userId });
      
      return res.json({ success: true, message: 'Tutor eliminado exitosamente' });
    } catch (err) {
      logger.error('Error in TutorController.deleteTutor', err);
      return res.status(500).json({ success: false, message: 'Error eliminando tutor' });
    }
  }

  // POST /api/tutors/init-profile - Initialize tutor profile if missing
  async initProfile(req, res) {
    try {
      const { userId } = req.user;

      if (!userId) {
        return res.status(401).json({ success: false, message: 'Usuario no autenticado' });
      }

      // Verificar si el usuario es tutor
      const user = await User.findByPk(userId);
      if (!user || user.role !== 'tutor') {
        return res.status(403).json({ success: false, message: 'Solo tutores pueden acceder a este endpoint' });
      }

      // Verificar si ya existe el perfil
      let tutor = await Tutor.findOne({ where: { userId } });
      
      if (tutor) {
        logger.info(`Tutor profile already exists for userId ${userId}`);
        return res.status(200).json({ 
          success: true, 
          message: 'Perfil de tutor ya existe',
          data: tutor 
        });
      }

      // Crear perfil de tutor si no existe
      tutor = await Tutor.create({
        userId,
        bio: null,
        specialties: [],
        education: [],
        certifications: [],
        experience: null,
        yearsOfExperience: 0,
        hourlyRate: 0,
        averageRating: 0,
        totalReviews: 0,
        isVerified: false,
        isActive: true
      });

      logger.info(`Tutor profile initialized for userId ${userId}, tutorId ${tutor.id}`);

      return res.status(201).json({ 
        success: true, 
        message: 'Perfil de tutor creado exitosamente',
        data: tutor 
      });
    } catch (err) {
      logger.error('Error in TutorController.initProfile', err);
      return res.status(500).json({ success: false, message: 'Error inicializando perfil de tutor' });
    }
  }

  // GET /api/tutors/me/students - Get students associated with current tutor
  async getMyStudents(req, res) {
    try {
      const { userId } = req.user;
      
      // Obtener el perfil del tutor
      const tutor = await Tutor.findOne({ where: { userId } });
      if (!tutor) {
        return res.status(404).json({ success: false, message: 'Perfil de tutor no encontrado' });
      }

      // Obtener estudiantes únicos de sesiones donde el tutor participó
      const { Session } = require('../models');
      const sessions = await Session.findAll({
        where: { tutorId: tutor.id },
        include: [{
          model: Student,
          as: 'student',
          include: [{
            model: User,
            as: 'user',
            attributes: ['id', 'firstName', 'lastName', 'email', 'avatar']
          }]
        }],
        attributes: ['studentId'],
        group: ['studentId', 'student.id', 'student->user.id']
      });

      // Extraer estudiantes únicos
      const studentsMap = new Map();
      sessions.forEach(session => {
        if (session.student && !studentsMap.has(session.student.id)) {
          studentsMap.set(session.student.id, session.student);
        }
      });

      const students = Array.from(studentsMap.values());

      logger.info(`Retrieved ${students.length} students for tutor ${tutor.id}`);
      return res.json({ success: true, data: students });
    } catch (err) {
      logger.error('Error in TutorController.getMyStudents', err);
      return res.status(500).json({ success: false, message: 'Error obteniendo estudiantes' });
    }
  }
}

module.exports = new TutorController();
