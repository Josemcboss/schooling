const { DataTypes } = require('sequelize');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const tableInfo = await queryInterface.describeTable('sessions');
    if (!tableInfo.location) {
      await queryInterface.addColumn('sessions', 'location', {
        type: DataTypes.STRING(300),
        allowNull: true,
        comment: 'Ubicación física para sesiones presenciales'
      });
      console.log('✅ Column "location" added to sessions table');
    }
  },

  down: async (queryInterface, Sequelize) => {
    const tableInfo = await queryInterface.describeTable('sessions');
    if (tableInfo.location) {
      await queryInterface.removeColumn('sessions', 'location');
    }
  }
};
