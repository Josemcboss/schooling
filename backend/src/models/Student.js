const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Student = sequelize.define('Student', {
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
    parentId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'parent_id',
      references: {
        model: 'parents',
        key: 'id'
      },
      onDelete: 'SET NULL'
    },
    institution: {
      type: DataTypes.STRING(200),
      allowNull: true,
      validate: {
        len: {
          args: [2, 200],
          msg: 'La institución debe tener entre 2 y 200 caracteres'
        }
      }
    },
    grade: {
      type: DataTypes.STRING(50),
      allowNull: true,
      comment: 'Grado escolar o nivel académico'
    },
    bio: {
      type: DataTypes.TEXT,
      allowNull: true,
      validate: {
        len: {
          args: [0, 1000],
          msg: 'La biografía no puede exceder 1000 caracteres'
        }
      }
    },
    interests: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      allowNull: true,
      defaultValue: [],
      comment: 'Áreas de interés del estudiante'
    },
    learningStyle: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: 'learning_style',
      validate: {
        isIn: [['visual', 'auditory', 'kinesthetic', 'reading-writing', 'mixed']]
      }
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
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'is_active'
    }
  }, {
    tableName: 'students',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ['user_id']
      },
      {
        fields: ['is_active']
      }
    ]
  });

  // Asociaciones
  Student.associate = (models) => {
    // Relación 1:1 con User
    Student.belongsTo(models.User, {
      foreignKey: 'userId',
      as: 'user',
      onDelete: 'CASCADE'
    });

    // Relación N:1 con Parent
    Student.belongsTo(models.Parent, {
      foreignKey: 'parentId',
      as: 'parent'
    });

    // Relación 1:N con Sessions (como estudiante)
    Student.hasMany(models.Session, {
      foreignKey: 'studentId',
      as: 'sessions',
      onDelete: 'CASCADE'
    });

    // Relación 1:N con Assignments (recibidas)
    Student.hasMany(models.Assignment, {
      foreignKey: 'studentId',
      as: 'assignments',
      onDelete: 'CASCADE'
    });

    // Relación 1:N con Reports (recibidos)
    Student.hasMany(models.Report, {
      foreignKey: 'studentId',
      as: 'reports',
      onDelete: 'CASCADE'
    });

    // Relación 1:N con Ratings (dados)
    Student.hasMany(models.Rating, {
      foreignKey: 'studentId',
      as: 'ratingsGiven',
      onDelete: 'CASCADE'
    });
  };

  return Student;
};
