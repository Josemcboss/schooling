/**
 * Rating Controller
 * Gestiona calificaciones entre usuarios después de sesiones
 */

const { Rating, Session, User } = require('../models');
const logger = require('../utils/logger');
const { Op, fn, col } = require('sequelize');

class RatingController {
  /**
   * POST /api/ratings - Crear una calificación
   * Body: { sessionId, toUserId, score (1-5), comment }
   */
  async createRating(req, res) {
    try {
      const { sessionId, toUserId, rating, comment } = req.body;
      const fromUserId = req.user.userId;

      // Validar rating
      if (!rating || rating < 1 || rating > 5) {
        return res.status(400).json({ success: false, message: 'Rating debe ser entre 1 y 5' });
      }

      // Validar que no se califique a sí mismo
      if (fromUserId === toUserId) {
        return res.status(400).json({ success: false, message: 'No puedes calificarte a ti mismo' });
      }

      // Validar que la sesión exista y esté completada
      const session = await Session.findByPk(sessionId);
      if (!session) {
        return res.status(404).json({ success: false, message: 'Sesión no encontrada' });
      }

      if (session.status !== 'completed') {
        return res.status(400).json({ success: false, message: 'Solo puedes calificar sesiones completadas' });
      }

      // Validar que el usuario sea participante de la sesión
      if (session.studentId !== fromUserId && session.tutorId !== fromUserId) {
        return res.status(403).json({ success: false, message: 'No eres participante de esta sesión' });
      }

      // Validar que toUserId sea el otro participante
      const otherParticipant = session.studentId === fromUserId ? session.tutorId : session.studentId;
      if (toUserId !== otherParticipant) {
        return res.status(400).json({ success: false, message: 'No puedes calificar a este usuario en esta sesión' });
      }

      // Validar que no haya calificación previa
      const existingRating = await Rating.findOne({
        where: { sessionId, fromUserId, toUserId }
      });

      if (existingRating) {
        return res.status(400).json({ success: false, message: 'Ya has calificado esta sesión' });
      }

      // Validar comentario
      if (comment && comment.length > 500) {
        return res.status(400).json({ success: false, message: 'Comentario máximo 500 caracteres' });
      }

      // Crear calificación
      const ratingRecord = await Rating.create({
        sessionId,
        fromUserId,
        toUserId,
        score: rating,
        comment: comment || null
      });

      logger.info(`Rating created: ${ratingRecord.id} by ${fromUserId} for ${toUserId}`);

      // Actualizar promedio del usuario calificado
      await updateUserAverageRating(toUserId);

      return res.status(201).json({
        success: true,
        message: 'Calificación creada exitosamente',
        data: rating
      });
    } catch (error) {
      logger.error('Error creating rating', { error: error.message, userId: req.user?.userId });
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
        where: { toUserId: userId },
        include: [
          {
            model: User,
            as: 'fromUser',
            attributes: ['id', 'firstName', 'lastName', 'profilePicture', 'email']
          },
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

      const total = await Rating.count({ where: { toUserId: userId } });

      return res.status(200).json({
        success: true,
        data: ratings,
        pagination: { total, limit: parseInt(limit), offset: parseInt(offset) }
      });
    } catch (error) {
      logger.error('Error fetching user ratings', { error: error.message, userId: req.params.userId });
      return res.status(500).json({ success: false, message: 'Error al obtener calificaciones' });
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
          { model: User, as: 'fromUser', attributes: ['id', 'firstName', 'lastName'] },
          { model: User, as: 'toUser', attributes: ['id', 'firstName', 'lastName'] }
        ]
      });

      if (!rating) {
        return res.status(404).json({ success: false, message: 'Calificación no encontrada' });
      }

      return res.status(200).json({ success: true, data: rating });
    } catch (error) {
      logger.error('Error fetching session rating', { error: error.message });
      return res.status(500).json({ success: false, message: 'Error al obtener calificación' });
    }
  }

  /**
   * GET /api/ratings/average/:userId - Obtener promedio de calificaciones de un usuario
   */
  async getUserAverageRating(req, res) {
    try {
      const { userId } = req.params;

      // El usuario puede ser calificado como tutor o como estudiante
      // Usamos OR para buscar en ambos campos
      const result = await Rating.findOne({
        attributes: [
          [fn('AVG', col('rating')), 'average'],
          [fn('COUNT', col('id')), 'total']
        ],
        where: {
          [Op.or]: [
            { tutorId: userId },
            { studentId: userId }
          ]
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
          [Op.or]: [
            { tutorId: userId },
            { studentId: userId }
          ]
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
}

/**
 * Función auxiliar para actualizar el promedio de un usuario
 */
async function updateUserAverageRating(userId) {
  try {
    const sequelize = require('../config/database');
    const result = await Rating.findOne({
      attributes: [
        [sequelize.fn('AVG', sequelize.col('score')), 'average'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'total']
      ],
      where: { toUserId: userId },
      raw: true
    });

    const user = await User.findByPk(userId);
    if (user) {
      user.averageRating = result?.average ? parseFloat(result.average).toFixed(2) : 0;
      user.totalRatings = result?.total || 0;
      await user.save();
    }
  } catch (error) {
    logger.error('Error updating user average rating', { error: error.message, userId });
  }
}

module.exports = new RatingController();
