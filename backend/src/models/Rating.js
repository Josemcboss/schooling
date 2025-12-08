const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Rating = sequelize.define('Rating', {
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
    raterUserId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'rater_user_id',
      references: {
        model: 'users',
        key: 'id'
      },
      onDelete: 'CASCADE',
      comment: 'Usuario que califica'
    },
    ratedUserId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'rated_user_id',
      references: {
        model: 'users',
        key: 'id'
      },
      onDelete: 'CASCADE',
      comment: 'Usuario calificado'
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
    rating: {
      type: DataTypes.DECIMAL(3, 2),
      allowNull: false,
      validate: {
        min: {
          args: 1,
          msg: 'La calificación mínima es 1'
        },
        max: {
          args: [5],
          msg: 'La calificación máxima es 5'
        },
        isNumeric: {
          msg: 'La calificación debe ser un número'
        }
      }
    },
    // Calificaciones detalladas (opcional)
    communicationRating: {
      type: DataTypes.DECIMAL(3, 2),
      allowNull: true,
      field: 'communication_rating',
      validate: {
        min: 0,
        max: 5
      }
    },
    knowledgeRating: {
      type: DataTypes.DECIMAL(3, 2),
      allowNull: true,
      field: 'knowledge_rating',
      validate: {
        min: 0,
        max: 5
      }
    },
    punctualityRating: {
      type: DataTypes.DECIMAL(3, 2),
      allowNull: true,
      field: 'punctuality_rating',
      validate: {
        min: 0,
        max: 5
      }
    },
    clarityRating: {
      type: DataTypes.DECIMAL(3, 2),
      allowNull: true,
      field: 'clarity_rating',
      validate: {
        min: 0,
        max: 5
      }
    },
    comment: {
      type: DataTypes.TEXT,
      allowNull: true,
      validate: {
        len: {
          args: [0, 2000],
          msg: 'El comentario no puede exceder 2000 caracteres'
        }
      }
    },
    tags: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      allowNull: true,
      defaultValue: [],
      comment: 'Etiquetas descriptivas (patient, knowledgeable, helpful, etc.)'
    },
    isPublic: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'is_public',
      comment: 'Si la reseña es visible públicamente'
    },
    isVerified: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'is_verified',
      comment: 'Calificación de sesión verificada'
    },
    wouldRecommend: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      field: 'would_recommend',
      comment: '¿Recomendaría este tutor?'
    },
    // Respuesta del tutor (opcional)
    tutorResponse: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'tutor_response',
      validate: {
        len: {
          args: [0, 1000],
          msg: 'La respuesta no puede exceder 1000 caracteres'
        }
      }
    },
    tutorResponseAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'tutor_response_at'
    },
    // Moderación
    isFlagged: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'is_flagged',
      comment: 'Marcado para revisión'
    },
    flagReason: {
      type: DataTypes.STRING(500),
      allowNull: true,
      field: 'flag_reason'
    },
    isApproved: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'is_approved'
    }
  }, {
    tableName: 'ratings',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ['session_id']
      },
      {
        fields: ['student_id']
      },
      {
        fields: ['tutor_id']
      },
      {
        fields: ['rating']
      },
      {
        fields: ['is_public']
      },
      {
        fields: ['is_approved']
      },
      {
        fields: ['created_at']
      }
    ]
  });

  // Métodos de instancia
  Rating.prototype.addTutorResponse = async function(response) {
    this.tutorResponse = response;
    this.tutorResponseAt = new Date();
    await this.save();
  };

  Rating.prototype.flag = async function(reason) {
    this.isFlagged = true;
    this.flagReason = reason;
    this.isApproved = false;
    await this.save();
  };

  Rating.prototype.approve = async function() {
    this.isApproved = true;
    this.isFlagged = false;
    await this.save();
  };

  Rating.prototype.getAverageDetailedRating = function() {
    const ratings = [
      this.communicationRating,
      this.knowledgeRating,
      this.punctualityRating,
      this.clarityRating
    ].filter(r => r !== null);

    if (ratings.length === 0) return null;
    
    const sum = ratings.reduce((acc, r) => acc + parseFloat(r), 0);
    return (sum / ratings.length).toFixed(2);
  };

  // Asociaciones
  Rating.associate = (models) => {
    // Relación N:1 con Session
    Rating.belongsTo(models.Session, {
      foreignKey: 'sessionId',
      as: 'session',
      onDelete: 'CASCADE'
    });

    // Relación N:1 con Student
    Rating.belongsTo(models.Student, {
      foreignKey: 'studentId',
      as: 'student',
      onDelete: 'CASCADE'
    });

    // Relación N:1 con Tutor
    Rating.belongsTo(models.Tutor, {
      foreignKey: 'tutorId',
      as: 'tutor',
      onDelete: 'CASCADE'
    });

    // Relación N:1 con User (quien califica)
    Rating.belongsTo(models.User, {
      foreignKey: 'raterUserId',
      as: 'rater',
      onDelete: 'CASCADE'
    });

    // Relación N:1 con User (quien es calificado)
    Rating.belongsTo(models.User, {
      foreignKey: 'ratedUserId',
      as: 'rated',
      onDelete: 'CASCADE'
    });
  };

  return Rating;
};
