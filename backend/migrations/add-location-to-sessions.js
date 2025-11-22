const { DataTypes } = require('sequelize');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const tableInfo = await queryInterface.describeTable('Sessions');
    if (!tableInfo.location) {
      await queryInterface.addColumn('Sessions', 'location', {
        type: DataTypes.STRING(300),
        allowNull: true,
        comment: 'Ubicación física para sesiones presenciales'
      });
      console.log('✅ Column "location" added to Sessions table');
    }
  },

  down: async (queryInterface, Sequelize) => {
    const tableInfo = await queryInterface.describeTable('Sessions');
    if (tableInfo.location) {
      await queryInterface.removeColumn('Sessions', 'location');
    }
  }
};
