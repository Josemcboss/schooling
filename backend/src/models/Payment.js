const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Payment = sequelize.define('Payment', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    sessionId: {
      type: DataTypes.UUID,
      allowNull: true, // Cambiado a true para permitir NULL si la sesión se elimina
      field: 'session_id',
      references: {
        model: 'sessions',
        key: 'id'
      },
      onDelete: 'SET NULL' // Preservar pagos incluso si la sesión se elimina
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
    amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        min: {
          args: [0.01],
          msg: 'El monto debe ser mayor a cero'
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
        },
        isUppercase: {
          msg: 'El código de moneda debe estar en mayúsculas'
        }
      }
    },
    platformFee: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0.00,
      field: 'platform_fee',
      comment: 'Comisión de la plataforma',
      validate: {
        min: {
          args: [0],
          msg: 'La comisión no puede ser negativa'
        }
      }
    },
    tutorEarnings: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      field: 'tutor_earnings',
      comment: 'Ganancias netas del tutor',
      validate: {
        min: {
          args: [0],
          msg: 'Las ganancias no pueden ser negativas'
        }
      }
    },
    status: {
      type: DataTypes.ENUM(
        'pending',
        'processing',
        'succeeded',
        'failed',
        'cancelled',
        'refunded',
        'partially_refunded'
      ),
      allowNull: false,
      defaultValue: 'pending',
      validate: {
        isIn: {
          args: [['pending', 'processing', 'succeeded', 'failed', 'cancelled', 'refunded', 'partially_refunded']],
          msg: 'Estado de pago inválido'
        }
      }
    },
    paymentMethod: {
      type: DataTypes.ENUM('card', 'bank_transfer', 'wallet', 'cash', 'other'),
      allowNull: false,
      defaultValue: 'card',
      field: 'payment_method'
    },
    // Campos de Stripe
    stripePaymentIntentId: {
      type: DataTypes.STRING(100),
      allowNull: true,
      unique: true,
      field: 'stripe_payment_intent_id'
    },
    stripeChargeId: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'stripe_charge_id'
    },
    stripeCustomerId: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'stripe_customer_id'
    },
    stripePaymentMethodId: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'stripe_payment_method_id'
    },
    stripeRefundId: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'stripe_refund_id'
    },
    // Metadatos y timestamps
    paidAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'paid_at'
    },
    failedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'failed_at'
    },
    refundedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'refunded_at'
    },
    refundAmount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
      defaultValue: 0.00,
      field: 'refund_amount',
      validate: {
        min: {
          args: [0],
          msg: 'El monto del reembolso no puede ser negativo'
        }
      }
    },
    refundReason: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'refund_reason'
    },
    failureReason: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'failure_reason'
    },
    description: {
      type: DataTypes.STRING(500),
      allowNull: true,
      comment: 'Descripción del pago'
    },
    metadata: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: {},
      comment: 'Metadata adicional del pago'
    },
    receiptUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
      field: 'receipt_url',
      validate: {
        isUrl: {
          msg: 'Debe ser una URL válida'
        }
      }
    }
  }, {
    tableName: 'payments',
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
        fields: ['status']
      },
      {
        unique: true,
        fields: ['stripe_payment_intent_id']
      },
      {
        fields: ['paid_at']
      }
    ]
  });

  // Métodos de instancia
  Payment.prototype.canBeRefunded = function() {
    return this.status === 'succeeded' && !this.refundedAt;
  };

  Payment.prototype.calculatePlatformFee = function(feePercentage = 15) {
    const fee = (this.amount * feePercentage) / 100;
    this.platformFee = fee;
    this.tutorEarnings = this.amount - fee;
  };

  Payment.prototype.markAsPaid = async function() {
    this.status = 'succeeded';
    this.paidAt = new Date();
    await this.save();
  };

  Payment.prototype.markAsFailed = async function(reason) {
    this.status = 'failed';
    this.failedAt = new Date();
    this.failureReason = reason;
    await this.save();
  };

  Payment.prototype.processRefund = async function(amount, reason) {
    this.status = amount >= this.amount ? 'refunded' : 'partially_refunded';
    this.refundedAt = new Date();
    this.refundAmount = amount;
    this.refundReason = reason;
    await this.save();
  };

  // Asociaciones
  Payment.associate = (models) => {
    // Relación N:1 con Session
    Payment.belongsTo(models.Session, {
      foreignKey: 'sessionId',
      as: 'session',
      onDelete: 'CASCADE'
    });

    // Relación N:1 con Student
    Payment.belongsTo(models.Student, {
      foreignKey: 'studentId',
      as: 'student',
      onDelete: 'CASCADE'
    });

    // Relación N:1 con Tutor
    Payment.belongsTo(models.Tutor, {
      foreignKey: 'tutorId',
      as: 'tutor',
      onDelete: 'CASCADE'
    });
  };

  return Payment;
};
