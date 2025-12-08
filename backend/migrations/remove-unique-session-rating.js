/**
 * Migration: Remove unique constraint on ratings.session_id
 * Permite múltiples calificaciones por sesión (tutor->estudiante y estudiante->tutor)
 */

module.exports = {
  async up(queryInterface, Sequelize) {
    try {
      // Eliminar el constraint UNIQUE en session_id
      await queryInterface.removeConstraint('ratings', 'ratings_session_id');
      console.log('✅ Removed unique constraint on ratings.session_id');
      
      // Crear un índice compuesto único en (session_id, rater_user_id)
      // Esto permite múltiples ratings por sesión pero evita que el mismo usuario califique dos veces
      await queryInterface.addIndex('ratings', ['session_id', 'rater_user_id'], {
        unique: true,
        name: 'ratings_session_rater_unique'
      });
      console.log('✅ Added unique index on (session_id, rater_user_id)');
    } catch (error) {
      console.error('Migration error:', error.message);
      throw error;
    }
  },

  async down(queryInterface, Sequelize) {
    try {
      // Revertir: eliminar el índice compuesto
      await queryInterface.removeIndex('ratings', 'ratings_session_rater_unique');
      
      // Restaurar el constraint único original en session_id
      await queryInterface.addConstraint('ratings', {
        fields: ['session_id'],
        type: 'unique',
        name: 'ratings_session_id'
      });
    } catch (error) {
      console.error('Rollback error:', error.message);
      throw error;
    }
  }
};
