const db = require('./src/models');

async function checkMessageColumns() {
  try {
    await db.sequelize.authenticate();
    console.log('Connection established.');

    const [results, metadata] = await db.sequelize.query(
      "SELECT column_name FROM information_schema.columns WHERE table_name = 'messages';"
    );
    
    console.log('Columns in messages table:', results.map(r => r.column_name));
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

checkMessageColumns();
