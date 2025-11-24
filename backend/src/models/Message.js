const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Message = sequelize.define('Message', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    senderId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'sender_id',
      references: {
        model: 'users',
        key: 'id'
      },
      onDelete: 'CASCADE'
    },
    receiverId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'receiver_id',
      references: {
        model: 'users',
        key: 'id'
      },
      onDelete: 'CASCADE',
      comment: 'Receptor en mensajes directos (null si es de grupo/sesión)'
    },
    sessionId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'session_id',
      references: {
        model: 'sessions',
        key: 'id'
      },
      onDelete: 'CASCADE',
      comment: 'Sesión asociada (para chat de grupo de sesión)'
    },
    conversationId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'conversation_id',
      references: {
        model: 'conversations',
        key: 'id'
      },
      onDelete: 'CASCADE'
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notEmpty: {
          msg: 'El contenido del mensaje es requerido'
        },
        len: {
          args: [1, 5000],
          msg: 'El mensaje debe tener entre 1 y 5000 caracteres'
        }
      }
    },
    messageType: {
      type: DataTypes.ENUM('text', 'image', 'file', 'video', 'audio', 'link', 'system'),
      allowNull: false,
      defaultValue: 'text',
      field: 'message_type',
      validate: {
        isIn: {
          args: [['text', 'image', 'file', 'video', 'audio', 'link', 'system']],
          msg: 'Tipo de mensaje inválido'
        }
      }
    },
    attachments: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: [],
      comment: 'Archivos adjuntos [{name, url, type, size}]'
    },
    metadata: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: {},
      comment: 'Metadata adicional (reply_to, mentions, etc.)'
    },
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
    isEdited: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'is_edited'
    },
    editedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'edited_at'
    },
    isDeleted: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'is_deleted'
    },
    deletedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'deleted_at'
    }
  }, {
    tableName: 'messages',
    timestamps: true,
    underscored: true,
    paranoid: true, // Soft delete
    indexes: [
      {
        fields: ['sender_id']
      },
      {
        fields: ['receiver_id']
      },
      {
        fields: ['session_id']
      },
      {
        fields: ['is_read']
      },
      {
        fields: ['created_at']
      },
      {
        fields: ['message_type']
      }
    ]
  });

  // Métodos de instancia
  Message.prototype.markAsRead = async function() {
    if (!this.isRead) {
      this.isRead = true;
      this.readAt = new Date();
      await this.save();
    }
  };

  Message.prototype.softDelete = async function() {
    this.isDeleted = true;
    this.deletedAt = new Date();
    await this.save();
  };

  Message.prototype.edit = async function(newContent) {
    this.content = newContent;
    this.isEdited = true;
    this.editedAt = new Date();
    await this.save();
  };

  // Asociaciones
  Message.associate = (models) => {
    // Relación N:1 con User (emisor)
    Message.belongsTo(models.User, {
      foreignKey: 'senderId',
      as: 'sender',
      onDelete: 'CASCADE'
    });

    // Relación N:1 con User (receptor)
    Message.belongsTo(models.User, {
      foreignKey: 'receiverId',
      as: 'receiver',
      onDelete: 'CASCADE'
    });

    // Relación N:1 con Session
    Message.belongsTo(models.Session, {
      foreignKey: 'sessionId',
      as: 'session',
      onDelete: 'CASCADE'
    });

    // Relación N:1 con Conversation
    Message.belongsTo(models.Conversation, {
      foreignKey: 'conversationId',
      as: 'conversation',
      onDelete: 'CASCADE'
    });
  };

  return Message;
};
