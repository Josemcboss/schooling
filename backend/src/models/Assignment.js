const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Assignment = sequelize.define('Assignment', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    tutorId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'tutor_id',
      references: {
        model: 'tutors',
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
    sessionId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'session_id',
      references: {
        model: 'sessions',
        key: 'id'
      },
      onDelete: 'SET NULL',
      comment: 'Sesión relacionada (opcional)'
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
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
      validate: {
        len: {
          args: [0, 5000],
          msg: 'La descripción no puede exceder 5000 caracteres'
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
    instructions: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'Instrucciones detalladas para completar la tarea'
    },
    attachments: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: [],
      comment: 'Archivos adjuntos del tutor [{name, url, type, size}]'
    },
    dueDate: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'due_date',
      validate: {
        isDate: {
          msg: 'Debe ser una fecha válida'
        }
      }
    },
    status: {
      type: DataTypes.ENUM('assigned', 'in-progress', 'submitted', 'reviewed', 'completed', 'overdue'),
      allowNull: false,
      defaultValue: 'assigned',
      validate: {
        isIn: {
          args: [['assigned', 'in-progress', 'submitted', 'reviewed', 'completed', 'overdue']],
          msg: 'Estado inválido'
        }
      }
    },
    priority: {
      type: DataTypes.ENUM('low', 'medium', 'high', 'urgent'),
      allowNull: false,
      defaultValue: 'medium',
      validate: {
        isIn: {
          args: [['low', 'medium', 'high', 'urgent']],
          msg: 'Prioridad inválida'
        }
      }
    },
    // Campos de entrega del estudiante
    submittedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'submitted_at'
    },
    submissionContent: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'submission_content',
      comment: 'Contenido/respuesta del estudiante'
    },
    submissionAttachments: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: [],
      field: 'submission_attachments',
      comment: 'Archivos adjuntos del estudiante [{name, url, type, size}]'
    },
    // Campos de evaluación
    grade: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
      validate: {
        min: {
          args: [0],
          msg: 'La calificación mínima es 0'
        },
        max: {
          args: [100],
          msg: 'La calificación máxima es 100'
        }
      }
    },
    maxGrade: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 100.00,
      field: 'max_grade',
      validate: {
        min: {
          args: 1,
          msg: 'La calificación máxima debe ser al menos 1'
        }
      }
    },
    feedback: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'Retroalimentación del tutor'
    },
    reviewedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'reviewed_at'
    },
    isLate: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'is_late',
      comment: 'Indica si la tarea fue entregada tarde'
    }
  }, {
    tableName: 'assignments',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        fields: ['tutor_id']
      },
      {
        fields: ['student_id']
      },
      {
        fields: ['session_id']
      },
      {
        fields: ['status']
      },
      {
        fields: ['due_date']
      },
      {
        fields: ['priority']
      }
    ]
  });

  // Métodos de instancia
  Assignment.prototype.submit = async function(content, attachments) {
    this.status = 'submitted';
    this.submittedAt = new Date();
    this.submissionContent = content;
    this.submissionAttachments = attachments || [];
    this.isLate = new Date() > new Date(this.dueDate);
    await this.save();
  };

  Assignment.prototype.review = async function(grade, feedback) {
    this.status = 'reviewed';
    this.grade = grade;
    this.feedback = feedback;
    this.reviewedAt = new Date();
    await this.save();
  };

  Assignment.prototype.complete = async function() {
    this.status = 'completed';
    await this.save();
  };

  Assignment.prototype.checkOverdue = async function() {
    if (new Date() > new Date(this.dueDate) && this.status === 'assigned') {
      this.status = 'overdue';
      await this.save();
    }
  };

  Assignment.prototype.getGradePercentage = function() {
    if (this.grade && this.maxGrade) {
      return (this.grade / this.maxGrade) * 100;
    }
    return null;
  };

  // Asociaciones
  Assignment.associate = (models) => {
    // Relación N:1 con Tutor
    Assignment.belongsTo(models.Tutor, {
      foreignKey: 'tutorId',
      as: 'tutor',
      onDelete: 'CASCADE'
    });

    // Relación N:1 con Student
    Assignment.belongsTo(models.Student, {
      foreignKey: 'studentId',
      as: 'student',
      onDelete: 'CASCADE'
    });

    // Relación N:1 con Session
    Assignment.belongsTo(models.Session, {
      foreignKey: 'sessionId',
      as: 'session',
      onDelete: 'SET NULL'
    });
  };

  return Assignment;
};
