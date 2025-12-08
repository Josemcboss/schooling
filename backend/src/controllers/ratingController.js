/**
 * Rating Controller
 * Gestiona calificaciones entre usuarios después de sesiones
 */

const { Rating, Session, User, Student, Tutor } = require('../models');
const logger = require('../utils/logger');
const { Op, fn, col } = require('sequelize');

class RatingController {
  /**
   * POST /api/ratings - Crear una calificación
   * Body: { sessionId, toUserId, score (1-5), comment }
   */
  async createRating(req, res) {
    try {
      const { sessionId, ratedUserId, score, comment } = req.body;
      const raterUserId = req.user.userId;

      console.log('CREATE RATING - Received data:', { sessionId, ratedUserId, score, comment, raterUserId });

      // Validar rating
      if (!score || score < 1 || score > 5) {
        return res.status(400).json({ success: false, message: 'Score debe ser entre 1 y 5' });
      }

      // Validar que no se califique a sí mismo
      if (raterUserId === ratedUserId) {
        return res.status(400).json({ success: false, message: 'No puedes calificarte a ti mismo' });
      }

      // Validar que la sesión exista y esté completada
      const session = await Session.findByPk(sessionId, {
        include: [
          { model: Student, as: 'student', attributes: ['id', 'userId'] },
          { model: Tutor, as: 'tutor', attributes: ['id', 'userId'] }
        ]
      });
      
      if (!session) {
        return res.status(404).json({ success: false, message: 'Sesión no encontrada' });
      }

      if (session.status !== 'completed') {
        return res.status(400).json({ success: false, message: 'Solo puedes calificar sesiones completadas' });
      }

      // Validar que el usuario sea participante de la sesión
      const isStudent = session.student.userId === raterUserId;
      const isTutor = session.tutor.userId === raterUserId;
      
      if (!isStudent && !isTutor) {
        return res.status(403).json({ success: false, message: 'No eres participante de esta sesión' });
      }

      // Validar que ratedUserId sea el otro participante
      const otherParticipantUserId = isStudent ? session.tutor.userId : session.student.userId;
      if (ratedUserId !== otherParticipantUserId) {
        return res.status(400).json({ success: false, message: 'No puedes calificar a este usuario en esta sesión' });
      }

      // Validar que no haya calificación previa para esta sesión
      // El constraint de BD permite solo una calificación por sesión
      const existingRating = await Rating.findOne({
        where: { sessionId }
      });

      if (existingRating) {
        return res.status(400).json({ 
          success: false, 
          message: 'Ya existe una calificación para esta sesión' 
        });
      }

      // Crear calificación
      const ratingData = {
        sessionId,
        raterUserId,
        ratedUserId,
        studentId: session.studentId,
        tutorId: session.tutorId,
        rating: score,
        comment: comment || null
      };
      
      console.log('CREATE RATING - Data to create:', ratingData);
      
      const ratingRecord = await Rating.create(ratingData);

      logger.info(`Rating created: ${ratingRecord.id} by ${raterUserId} for ${ratedUserId}`);

      // Actualizar promedio del usuario calificado
      await this.updateUserAverageRating(ratedUserId);

      // Emitir evento Socket.io para actualizar calificaciones en tiempo real
      const io = req.app.get('io');
      if (io) {
        io.emit('rating:created', {
          ratedUserId,
          raterUserId,
          sessionId,
          rating: ratingRecord.toJSON()
        });
      }

      return res.status(201).json({
        success: true,
        message: 'Calificación creada exitosamente',
        data: ratingRecord
      });
    } catch (error) {
      console.error('CREATE RATING ERROR:', error);
      logger.error('Error creating rating', { error: error.message, stack: error.stack, userId: req.user?.userId });
      return res.status(500).json({ success: false, message: 'Error al crear calificación', error: error.message });
    }
  }

  /**
   * GET /api/ratings/user/:userId - Obtener todas las calificaciones recibidas por un usuario
   */
  async getUserRatings(req, res) {
    try {
      const { userId } = req.params;
      const { limit = 10, offset = 0, sortBy = 'createdAt', order = 'DESC' } = req.query;

      const ratings = await Rating.findAll({
        where: { ratedUserId: userId },
        include: [
          {
            model: Session,
            as: 'session',
            attributes: ['id', 'subject', 'createdAt']
          }
        ],
        order: [[sortBy, order]],
        limit: parseInt(limit),
        offset: parseInt(offset)
      });

      // Cargar manualmente los datos del rater (quien calificó)
      const ratingsWithUsers = await Promise.all(ratings.map(async (rating) => {
        const raterUser = await User.findByPk(rating.raterUserId, {
          attributes: ['id', 'firstName', 'lastName', 'avatar', 'email'],
          raw: true
        });
        
        return {
          ...rating.toJSON(),
          raterUser
        };
      }));

      const total = await Rating.count({ where: { ratedUserId: userId } });

      return res.status(200).json({
        success: true,
        data: ratingsWithUsers,
        pagination: { total, limit: parseInt(limit), offset: parseInt(offset) }
      });
    } catch (error) {
      console.error('GET USER RATINGS ERROR:', error);
      logger.error('Error fetching user ratings', { error: error.message, stack: error.stack, userId: req.params.userId });
      return res.status(500).json({ success: false, message: 'Error al obtener calificaciones', error: error.message });
    }
  }

  /**
   * GET /api/ratings/session/:sessionId - Obtener calificación de una sesión
   */
  async getSessionRating(req, res) {
    try {
      const { sessionId } = req.params;

      const rating = await Rating.findOne({
        where: { sessionId },
        include: [
          { 
            model: Session, 
            as: 'session',
            attributes: ['id', 'subject', 'status']
          }
        ]
      });

      if (!rating) {
        return res.status(200).json({ success: true, data: null });
      }

      return res.status(200).json({ success: true, data: rating });
    } catch (error) {
      logger.error('Error fetching session rating', { error: error.message, stack: error.stack });
      return res.status(500).json({ success: false, message: 'Error al obtener calificación' });
    }
  }

  /**
   * GET /api/ratings/average/:userId - Obtener promedio de calificaciones de un usuario
   */
  async getUserAverageRating(req, res) {
    try {
      const { userId } = req.params;

      // Buscar ratings donde el usuario es el calificado
      const result = await Rating.findOne({
        attributes: [
          [fn('AVG', col('rating')), 'average'],
          [fn('COUNT', col('id')), 'total']
        ],
        where: {
          ratedUserId: userId
        },
        raw: true
      });

      // Obtener desglose por estrellas
      const breakdown = await Rating.findAll({
        attributes: [
          'rating',
          [fn('COUNT', col('id')), 'count']
        ],
        where: {
          ratedUserId: userId
        },
        group: ['rating'],
        raw: true,
        order: [['rating', 'DESC']]
      });

      return res.status(200).json({
        success: true,
        data: {
          average: result?.average ? parseFloat(result.average).toFixed(2) : '0.00',
          total: parseInt(result?.total) || 0,
          breakdown: breakdown.reduce((acc, item) => {
            acc[item.rating] = parseInt(item.count);
            return acc;
          }, {})
        }
      });
    } catch (error) {
      logger.error('Error fetching average rating', { error: error.message, stack: error.stack });
      return res.status(500).json({ success: false, message: 'Error al obtener promedio de calificación', error: error.message });
    }
  }

  /**
   * PUT /api/ratings/:ratingId - Actualizar una calificación
   */
  async updateRating(req, res) {
    try {
      const { ratingId } = req.params;
      const { score, comment } = req.body;
      const userId = req.user.userId;

      const rating = await Rating.findByPk(ratingId);
      if (!rating) {
        return res.status(404).json({ success: false, message: 'Calificación no encontrada' });
      }

      // Validar que solo el autor pueda actualizar
      if (rating.fromUserId !== userId) {
        return res.status(403).json({ success: false, message: 'No tienes permiso para actualizar esta calificación' });
      }

      // Validar score si se proporciona
      if (score && (score < 1 || score > 5)) {
        return res.status(400).json({ success: false, message: 'Score debe ser entre 1 y 5' });
      }

      // Actualizar
      if (score) rating.score = score;
      if (comment !== undefined) {
        if (comment && comment.length > 500) {
          return res.status(400).json({ success: false, message: 'Comentario máximo 500 caracteres' });
        }
        rating.comment = comment;
      }

      await rating.save();

      // Actualizar promedio
      await updateUserAverageRating(rating.toUserId);

      logger.info(`Rating updated: ${ratingId}`);

      return res.status(200).json({
        success: true,
        message: 'Calificación actualizada exitosamente',
        data: rating
      });
    } catch (error) {
      logger.error('Error updating rating', { error: error.message });
      return res.status(500).json({ success: false, message: 'Error al actualizar calificación' });
    }
  }

  /**
   * DELETE /api/ratings/:ratingId - Eliminar una calificación
   */
  async deleteRating(req, res) {
    try {
      const { ratingId } = req.params;
      const userId = req.user.userId;

      const rating = await Rating.findByPk(ratingId);
      if (!rating) {
        return res.status(404).json({ success: false, message: 'Calificación no encontrada' });
      }

      // Validar que solo el autor pueda eliminar
      if (rating.fromUserId !== userId) {
        return res.status(403).json({ success: false, message: 'No tienes permiso para eliminar esta calificación' });
      }

      const toUserId = rating.toUserId;
      await rating.destroy();

      // Actualizar promedio
      await updateUserAverageRating(toUserId);

      logger.info(`Rating deleted: ${ratingId}`);

      return res.status(200).json({
        success: true,
        message: 'Calificación eliminada exitosamente'
      });
    } catch (error) {
      logger.error('Error deleting rating', { error: error.message });
      return res.status(500).json({ success: false, message: 'Error al eliminar calificación' });
    }
  }
  /**
   * Actualizar promedio de calificaciones de un usuario
   */
  async updateUserAverageRating(userId) {
    try {
      const sequelize = require('../config/database');
      const result = await Rating.findOne({
        attributes: [
          [sequelize.fn('AVG', sequelize.col('rating')), 'average'],
          [sequelize.fn('COUNT', sequelize.col('id')), 'total']
        ],
        where: { ratedUserId: userId },
        raw: true
      });

      const user = await User.findByPk(userId);
      if (user) {
        user.averageRating = result?.average ? parseFloat(result.average).toFixed(2) : 0;
        user.totalRatings = result?.total || 0;
        await user.save();
        logger.info(`Updated rating for user ${userId}: ${user.averageRating} (${user.totalRatings} ratings)`);
      }
    } catch (error) {
      logger.error('Error updating user average rating', { error: error.message, userId });
    }
  }
}

module.exports = new RatingController();