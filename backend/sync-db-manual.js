const db = require('./src/models');

async function syncDatabase() {
  try {
    console.log('Syncing database...');
    await db.sequelize.authenticate();
    console.log('Connection established.');
    
    // Sync with alter: true to update tables without dropping them
    await db.sequelize.sync({ alter: true });
    
    console.log('Database synced successfully.');
    process.exit(0);
  } catch (error) {
    console.error('Error syncing database:', error);
    process.exit(1);
  }
}

syncDatabase();
