/**
 * Modelo: Conversation
 * Representa una conversación entre dos usuarios (estudiante-tutor)
 */

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Conversation = sequelize.define('Conversation', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    userId1: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    userId2: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    lastMessage: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'Último mensaje para preview'
    },
    lastMessageTime: {
      type: DataTypes.DATE,
      allowNull: true,
      defaultValue: DataTypes.NOW
    },
    lastMessageSenderId: {
      type: DataTypes.UUID,
      allowNull: true
    },
    unreadCount1: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      comment: 'Mensajes no leídos para userId1'
    },
    unreadCount2: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      comment: 'Mensajes no leídos para userId2'
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    createdAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    updatedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    }
  }, {
    tableName: 'conversations',
    timestamps: true,
    indexes: [
      {
        fields: ['userId1', 'userId2'],
        unique: true,
        name: 'unique_conversation_users'
      },
      {
        fields: ['lastMessageTime'],
        name: 'idx_lastMessageTime'
      }
    ]
  });

  // Asociaciones
  Conversation.associate = (models) => {
    Conversation.belongsTo(models.User, {
      foreignKey: 'userId1',
      as: 'user1'
    });

    Conversation.belongsTo(models.User, {
      foreignKey: 'userId2',
      as: 'user2'
    });

    Conversation.hasMany(models.Message, {
      foreignKey: 'conversationId',
      as: 'messages',
      onDelete: 'CASCADE'
    });
  };

  return Conversation;
};
