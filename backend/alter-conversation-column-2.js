const db = require('./src/models');

async function updateColumn2() {
  try {
    await db.sequelize.authenticate();
    console.log('Connection established.');

    try {
      // Try to alter userId2 to be nullable
      await db.sequelize.query('ALTER TABLE "conversations" ALTER COLUMN "userId2" DROP NOT NULL;');
      console.log('Altered userId2 to be nullable');
    } catch (e) {
      console.log('Error altering userId2:', e.message);
      try {
         await db.sequelize.query('ALTER TABLE "conversations" ALTER COLUMN "user_id_2" DROP NOT NULL;');
         console.log('Altered user_id_2 to be nullable');
      } catch (e2) {
         console.log('Error altering user_id_2:', e2.message);
      }
    }

    console.log('Update complete.');
    process.exit(0);
  } catch (error) {
    console.error('Fatal error:', error);
    process.exit(1);
  }
}

updateColumn2();
