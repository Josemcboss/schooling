const { DataTypes } = require('sequelize');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('bank_accounts', {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      tutor_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'tutors',
          key: 'id'
        },
        onDelete: 'CASCADE'
      },
      bank_name: {
        type: DataTypes.STRING(100),
        allowNull: false
      },
      account_type: {
        type: DataTypes.ENUM('corriente', 'ahorros'),
        allowNull: false
      },
      account_number: {
        type: DataTypes.STRING(50),
        allowNull: false
      },
      document_type: {
        type: DataTypes.ENUM('cedula', 'pasaporte'),
        allowNull: false
      },
      document_number: {
        type: DataTypes.STRING(50),
        allowNull: false
      },
      beneficiary_email: {
        type: DataTypes.STRING(255),
        allowNull: false
      },
      is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
      },
      is_primary: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
      },
      created_at: {
        allowNull: false,
        type: DataTypes.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updated_at: {
        allowNull: false,
        type: DataTypes.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      }
    });

    // Crear índices
    await queryInterface.addIndex('bank_accounts', ['tutor_id']);
    await queryInterface.addIndex('bank_accounts', ['is_active']);
    await queryInterface.addIndex('bank_accounts', ['tutor_id', 'is_primary']);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('bank_accounts');
  }
};
