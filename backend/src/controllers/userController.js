const { User } = require('../models');
const { successResponse, errorResponse } = require('../utils/responseHandler');
const { Op } = require('sequelize');

class UserController {
  // Obtener todos los usuarios (Admin)
  async getAllUsers(req, res) {
    try {
      const { page = 1, limit = 10, role, search, isActive } = req.query;
      const offset = (page - 1) * limit;

      const where = {};
      
      if (role) {
        where.role = role;
      }

      if (isActive !== undefined) {
        where.isActive = isActive === 'true';
      }

      if (search) {
        where[Op.or] = [
          { firstName: { [Op.iLike]: `%${search}%` } },
          { lastName: { [Op.iLike]: `%${search}%` } },
          { email: { [Op.iLike]: `%${search}%` } }
        ];
      }

      const { count, rows } = await User.findAndCountAll({
        where,
        limit: parseInt(limit),
        offset: parseInt(offset),
        order: [['createdAt', 'DESC']],
        attributes: { exclude: ['password'] }
      });

      return successResponse(res, 'Usuarios obtenidos', {
        users: rows,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(count / limit)
        }
      });
    } catch (error) {
      console.error('Error in getAllUsers:', error);
      return errorResponse(res, 'Error al obtener usuarios', 500);
    }
  }

  // Obtener usuario por ID
  async getUserById(req, res) {
    try {
      const { id } = req.params;

      const user = await User.findByPk(id, {
        attributes: { exclude: ['password'] }
      });

      if (!user) {
        return errorResponse(res, 'Usuario no encontrado', 404);
      }

      return successResponse(res, 'Usuario obtenido', user);
    } catch (error) {
      console.error('Error in getUserById:', error);
      return errorResponse(res, 'Error al obtener usuario', 500);
    }
  }

  // Actualizar usuario (Admin)
  async updateUser(req, res) {
    try {
      const { id } = req.params;
      const { firstName, lastName, role, isActive, phoneNumber } = req.body;

      const user = await User.findByPk(id);

      if (!user) {
        return errorResponse(res, 'Usuario no encontrado', 404);
      }

      await user.update({
        firstName: firstName !== undefined ? firstName : user.firstName,
        lastName: lastName !== undefined ? lastName : user.lastName,
        role: role !== undefined ? role : user.role,
        isActive: isActive !== undefined ? isActive : user.isActive,
        phoneNumber: phoneNumber !== undefined ? phoneNumber : user.phoneNumber
      });

      return successResponse(res, 'Usuario actualizado', user.toJSON());
    } catch (error) {
      console.error('Error in updateUser:', error);
      return errorResponse(res, 'Error al actualizar usuario', 500);
    }
  }

  // Actualizar mi propio perfil
  async updateMe(req, res) {
    try {
      const userId = req.user.userId;
      const { firstName, lastName, phoneNumber, avatar } = req.body;

      const user = await User.findByPk(userId);

      if (!user) {
        return errorResponse(res, 'Usuario no encontrado', 404);
      }

      await user.update({
        firstName: firstName !== undefined ? firstName : user.firstName,
        lastName: lastName !== undefined ? lastName : user.lastName,
        phoneNumber: phoneNumber !== undefined ? phoneNumber : user.phoneNumber,
        avatar: avatar !== undefined ? avatar : user.avatar
      });

      return successResponse(res, 'Perfil actualizado', user.toJSON());
    } catch (error) {
      console.error('Error in updateMe:', error);
      return errorResponse(res, 'Error al actualizar perfil', 500);
    }
  }

  // Eliminar usuario (Admin)
  async deleteUser(req, res) {
    try {
      const { id } = req.params;

      const user = await User.findByPk(id);

      if (!user) {
        return errorResponse(res, 'Usuario no encontrado', 404);
      }

      // Soft delete: desactivar en lugar de eliminar
      await user.update({ isActive: false });

      return successResponse(res, 'Usuario eliminado exitosamente');
    } catch (error) {
      console.error('Error in deleteUser:', error);
      return errorResponse(res, 'Error al eliminar usuario', 500);
    }
  }

  // Obtener tutores disponibles
  async getTutors(req, res) {
    try {
      const { page = 1, limit = 10, search } = req.query;
      const offset = (page - 1) * limit;

      const where = {
        role: 'tutor',
        isActive: true
      };

      if (search) {
        where[Op.or] = [
          { firstName: { [Op.iLike]: `%${search}%` } },
          { lastName: { [Op.iLike]: `%${search}%` } }
        ];
      }

      const { count, rows } = await User.findAndCountAll({
        where,
        limit: parseInt(limit),
        offset: parseInt(offset),
        order: [['createdAt', 'DESC']],
        attributes: { exclude: ['password'] }
      });

      return successResponse(res, 'Tutores obtenidos', {
        tutors: rows,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(count / limit)
        }
      });
    } catch (error) {
      console.error('Error in getTutors:', error);
      return errorResponse(res, 'Error al obtener tutores', 500);
    }
  }

  // Obtener estadísticas (Admin)
  async getStats(req, res) {
    try {
      const totalUsers = await User.count();
      const totalStudents = await User.count({ where: { role: 'student' } });
      const totalTutors = await User.count({ where: { role: 'tutor' } });
      const activeUsers = await User.count({ where: { isActive: true } });
      const verifiedUsers = await User.count({ where: { isEmailVerified: true } });

      return successResponse(res, 'Estadísticas obtenidas', {
        totalUsers,
        totalStudents,
        totalTutors,
        activeUsers,
        verifiedUsers,
        inactiveUsers: totalUsers - activeUsers
      });
    } catch (error) {
      console.error('Error in getStats:', error);
      return errorResponse(res, 'Error al obtener estadísticas', 500);
    }
  }
}

module.exports = new UserController();
