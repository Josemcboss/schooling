/**
 * Report Controller
 * Gestiona reportes/denuncias de usuarios
 */

const { Report, Session, User } = require('../models');
const logger = require('../utils/logger');
const { Op } = require('sequelize');

// Razones válidas para reportes
const VALID_REPORT_REASONS = [
  'inappropriate_behavior',
  'offensive_language',
  'no_show',
  'unqualified_tutor',
  'payment_issue',
  'scam_attempt',
  'harassment',
  'other'
];

class ReportController {
  /**
   * POST /api/reports - Crear un reporte
   * Body: { sessionId, reportedUserId, reason, description }
   */
  async createReport(req, res) {
    try {
      const { sessionId, reportedUserId, reason, description } = req.body;
      const userId = req.user.userId;

      // Validar que no sea auto-reporte
      if (userId === reportedUserId) {
        return res.status(400).json({ success: false, message: 'No puedes reportarte a ti mismo' });
      }

      // Validar razón
      if (!reason || !VALID_REPORT_REASONS.includes(reason)) {
        return res.status(400).json({
          success: false,
          message: 'Razón inválida. Razones válidas: ' + VALID_REPORT_REASONS.join(', ')
        });
      }

      // Validar descripción
      if (!description || description.trim().length < 20) {
        return res.status(400).json({
          success: false,
          message: 'Descripción debe tener al menos 20 caracteres'
        });
      }

      if (description.length > 1000) {
        return res.status(400).json({
          success: false,
          message: 'Descripción máximo 1000 caracteres'
        });
      }

      // Validar que la sesión exista si se proporciona
      if (sessionId) {
        const session = await Session.findByPk(sessionId);
        if (!session) {
          return res.status(404).json({ success: false, message: 'Sesión no encontrada' });
        }

        // Validar que el usuario reportado esté en la sesión
        if (session.studentId !== reportedUserId && session.tutorId !== reportedUserId) {
          return res.status(400).json({
            success: false,
            message: 'El usuario reportado no está en esta sesión'
          });
        }
      }

      // Validar que el usuario reportado exista
      const reportedUser = await User.findByPk(reportedUserId);
      if (!reportedUser) {
        return res.status(404).json({ success: false, message: 'Usuario a reportar no encontrado' });
      }

      // Crear reporte
      const report = await Report.create({
        sessionId: sessionId || null,
        userId,
        reportedUserId,
        reason,
        description,
        status: 'pending'
      });

      logger.info(`Report created: ${report.id} by ${userId} against ${reportedUserId} for reason: ${reason}`);

      return res.status(201).json({
        success: true,
        message: 'Reporte creado exitosamente',
        data: report
      });
    } catch (error) {
      logger.error('Error creating report', { error: error.message, userId: req.user?.userId });
      return res.status(500).json({ success: false, message: 'Error al crear reporte', error: error.message });
    }
  }

  /**
   * GET /api/reports - Obtener reportes (solo admin)
   */
  async getReports(req, res) {
    try {
      // Validar que sea admin
      if (req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Solo administradores pueden ver reportes' });
      }

      const { status = 'pending', limit = 20, offset = 0, sortBy = 'createdAt', order = 'DESC' } = req.query;

      const whereClause = {};
      if (status) whereClause.status = status;

      const reports = await Report.findAll({
        where: whereClause,
        include: [
          {
            model: User,
            as: 'reporter',
            attributes: ['id', 'firstName', 'lastName', 'email', 'profilePicture']
          },
          {
            model: User,
            as: 'reportedUser',
            attributes: ['id', 'firstName', 'lastName', 'email', 'profilePicture', 'role']
          },
          {
            model: Session,
            as: 'session',
            attributes: ['id', 'subject', 'createdAt'],
            include: [
              { model: User, as: 'student', attributes: ['id', 'firstName', 'lastName'] },
              { model: User, as: 'tutor', attributes: ['id', 'firstName', 'lastName'] }
            ]
          }
        ],
        order: [[sortBy, order]],
        limit: parseInt(limit),
        offset: parseInt(offset)
      });

      const total = await Report.count({ where: whereClause });

      return res.status(200).json({
        success: true,
        data: reports,
        pagination: { total, limit: parseInt(limit), offset: parseInt(offset) },
        statuses: ['pending', 'investigating', 'resolved', 'dismissed']
      });
    } catch (error) {
      logger.error('Error fetching reports', { error: error.message, userId: req.user?.userId });
      return res.status(500).json({ success: false, message: 'Error al obtener reportes' });
    }
  }

  /**
   * GET /api/reports/user/:userId - Obtener reportes de un usuario (propios o como admin)
   */
  async getUserReports(req, res) {
    try {
      const { userId } = req.params;
      const currentUserId = req.user.userId;
      const isAdmin = req.user.role === 'admin';

      // Validar que solo vea sus propios reportes o sea admin
      if (userId !== currentUserId && !isAdmin) {
        return res.status(403).json({ success: false, message: 'No tienes permiso para ver estos reportes' });
      }

      const { limit = 10, offset = 0 } = req.query;

      const reports = await Report.findAll({
        where: { userId },
        include: [
          {
            model: User,
            as: 'reportedUser',
            attributes: ['id', 'firstName', 'lastName', 'email']
          }
        ],
        order: [['createdAt', 'DESC']],
        limit: parseInt(limit),
        offset: parseInt(offset)
      });

      const total = await Report.count({ where: { userId } });

      return res.status(200).json({
        success: true,
        data: reports,
        pagination: { total, limit: parseInt(limit), offset: parseInt(offset) }
      });
    } catch (error) {
      logger.error('Error fetching user reports', { error: error.message });
      return res.status(500).json({ success: false, message: 'Error al obtener reportes del usuario' });
    }
  }

  /**
   * PUT /api/reports/:reportId - Actualizar estado de un reporte (solo admin)
   */
  async updateReportStatus(req, res) {
    try {
      // Validar que sea admin
      if (req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Solo administradores pueden actualizar reportes' });
      }

      const { reportId } = req.params;
      const { status, notes } = req.body;

      const validStatuses = ['pending', 'investigating', 'resolved', 'dismissed'];
      if (!status || !validStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Estado inválido. Estados válidos: ' + validStatuses.join(', ')
        });
      }

      const report = await Report.findByPk(reportId);
      if (!report) {
        return res.status(404).json({ success: false, message: 'Reporte no encontrado' });
      }

      report.status = status;
      if (notes) report.adminNotes = notes;
      report.resolvedAt = status === 'resolved' ? new Date() : null;

      await report.save();

      logger.info(`Report ${reportId} status updated to ${status} by admin ${req.user.userId}`);

      // Si fue resuelto, podríamos hacer acciones adicionales aquí
      // Por ejemplo: suspender usuario, reembolsar pago, etc.
      if (status === 'resolved') {
        await handleResolvedReport(report);
      }

      return res.status(200).json({
        success: true,
        message: 'Reporte actualizado exitosamente',
        data: report
      });
    } catch (error) {
      logger.error('Error updating report status', { error: error.message });
      return res.status(500).json({ success: false, message: 'Error al actualizar reporte' });
    }
  }

  /**
   * GET /api/reports/stats - Obtener estadísticas de reportes (solo admin)
   */
  async getReportStats(req, res) {
    try {
      // Validar que sea admin
      if (req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Solo administradores pueden ver estadísticas' });
      }

      // Total por estado
      const statsByStatus = await Report.findAll({
        attributes: [
          'status',
          [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'count']
        ],
        group: ['status'],
        raw: true
      });

      // Total por razón
      const statsByReason = await Report.findAll({
        attributes: [
          'reason',
          [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'count']
        ],
        group: ['reason'],
        raw: true
      });

      // Usuarios más reportados
      const mostReportedUsers = await Report.findAll({
        attributes: [
          'reportedUserId',
          [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'reportCount']
        ],
        include: [
          {
            model: User,
            as: 'reportedUser',
            attributes: ['id', 'firstName', 'lastName', 'email']
          }
        ],
        group: ['reportedUserId'],
        order: [[require('sequelize').fn('COUNT', require('sequelize').col('id')), 'DESC']],
        limit: 10,
        raw: true,
        subQuery: false
      });

      return res.status(200).json({
        success: true,
        data: {
          byStatus: statsByStatus,
          byReason: statsByReason,
          mostReportedUsers: mostReportedUsers
        }
      });
    } catch (error) {
      logger.error('Error fetching report stats', { error: error.message });
      return res.status(500).json({ success: false, message: 'Error al obtener estadísticas de reportes' });
    }
  }
}

/**
 * Función auxiliar para manejar reportes resueltos
 */
async function handleResolvedReport(report) {
  try {
    // Aquí puedes agregar lógica adicional como:
    // - Suspender la cuenta del usuario
    // - Enviar notificaciones
    // - Registrar en auditoría
    logger.info(`Resolved report ${report.id} - handling additional actions`);
  } catch (error) {
    logger.error('Error handling resolved report', { error: error.message, reportId: report.id });
  }
}

module.exports = new ReportController();
