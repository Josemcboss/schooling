const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Notification = sequelize.define('Notification', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'user_id',
      references: {
        model: 'users',
        key: 'id'
      },
      onDelete: 'CASCADE'
    },
    type: {
      type: DataTypes.ENUM(
        'session',
        'payment',
        'message',
        'assignment',
        'rating',
        'report',
        'reminder',
        'system',
        'promotion',
        'alert'
      ),
      allowNull: false,
      validate: {
        isIn: {
          args: [['session', 'payment', 'message', 'assignment', 'rating', 'report', 'reminder', 'system', 'promotion', 'alert']],
          msg: 'Tipo de notificación inválido'
        }
      }
    },
    title: {
      type: DataTypes.STRING(200),
      allowNull: false,
      validate: {
        notEmpty: {
          msg: 'El título es requerido'
        },
        len: {
          args: [1, 200],
          msg: 'El título debe tener entre 1 y 200 caracteres'
        }
      }
    },
    message: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notEmpty: {
          msg: 'El mensaje es requerido'
        },
        len: {
          args: [1, 1000],
          msg: 'El mensaje debe tener entre 1 y 1000 caracteres'
        }
      }
    },
    priority: {
      type: DataTypes.ENUM('low', 'normal', 'high', 'urgent'),
      allowNull: false,
      defaultValue: 'normal',
      validate: {
        isIn: {
          args: [['low', 'normal', 'high', 'urgent']],
          msg: 'Prioridad inválida'
        }
      }
    },
    // Referencias a entidades relacionadas
    relatedEntityType: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: 'related_entity_type',
      comment: 'Tipo de entidad relacionada (Session, Assignment, etc.)'
    },
    relatedEntityId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'related_entity_id',
      comment: 'ID de la entidad relacionada'
    },
    // Acción y navegación
    actionUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
      field: 'action_url',
      comment: 'URL a la que redirigir al hacer clic'
    },
    actionLabel: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'action_label',
      comment: 'Texto del botón de acción (Ver detalles, Ir a sesión, etc.)'
    },
    // Metadata
    metadata: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: {},
      comment: 'Datos adicionales de la notificación'
    },
    // Estado
    isRead: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'is_read'
    },
    readAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'read_at'
    },
    isArchived: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'is_archived'
    },
    archivedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'archived_at'
    },
    // Canales de entrega
    deliveryChannels: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      allowNull: true,
      defaultValue: ['in-app'],
      field: 'delivery_channels',
      comment: 'Canales de entrega (in-app, email, sms, push)'
    },
    isSent: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'is_sent'
    },
    sentAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'sent_at'
    },
    // Programación
    scheduledFor: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'scheduled_for',
      comment: 'Fecha/hora programada para envío (null = envío inmediato)'
    },
    expiresAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'expires_at',
      comment: 'Fecha de expiración de la notificación'
    }
  }, {
    tableName: 'notifications',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        fields: ['user_id']
      },
      {
        fields: ['type']
      },
      {
        fields: ['is_read']
      },
      {
        fields: ['is_archived']
      },
      {
        fields: ['priority']
      },
      {
        fields: ['created_at']
      },
      {
        fields: ['scheduled_for']
      },
      {
        fields: ['is_sent']
      }
    ]
  });

  // Métodos de instancia
  Notification.prototype.markAsRead = async function() {
    if (!this.isRead) {
      this.isRead = true;
      this.readAt = new Date();
      await this.save();
    }
  };

  Notification.prototype.archive = async function() {
    this.isArchived = true;
    this.archivedAt = new Date();
    await this.save();
  };

  Notification.prototype.send = async function() {
    this.isSent = true;
    this.sentAt = new Date();
    await this.save();
  };

  Notification.prototype.isExpired = function() {
    if (!this.expiresAt) return false;
    return new Date() > new Date(this.expiresAt);
  };

  Notification.prototype.shouldBeSent = function() {
    if (this.isSent) return false;
    if (!this.scheduledFor) return true;
    return new Date() >= new Date(this.scheduledFor);
  };

  // Métodos estáticos
  Notification.createSessionNotification = async function(userId, sessionData) {
    return await Notification.create({
      userId,
      type: 'session',
      title: 'Nueva sesión programada',
      message: `Tienes una sesión de ${sessionData.subject} programada para ${sessionData.scheduledStartTime}`,
      relatedEntityType: 'Session',
      relatedEntityId: sessionData.id,
      actionUrl: `/sessions/${sessionData.id}`,
      actionLabel: 'Ver sesión',
      priority: 'high'
    });
  };

  Notification.createPaymentNotification = async function(userId, paymentData) {
    return await Notification.create({
      userId,
      type: 'payment',
      title: 'Pago procesado',
      message: `Tu pago de ${paymentData.currency} ${paymentData.amount} ha sido procesado exitosamente`,
      relatedEntityType: 'Payment',
      relatedEntityId: paymentData.id,
      actionUrl: `/payments/${paymentData.id}`,
      actionLabel: 'Ver recibo',
      priority: 'normal'
    });
  };

  Notification.createMessageNotification = async function(userId, messageData) {
    return await Notification.create({
      userId,
      type: 'message',
      title: 'Nuevo mensaje',
      message: `Tienes un nuevo mensaje de ${messageData.senderName}`,
      relatedEntityType: 'Message',
      relatedEntityId: messageData.id,
      actionUrl: `/messages/${messageData.conversationId}`,
      actionLabel: 'Ver mensaje',
      priority: 'normal'
    });
  };

  // Asociaciones
  Notification.associate = (models) => {
    // Relación N:1 con User
    Notification.belongsTo(models.User, {
      foreignKey: 'userId',
      as: 'user',
      onDelete: 'CASCADE'
    });
  };

  return Notification;
};
