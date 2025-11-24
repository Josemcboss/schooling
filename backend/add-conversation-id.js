const db = require('./src/models');

async function addConversationId() {
  try {
    await db.sequelize.authenticate();
    console.log('Connection established.');

    const queryInterface = db.sequelize.getQueryInterface();
    
    try {
      await queryInterface.addColumn('messages', 'conversation_id', {
        type: db.Sequelize.UUID,
        allowNull: true,
        references: { model: 'conversations', key: 'id' },
        onDelete: 'CASCADE'
      });
      console.log('Added conversation_id to messages');
    } catch (e) { console.log('conversation_id error:', e.message); }

    console.log('Update complete.');
    process.exit(0);
  } catch (error) {
    console.error('Fatal error:', error);
    process.exit(1);
  }
}

addConversationId();
