const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Tutor = sequelize.define('Tutor', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,
      field: 'user_id',
      references: {
        model: 'users',
        key: 'id'
      },
      onDelete: 'CASCADE'
    },
    bio: {
      type: DataTypes.TEXT,
      allowNull: true,
      validate: {
        len: {
          args: [0, 2000],
          msg: 'La biografía no puede exceder 2000 caracteres'
        }
      }
    },
    specialties: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      allowNull: true,
      defaultValue: [],
      comment: 'Materias o áreas de especialización'
    },
    education: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: [],
      comment: 'Array de objetos con información educativa [{degree, institution, year}]'
    },
    certifications: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: [],
      comment: 'Array de certificaciones [{name, issuer, year, url}]'
    },
    experience: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'Descripción de experiencia profesional'
    },
    yearsOfExperience: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'years_of_experience',
      validate: {
        isInt: {
          msg: 'Los años de experiencia deben ser un número entero'
        }
      }
    },
    hourlyRate: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0.00,
      field: 'hourly_rate',
      validate: {
        isDecimal: {
          msg: 'La tarifa por hora debe ser un número válido'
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
        },
        isUppercase: {
          msg: 'El código de moneda debe estar en mayúsculas'
        }
      }
    },
    languages: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      allowNull: true,
      defaultValue: ['Spanish'],
      comment: 'Idiomas que habla el tutor'
    },
    availability: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: {},
      comment: 'Disponibilidad semanal {monday: [{start: "09:00", end: "17:00"}], ...}'
    },
    timezone: {
      type: DataTypes.STRING(50),
      allowNull: true,
      defaultValue: 'UTC',
      validate: {
        is: {
          args: /^[A-Za-z_\/]+$/,
          msg: 'Zona horaria inválida'
        }
      }
    },
    rating: {
      type: DataTypes.DECIMAL(3, 2),
      allowNull: true,
      defaultValue: 0.00,
      validate: {
        isDecimal: {
          msg: 'La calificación debe ser un número válido'
        }
      }
    },
    totalRatings: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'total_ratings',
      validate: {
        isInt: {
          msg: 'El total de calificaciones debe ser un número entero'
        }
      }
    },
    totalSessions: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'total_sessions',
      validate: {
        isInt: {
          msg: 'El total de sesiones debe ser un número entero'
        }
      }
    },
    isVerified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'is_verified',
      comment: 'Tutor verificado por la plataforma'
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'is_active'
    },
    isAvailableNow: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'is_available_now',
      comment: 'Disponible para sesiones inmediatas'
    }
  }, {
    tableName: 'tutors',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ['user_id']
      },
      {
        fields: ['is_active']
      },
      {
        fields: ['is_verified']
      },
      {
        fields: ['rating']
      },
      {
        fields: ['hourly_rate']
      }
    ]
  });

  // Métodos de instancia
  Tutor.prototype.updateRating = async function(newRating) {
    const currentTotal = this.rating * this.totalRatings;
    this.totalRatings += 1;
    this.rating = (currentTotal + newRating) / this.totalRatings;
    await this.save();
  };

  Tutor.prototype.incrementSessions = async function() {
    this.totalSessions += 1;
    await this.save();
  };

  // Asociaciones
  Tutor.associate = (models) => {
    // Relación 1:1 con User
    Tutor.belongsTo(models.User, {
      foreignKey: 'userId',
      as: 'user',
      onDelete: 'CASCADE'
    });

    // Relación 1:N con Sessions (como tutor)
    Tutor.hasMany(models.Session, {
      foreignKey: 'tutorId',
      as: 'sessions',
      onDelete: 'CASCADE'
    });

    // Relación 1:N con Assignments (creadas)
    Tutor.hasMany(models.Assignment, {
      foreignKey: 'tutorId',
      as: 'assignments',
      onDelete: 'CASCADE'
    });

    // Relación 1:N con Ratings (recibidas)
    Tutor.hasMany(models.Rating, {
      foreignKey: 'tutorId',
      as: 'ratingsReceived',
      onDelete: 'CASCADE'
    });
  };

  return Tutor;
};
