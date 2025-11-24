const db = require('./src/models');

async function updateTable() {
  try {
    await db.sequelize.authenticate();
    console.log('Connection established.');

    const queryInterface = db.sequelize.getQueryInterface();
    
    // Add session_id
    try {
      await queryInterface.addColumn('conversations', 'session_id', {
        type: db.Sequelize.UUID,
        allowNull: true,
        references: { model: 'sessions', key: 'id' }
      });
      console.log('Added session_id');
    } catch (e) { console.log('session_id error:', e.message); }

    // Add student_user_id
    try {
      await queryInterface.addColumn('conversations', 'student_user_id', {
        type: db.Sequelize.UUID,
        allowNull: true,
        references: { model: 'users', key: 'id' }
      });
      console.log('Added student_user_id');
    } catch (e) { console.log('student_user_id error:', e.message); }

    // Add tutor_user_id
    try {
      await queryInterface.addColumn('conversations', 'tutor_user_id', {
        type: db.Sequelize.UUID,
        allowNull: true,
        references: { model: 'users', key: 'id' }
      });
      console.log('Added tutor_user_id');
    } catch (e) { console.log('tutor_user_id error:', e.message); }

    // Add subject
    try {
      await queryInterface.addColumn('conversations', 'subject', {
        type: db.Sequelize.STRING,
        allowNull: true
      });
      console.log('Added subject');
    } catch (e) { console.log('subject error:', e.message); }

    // Add status
    try {
      await queryInterface.addColumn('conversations', 'status', {
        type: db.Sequelize.STRING,
        defaultValue: 'active'
      });
      console.log('Added status');
    } catch (e) { console.log('status error:', e.message); }

    console.log('Update complete.');
    process.exit(0);
  } catch (error) {
    console.error('Fatal error:', error);
    process.exit(1);
  }
}

updateTable();
