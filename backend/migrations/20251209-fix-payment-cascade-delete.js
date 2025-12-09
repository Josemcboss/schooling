module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Eliminar la constraint existente de foreign key con CASCADE
    await queryInterface.sequelize.query(`
      ALTER TABLE payments 
      DROP CONSTRAINT IF EXISTS payments_session_id_fkey;
    `);

    // Modificar la columna para permitir NULL
    await queryInterface.changeColumn('payments', 'session_id', {
      type: Sequelize.UUID,
      allowNull: true,
      references: {
        model: 'sessions',
        key: 'id'
      },
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE'
    });

    console.log('✅ Payment cascade delete fixed - payments will be preserved when sessions are deleted');
  },

  down: async (queryInterface, Sequelize) => {
    // Revertir: eliminar la constraint actual
    await queryInterface.sequelize.query(`
      ALTER TABLE payments 
      DROP CONSTRAINT IF EXISTS payments_session_id_fkey;
    `);

    // Restaurar la constraint original con CASCADE DELETE
    await queryInterface.changeColumn('payments', 'session_id', {
      type: Sequelize.UUID,
      allowNull: false,
      references: {
        model: 'sessions',
        key: 'id'
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE'
    });

    console.log('⚠️ Reverted to CASCADE delete - payments will be deleted with sessions');
  }
};
