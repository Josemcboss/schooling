const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Report = sequelize.define('Report', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    sessionId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'session_id',
      references: {
        model: 'sessions',
        key: 'id'
      },
      onDelete: 'CASCADE'
    },
    studentId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'student_id',
      references: {
        model: 'students',
        key: 'id'
      },
      onDelete: 'CASCADE'
    },
    tutorId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'tutor_id',
      references: {
        model: 'users',
        key: 'id'
      },
      onDelete: 'SET NULL',
      comment: 'User ID del tutor que crea el reporte'
    },
    title: {
      type: DataTypes.STRING(200),
      allowNull: false,
      validate: {
        notEmpty: {
          msg: 'El título es requerido'
        },
        len: {
          args: [3, 200],
          msg: 'El título debe tener entre 3 y 200 caracteres'
        }
      }
    },
    subject: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        notEmpty: {
          msg: 'La materia es requerida'
        }
      }
    },
    type: {
      type: DataTypes.ENUM('progress', 'performance', 'behavioral', 'attendance', 'final', 'other'),
      allowNull: false,
      defaultValue: 'progress',
      validate: {
        isIn: {
          args: [['progress', 'performance', 'behavioral', 'attendance', 'final', 'other']],
          msg: 'Tipo de reporte inválido'
        }
      }
    },
    // Contenido del reporte
    summary: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notEmpty: {
          msg: 'El resumen es requerido'
        },
        len: {
          args: [10, 5000],
          msg: 'El resumen debe tener entre 10 y 5000 caracteres'
        }
      }
    },
    topicscovered: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      allowNull: true,
      defaultValue: [],
      field: 'topics_covered',
      comment: 'Temas cubiertos en la sesión'
    },
    strengths: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'Fortalezas observadas del estudiante'
    },
    areasForImprovement: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'areas_for_improvement',
      comment: 'Áreas que necesitan mejora'
    },
    recommendations: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'Recomendaciones para futuras sesiones'
    },
    nextSteps: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'next_steps',
      comment: 'Próximos pasos sugeridos'
    },
    // Evaluación
    comprehensionLevel: {
      type: DataTypes.ENUM('excellent', 'good', 'fair', 'needs-improvement', 'poor'),
      allowNull: true,
      field: 'comprehension_level'
    },
    participationLevel: {
      type: DataTypes.ENUM('excellent', 'good', 'fair', 'needs-improvement', 'poor'),
      allowNull: true,
      field: 'participation_level'
    },
    homeworkCompletion: {
      type: DataTypes.ENUM('all', 'most', 'some', 'none', 'not-applicable'),
      allowNull: true,
      field: 'homework_completion'
    },
    overallProgress: {
      type: DataTypes.ENUM('excellent', 'good', 'satisfactory', 'needs-improvement', 'concerning'),
      allowNull: true,
      field: 'overall_progress'
    },
    // Calificaciones numéricas (opcional)
    performanceScore: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
      field: 'performance_score',
      validate: {
        min: 0,
        max: 100
      }
    },
    // Metadata
    attachments: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: [],
      comment: 'Archivos adjuntos (trabajos, fotos, etc.) [{name, url, type}]'
    },
    goals: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: [],
      comment: 'Objetivos establecidos [{description, achieved: boolean}]'
    },
    isSharedWithStudent: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'is_shared_with_student',
      comment: 'Si el reporte es visible para el estudiante'
    },
    isSharedWithParents: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'is_shared_with_parents',
      comment: 'Si el reporte es visible para los padres'
    },
    viewedByStudentAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'viewed_by_student_at'
    },
    // Firma digital (opcional)
    tutorSignature: {
      type: DataTypes.STRING(500),
      allowNull: true,
      field: 'tutor_signature',
      comment: 'Firma digital o confirmación del tutor'
    }
  }, {
    tableName: 'reports',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        fields: ['session_id']
      },
      {
        fields: ['student_id']
      },
      {
        fields: ['tutor_id']
      },
      {
        fields: ['type']
      },
      {
        fields: ['created_at']
      },
      {
        fields: ['is_shared_with_student']
      }
    ]
  });

  // Métodos de instancia
  Report.prototype.shareWithStudent = async function() {
    this.isSharedWithStudent = true;
    await this.save();
  };

  Report.prototype.markAsViewed = async function() {
    if (!this.viewedByStudentAt) {
      this.viewedByStudentAt = new Date();
      await this.save();
    }
  };

  Report.prototype.addGoal = async function(description) {
    const goals = this.goals || [];
    goals.push({
      description,
      achieved: false,
      createdAt: new Date()
    });
    this.goals = goals;
    await this.save();
  };

  Report.prototype.markGoalAchieved = async function(goalIndex) {
    if (this.goals && this.goals[goalIndex]) {
      this.goals[goalIndex].achieved = true;
      this.goals[goalIndex].achievedAt = new Date();
      await this.save();
    }
  };

  // Asociaciones
  Report.associate = (models) => {
    // Relación N:1 con Session
    Report.belongsTo(models.Session, {
      foreignKey: 'sessionId',
      as: 'session',
      onDelete: 'CASCADE'
    });

    // Relación N:1 con Student
    Report.belongsTo(models.Student, {
      foreignKey: 'studentId',
      as: 'student',
      onDelete: 'CASCADE'
    });

    // Relación N:1 con User (tutor)
    Report.belongsTo(models.User, {
      foreignKey: 'tutorId',
      as: 'tutor',
      onDelete: 'SET NULL'
    });
  };

  return Report;
};
