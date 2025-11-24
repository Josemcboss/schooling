const db = require('./src/models');

async function updateColumn() {
  try {
    await db.sequelize.authenticate();
    console.log('Connection established.');

    try {
      // Try to alter userId1 to be nullable
      // In Postgres: ALTER TABLE "conversations" ALTER COLUMN "userId1" DROP NOT NULL;
      await db.sequelize.query('ALTER TABLE "conversations" ALTER COLUMN "userId1" DROP NOT NULL;');
      console.log('Altered userId1 to be nullable');
    } catch (e) {
      console.log('Error altering userId1 (maybe it is user_id_1?):', e.message);
      try {
         await db.sequelize.query('ALTER TABLE "conversations" ALTER COLUMN "user_id_1" DROP NOT NULL;');
         console.log('Altered user_id_1 to be nullable');
      } catch (e2) {
         console.log('Error altering user_id_1:', e2.message);
      }
    }

    console.log('Update complete.');
    process.exit(0);
  } catch (error) {
    console.error('Fatal error:', error);
    process.exit(1);
  }
}

updateColumn();
