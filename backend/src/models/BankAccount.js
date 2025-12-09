const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const BankAccount = sequelize.define('BankAccount', {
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
    bankName: {
      type: DataTypes.STRING(100),
      allowNull: false,
      field: 'bank_name',
      validate: {
        notEmpty: {
          msg: 'El nombre del banco es requerido'
        }
      }
    },
    accountType: {
      type: DataTypes.ENUM('corriente', 'ahorros'),
      allowNull: false,
      field: 'account_type',
      validate: {
        isIn: {
          args: [['corriente', 'ahorros']],
          msg: 'Tipo de cuenta inválido'
        }
      }
    },
    accountNumber: {
      type: DataTypes.STRING(50),
      allowNull: false,
      field: 'account_number',
      validate: {
        notEmpty: {
          msg: 'El número de cuenta es requerido'
        },
        isNumeric: {
          msg: 'El número de cuenta debe contener solo números'
        }
      }
    },
    documentType: {
      type: DataTypes.ENUM('cedula', 'pasaporte'),
      allowNull: false,
      field: 'document_type',
      validate: {
        isIn: {
          args: [['cedula', 'pasaporte']],
          msg: 'Tipo de documento inválido'
        }
      }
    },
    documentNumber: {
      type: DataTypes.STRING(50),
      allowNull: false,
      field: 'document_number',
      validate: {
        notEmpty: {
          msg: 'El número de documento es requerido'
        }
      }
    },
    beneficiaryEmail: {
      type: DataTypes.STRING(255),
      allowNull: false,
      field: 'beneficiary_email',
      validate: {
        isEmail: {
          msg: 'Debe ser un email válido'
        }
      }
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'is_active'
    },
    isPrimary: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'is_primary',
      comment: 'Cuenta bancaria principal para retiros'
    }
  }, {
    tableName: 'bank_accounts',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        fields: ['tutor_id']
      },
      {
        fields: ['is_active']
      },
      {
        fields: ['tutor_id', 'is_primary']
      }
    ]
  });

  // Asociaciones
  BankAccount.associate = (models) => {
    BankAccount.belongsTo(models.Tutor, {
      foreignKey: 'tutorId',
      as: 'tutor'
    });
  };

  return BankAccount;
};
