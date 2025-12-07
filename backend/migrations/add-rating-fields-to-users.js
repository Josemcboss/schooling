/**
 * Migration: Add averageRating and totalRatings to users table
 */

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const { DataTypes } = Sequelize;
    
    // Check if columns already exist
    const tableDescription = await queryInterface.describeTable('users');
    
    if (!tableDescription.average_rating) {
      await queryInterface.addColumn('users', 'average_rating', {
        type: DataTypes.DECIMAL(3, 2),
        allowNull: true,
        defaultValue: 0
      });
    }
    
    if (!tableDescription.total_ratings) {
      await queryInterface.addColumn('users', 'total_ratings', {
        type: DataTypes.INTEGER,
        allowNull: true,
        defaultValue: 0
      });
    }
    
    console.log('✅ Rating fields added to users table');
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('users', 'average_rating');
    await queryInterface.removeColumn('users', 'total_ratings');
  }
};
