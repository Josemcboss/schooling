/**
 * Migration: Update ratings table to support bidirectional ratings
 * - Add rater_user_id and rated_user_id fields
 * - Add unique constraint on (session_id, rater_user_id, rated_user_id)
 */

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const { DataTypes } = Sequelize;

    try {
      const tableDescription = await queryInterface.describeTable('ratings');

      // Add rater_user_id if doesn't exist
      if (!tableDescription.rater_user_id) {
        await queryInterface.addColumn('ratings', 'rater_user_id', {
          type: DataTypes.UUID,
          allowNull: true
        });
        console.log('✅ Added rater_user_id column');
        
        // Populate from existing data
        await queryInterface.sequelize.query(`
          UPDATE ratings r
          SET rater_user_id = s.user_id
          FROM students s
          WHERE r.student_id = s.id AND r.rater_user_id IS NULL
        `);
        
        await queryInterface.changeColumn('ratings', 'rater_user_id', {
          type: DataTypes.UUID,
          allowNull: false,
          references: { model: 'users', key: 'id' },
          onDelete: 'CASCADE'
        });
      }

      // Add rated_user_id if doesn't exist
      if (!tableDescription.rated_user_id) {
        await queryInterface.addColumn('ratings', 'rated_user_id', {
          type: DataTypes.UUID,
          allowNull: true
        });
        console.log('✅ Added rated_user_id column');
        
        // Populate from existing data
        await queryInterface.sequelize.query(`
          UPDATE ratings r
          SET rated_user_id = t.user_id
          FROM tutors t
          WHERE r.tutor_id = t.id AND r.rated_user_id IS NULL
        `);
        
        await queryInterface.changeColumn('ratings', 'rated_user_id', {
          type: DataTypes.UUID,
          allowNull: false,
          references: { model: 'users', key: 'id' },
          onDelete: 'CASCADE'
        });
      }

      // Remove old unique constraint on session_id
      try {
        await queryInterface.removeConstraint('ratings', 'ratings_session_id');
        console.log('✅ Removed old session_id unique constraint');
      } catch (err) {
        console.log('⚠️  Old constraint may not exist');
      }

      // Add new unique constraint
      try {
        await queryInterface.addConstraint('ratings', {
          fields: ['session_id', 'rater_user_id', 'rated_user_id'],
          type: 'unique',
          name: 'ratings_session_rater_rated_unique'
        });
        console.log('✅ Added unique constraint');
      } catch (err) {
        console.log('⚠️  Constraint may already exist');
      }

      console.log('✅ Ratings table updated for bidirectional ratings');
    } catch (err) {
      console.error('❌ Migration failed:', err.message);
      throw err;
    }
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeConstraint('ratings', 'ratings_session_rater_rated_unique');
    await queryInterface.removeColumn('ratings', 'rated_user_id');
    await queryInterface.removeColumn('ratings', 'rater_user_id');
  }
};
