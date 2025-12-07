const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Session = sequelize.define('Session', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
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
        model: 'tutors',
        key: 'id'
      },
      onDelete: 'CASCADE'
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
          args: [0, 2000],
          msg: 'La descripción no puede exceder 2000 caracteres'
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
    scheduledStartTime: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'scheduled_start_time',
      validate: {
        isDate: {
          msg: 'Debe ser una fecha válida'
        },
        isFutureDate(value) {
          if (new Date(value) < new Date()) {
            throw new Error('La fecha de inicio debe ser en el futuro');
          }
        }
      }
    },
    scheduledEndTime: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'scheduled_end_time',
      validate: {
        isDate: {
          msg: 'Debe ser una fecha válida'
        },
        isAfterStart(value) {
          if (this.scheduledStartTime && new Date(value) <= new Date(this.scheduledStartTime)) {
            throw new Error('La fecha de fin debe ser posterior a la de inicio');
          }
        }
      }
    },
    actualStartTime: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'actual_start_time'
    },
    actualEndTime: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'actual_end_time'
    },
    duration: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: 'Duración en minutos',
      validate: {
        min: {
          args: 15,
          msg: 'La duración mínima es 15 minutos'
        },
        max: {
          args: 480,
          msg: 'La duración máxima es 480 minutos (8 horas)'
        }
      }
    },
    modality: {
      type: DataTypes.ENUM('online', 'in-person', 'hybrid'),
      allowNull: false,
      defaultValue: 'online',
      validate: {
        isIn: {
          args: [['online', 'in-person', 'hybrid']],
          msg: 'La modalidad debe ser online, in-person o hybrid'
        }
      }
    },
    platform: {
      type: DataTypes.STRING(50),
      allowNull: true,
      comment: 'Plataforma para sesiones online (Zoom, Google Meet, etc.)'
    },
    meetingUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
      field: 'meeting_url',
      validate: {
        isUrl: {
          msg: 'Debe ser una URL válida'
        }
      }
    },
    meetingId: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'meeting_id'
    },
    meetingPassword: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'meeting_password'
    },
    location: {
      type: DataTypes.STRING(300),
      allowNull: true,
      comment: 'Ubicación física para sesiones presenciales'
    },
    status: {
      type: DataTypes.ENUM(
        'scheduled',
        'confirmed',
        'in-progress',
        'completed',
        'cancelled',
        'no-show',
        'rescheduled'
      ),
      allowNull: false,
      defaultValue: 'scheduled',
      validate: {
        isIn: {
          args: [['scheduled', 'confirmed', 'in-progress', 'completed', 'cancelled', 'no-show', 'rescheduled']],
          msg: 'Estado inválido'
        }
      }
    },
    cancellationReason: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'cancellation_reason'
    },
    cancelledBy: {
      type: DataTypes.ENUM('student', 'tutor', 'admin', 'system'),
      allowNull: true,
      field: 'cancelled_by'
    },
    cancelledAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'cancelled_at'
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        min: {
          args: [0],
          msg: 'El precio no puede ser negativo'
        }
      }
    },
    currency: {
      type: DataTypes.STRING(3),
      allowNull: false,
      defaultValue: 'USD',
      validate: {
        len: {
          args: [3, 3],
          msg: 'El código de moneda debe tener 3 caracteres'
        }
      }
    },
    isPaid: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'is_paid'
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'Notas adicionales de la sesión'
    },
    sessionSummary: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'session_summary',
      comment: 'Resumen de lo visto en la sesión'
    },
    recordingUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
      field: 'recording_url',
      comment: 'URL de la grabación de la sesión'
    },
    materials: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: [],
      comment: 'Materiales compartidos durante la sesión [{name, url, type}]'
    }
  }, {
    tableName: 'sessions',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        fields: ['student_id']
      },
      {
        fields: ['tutor_id']
      },
      {
        fields: ['status']
      },
      {
        fields: ['scheduled_start_time']
      },
      {
        fields: ['modality']
      },
      {
        fields: ['is_paid']
      }
    ]
  });

  // Métodos de instancia
  Session.prototype.canBeCancelled = function() {
    const now = new Date();
    const startTime = new Date(this.scheduledStartTime);
    const hoursUntilStart = (startTime - now) / (1000 * 60 * 60);
    
    return hoursUntilStart >= 24 && ['scheduled', 'confirmed'].includes(this.status);
  };

  Session.prototype.getDurationInHours = function() {
    return this.duration / 60;
  };

  Session.prototype.getActualDuration = function() {
    if (this.actualStartTime && this.actualEndTime) {
      const diff = new Date(this.actualEndTime) - new Date(this.actualStartTime);
      return Math.floor(diff / (1000 * 60)); // minutos
    }
    return null;
  };

  // Asociaciones
  Session.associate = (models) => {
    // Relación N:1 con Student
    Session.belongsTo(models.Student, {
      foreignKey: 'studentId',
      as: 'student',
      onDelete: 'CASCADE'
    });

    // Relación N:1 con Tutor
    Session.belongsTo(models.Tutor, {
      foreignKey: 'tutorId',
      as: 'tutor',
      onDelete: 'CASCADE'
    });

    // Relación 1:1 con Payment
    Session.hasOne(models.Payment, {
      foreignKey: 'sessionId',
      as: 'payment',
      onDelete: 'SET NULL'
    });

    // Relación 1:N con Messages
    Session.hasMany(models.Message, {
      foreignKey: 'sessionId',
      as: 'messages',
      onDelete: 'CASCADE'
    });

    // Relación 1:N con Assignments
    Session.hasMany(models.Assignment, {
      foreignKey: 'sessionId',
      as: 'assignments',
      onDelete: 'SET NULL'
    });

    // Relación 1:N con Rating (bidireccional: tutor→estudiante y estudiante→tutor)
    Session.hasMany(models.Rating, {
      foreignKey: 'sessionId',
      as: 'ratings',
      onDelete: 'CASCADE'
    });

    // Relación 1:1 con Report
    Session.hasOne(models.Report, {
      foreignKey: 'sessionId',
      as: 'report',
      onDelete: 'SET NULL'
    });
  };

  return Session;
};
