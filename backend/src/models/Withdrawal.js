const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Withdrawal = sequelize.define('Withdrawal', {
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
    amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        min: {
          args: [10.00],
          msg: 'El monto mínimo de retiro es $10.00'
        },
        isDecimal: {
          msg: 'El monto debe ser un número decimal válido'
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
    status: {
      type: DataTypes.ENUM('pending', 'processing', 'completed', 'rejected', 'cancelled'),
      allowNull: false,
      defaultValue: 'pending'
    },
    method: {
      type: DataTypes.ENUM('bank_transfer', 'paypal', 'stripe'),
      allowNull: false,
      defaultValue: 'bank_transfer'
    },
    accountDetails: {
      type: DataTypes.JSONB,
      allowNull: true,
      field: 'account_details',
      comment: 'Detalles de la cuenta bancaria o método de pago (simulado)'
    },
    processedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'processed_at'
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'Notas administrativas sobre el retiro'
    }
  }, {
    tableName: 'withdrawals',
    underscored: true,
    timestamps: true,
    indexes: [
      {
        fields: ['tutor_id']
      },
      {
        fields: ['status']
      },
      {
        fields: ['created_at']
      }
    ]
  });

  Withdrawal.associate = (models) => {
    Withdrawal.belongsTo(models.Tutor, {
      foreignKey: 'tutorId',
      as: 'tutor'
    });
  };

  return Withdrawal;
};
