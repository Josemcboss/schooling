const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const User = sequelize.define('User', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
      validate: {
        isEmail: {
          msg: 'Debe ser un email válido'
        },
        notEmpty: {
          msg: 'El email es requerido'
        }
      }
    },
    password: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        notEmpty: {
          msg: 'La contraseña es requerida'
        },
        len: {
          args: [6, 255],
          msg: 'La contraseña debe tener al menos 6 caracteres'
        }
      }
    },
    firstName: {
      type: DataTypes.STRING(100),
      allowNull: false,
      field: 'first_name',
      validate: {
        notEmpty: {
          msg: 'El nombre es requerido'
        },
        len: {
          args: [2, 100],
          msg: 'El nombre debe tener entre 2 y 100 caracteres'
        }
      }
    },
    lastName: {
      type: DataTypes.STRING(100),
      allowNull: false,
      field: 'last_name',
      validate: {
        notEmpty: {
          msg: 'El apellido es requerido'
        },
        len: {
          args: [2, 100],
          msg: 'El apellido debe tener entre 2 y 100 caracteres'
        }
      }
    },
    role: {
      type: DataTypes.ENUM('student', 'tutor', 'admin'),
      defaultValue: 'student',
      allowNull: false,
      validate: {
        isIn: {
          args: [['student', 'tutor', 'admin']],
          msg: 'El rol debe ser student, tutor o admin'
        }
      }
    },
    avatar: {
      type: DataTypes.TEXT, // Cambiado a TEXT para soportar Base64
      allowNull: true,
      // Eliminada validación isUrl para permitir Base64
    },
    phoneNumber: {
      type: DataTypes.STRING(20),
      allowNull: true,
      field: 'phone_number',
      validate: {
        is: {
          args: /^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/,
          msg: 'Número de teléfono inválido'
        }
      }
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'is_active'
    },
    isEmailVerified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'is_email_verified'
    },
    emailVerificationToken: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'email_verification_token'
    },
    emailVerificationExpires: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'email_verification_expires'
    },
    resetPasswordToken: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'reset_password_token'
    },
    resetPasswordExpires: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'reset_password_expires'
    },
    stripeCustomerId: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'stripe_customer_id'
    },
    lastLoginAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'last_login_at'
    },
    lastLogoutAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'last_logout_at'
    },
    averageRating: {
      type: DataTypes.DECIMAL(3, 2),
      allowNull: true,
      defaultValue: 0,
      field: 'average_rating',
      validate: {
        min: 0,
        max: 5
      }
    },
    totalRatings: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: 0,
      field: 'total_ratings',
      validate: {
        min: 0
      }
    }
  }, {
    tableName: 'users',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ['email']
      },
      {
        fields: ['role']
      },
      {
        fields: ['is_active']
      },
      {
        fields: ['is_email_verified']
      }
    ]
  });

  // Métodos de instancia
  User.prototype.toJSON = function() {
    const values = { ...this.get() };
    delete values.password;
    delete values.emailVerificationToken;
    delete values.resetPasswordToken;
    return values;
  };

  User.prototype.getFullName = function() {
    return `${this.firstName} ${this.lastName}`;
  };

  // Asociaciones
  User.associate = (models) => {
    // Relación 1:1 con Student
    User.hasOne(models.Student, {
      foreignKey: 'userId',
      as: 'studentProfile',
      onDelete: 'CASCADE'
    });

    // Relación 1:1 con Tutor
    User.hasOne(models.Tutor, {
      foreignKey: 'userId',
      as: 'tutorProfile',
      onDelete: 'CASCADE'
    });

    // Relación 1:N con Notifications
    User.hasMany(models.Notification, {
      foreignKey: 'userId',
      as: 'notifications',
      onDelete: 'CASCADE'
    });

    // Relación 1:N con Messages (enviados)
    User.hasMany(models.Message, {
      foreignKey: 'senderId',
      as: 'sentMessages',
      onDelete: 'CASCADE'
    });

    // Relación 1:N con Reports (como tutor)
    User.hasMany(models.Report, {
      foreignKey: 'tutorId',
      as: 'reportsCreated',
      onDelete: 'SET NULL'
    });
  };

  return User;
};
