const { DataTypes } = require('sequelize');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Create Parents table
    await queryInterface.createTable('Parents', {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      user_id: {
        type: DataTypes.UUID,
        allowNull: false,
        unique: true,
        references: {
          model: 'Users',
          key: 'id'
        },
        onDelete: 'CASCADE'
      },
      children_count: {
        type: DataTypes.INTEGER,
        defaultValue: 0
      },
      createdAt: {
        allowNull: false,
        type: DataTypes.DATE
      },
      updatedAt: {
        allowNull: false,
        type: DataTypes.DATE
      }
    });

    // Add parent_id to Students table
    const tableInfo = await queryInterface.describeTable('Students');
    if (!tableInfo.parent_id) {
      await queryInterface.addColumn('Students', 'parent_id', {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: 'Parents',
          key: 'id'
        },
        onDelete: 'SET NULL'
      });
    }
    
    console.log('✅ Parents table created and parent_id added to Students');
  },

  down: async (queryInterface, Sequelize) => {
    const tableInfo = await queryInterface.describeTable('Students');
    if (tableInfo.parent_id) {
      await queryInterface.removeColumn('Students', 'parent_id');
    }
    await queryInterface.dropTable('Parents');
  }
};
