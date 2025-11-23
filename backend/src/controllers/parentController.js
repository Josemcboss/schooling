const { Parent, Student, User, Session, Assignment, Rating } = require('../models');
const logger = require('../utils/logger');

class ParentController {
  /**
   * Get children linked to the parent
   * GET /api/parents/children
   */
  async getChildren(req, res) {
    try {
      const userId = req.user.id;
      const parent = await Parent.findOne({ where: { userId } });

      if (!parent) {
        return res.status(404).json({ success: false, message: 'Perfil de padre no encontrado' });
      }

      const children = await Student.findAll({
        where: { parentId: parent.id },
        include: [
          {
            model: User,
            as: 'user',
            attributes: ['id', 'firstName', 'lastName', 'email', 'avatar']
          }
        ]
      });

      return res.json({ success: true, data: children });
    } catch (error) {
      logger.error('Error getting children:', error);
      return res.status(500).json({ success: false, message: 'Error obteniendo hijos' });
    }
  }

  /**
   * Get reports for a specific child
   * GET /api/parents/reports/:studentId
   */
  async getChildReports(req, res) {
    try {
      const userId = req.user.id;
      const { studentId } = req.params;

      const parent = await Parent.findOne({ where: { userId } });
      if (!parent) {
        return res.status(404).json({ success: false, message: 'Perfil de padre no encontrado' });
      }

      // Verify the student belongs to this parent
      const student = await Student.findOne({
        where: { id: studentId, parentId: parent.id },
        include: [{ model: User, as: 'user', attributes: ['firstName', 'lastName'] }]
      });

      if (!student) {
        return res.status(403).json({ success: false, message: 'No tienes permiso para ver reportes de este estudiante' });
      }

      // Get completed sessions with ratings
      const sessions = await Session.findAll({
        where: {
          studentId: student.id,
          status: 'completed'
        },
        include: [
          {
            model: Rating,
            as: 'ratings', // Assuming association exists or will be created
            required: false
          }
        ],
        order: [['actualEndTime', 'DESC']],
        limit: 10
      });

      // Get assignments
      const assignments = await Assignment.findAll({
        where: { studentId: student.id },
        order: [['createdAt', 'DESC']],
        limit: 10
      });

      return res.json({
        success: true,
        data: {
          student: {
            id: student.id,
            name: `${student.user.firstName} ${student.user.lastName}`
          },
          sessions,
          assignments
        }
      });

    } catch (error) {
      logger.error('Error getting child reports:', error);
      return res.status(500).json({ success: false, message: 'Error obteniendo reportes' });
    }
  }
}

module.exports = new ParentController();
