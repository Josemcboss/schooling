/**
 * UserReport Model
 * Modelo para reportes/denuncias de usuarios
 */

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const UserReport = sequelize.define('UserReport', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    // Usuario que hace el reporte
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'user_id',
      references: {
        model: 'users',
        key: 'id'
      },
      onDelete: 'CASCADE'
    },
    // Usuario reportado
    reportedUserId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'reported_user_id',
      references: {
        model: 'users',
        key: 'id'
      },
      onDelete: 'CASCADE'
    },
    // Sesión relacionada (opcional)
    sessionId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'session_id',
      references: {
        model: 'sessions',
        key: 'id'
      },
      onDelete: 'SET NULL'
    },
    // Razón del reporte
    reason: {
      type: DataTypes.ENUM(
        'inappropriate_behavior',
        'offensive_language',
        'no_show',
        'unqualified_tutor',
        'payment_issue',
        'scam_attempt',
        'harassment',
        'other'
      ),
      allowNull: false,
      validate: {
        isIn: {
          args: [[
            'inappropriate_behavior',
            'offensive_language',
            'no_show',
            'unqualified_tutor',
            'payment_issue',
            'scam_attempt',
            'harassment',
            'other'
          ]],
          msg: 'Razón de reporte inválida'
        }
      }
    },
    // Descripción detallada
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notEmpty: {
          msg: 'La descripción es requerida'
        },
        len: {
          args: [20, 1000],
          msg: 'La descripción debe tener entre 20 y 1000 caracteres'
        }
      }
    },
    // Estado del reporte
    status: {
      type: DataTypes.ENUM('pending', 'investigating', 'resolved', 'dismissed'),
      allowNull: false,
      defaultValue: 'pending',
      validate: {
        isIn: {
          args: [['pending', 'investigating', 'resolved', 'dismissed']],
          msg: 'Estado de reporte inválido'
        }
      }
    },
    // Notas del administrador
    adminNotes: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'admin_notes'
    },
    // Fecha de resolución
    resolvedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'resolved_at'
    }
  }, {
    tableName: 'user_reports',
    timestamps: true,
    underscored: true,
    indexes: [
      { fields: ['user_id'] },
      { fields: ['reported_user_id'] },
      { fields: ['session_id'] },
      { fields: ['status'] },
      { fields: ['reason'] },
      { fields: ['created_at'] }
    ]
  });

  /**
   * Asociaciones
   */
  UserReport.associate = (models) => {
    // Usuario que hace el reporte
    UserReport.belongsTo(models.User, {
      foreignKey: 'userId',
      as: 'reporter'
    });

    // Usuario reportado
    UserReport.belongsTo(models.User, {
      foreignKey: 'reportedUserId',
      as: 'reportedUser'
    });

    // Sesión relacionada (opcional)
    UserReport.belongsTo(models.Session, {
      foreignKey: 'sessionId',
      as: 'session'
    });
  };

  /**
   * Hooks
   */
  UserReport.beforeCreate((report) => {
    // Trim description
    if (report.description) {
      report.description = report.description.trim();
    }
  });

  return UserReport;
};
