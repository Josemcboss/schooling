module.exports = {
  up: async (queryInterface, Sequelize) => {
    try {
      // Add 'parent' to the enum type in PostgreSQL
      await queryInterface.sequelize.query("ALTER TYPE \"enum_Users_role\" ADD VALUE 'parent';");
      console.log('✅ Added "parent" to enum_Users_role');
    } catch (e) {
      // If it fails, it might be because it already exists or we are not using Postgres
      console.log('⚠️  Could not alter enum type (might already exist or not supported):', e.message);
    }
  },

  down: async (queryInterface, Sequelize) => {
    // Removing value from ENUM is not directly supported in Postgres without dropping and recreating
    console.log('⚠️  Cannot remove value from ENUM type easily');
  }
};
