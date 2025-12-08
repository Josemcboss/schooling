const { sequelize } = require('./src/models');

(async () => {
  try {
    const [results] = await sequelize.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'sessions' 
      AND column_name = 'location'
    `);
    
    if (results.length > 0) {
      console.log('✅ Columna location existe');
    } else {
      console.log('❌ Columna location NO existe');
      console.log('Agregando columna...');
      await sequelize.query(`
        ALTER TABLE sessions 
        ADD COLUMN IF NOT EXISTS location VARCHAR(300)
      `);
      console.log('✅ Columna agregada');
    }
    
    await sequelize.close();
  } catch(e) {
    console.error('Error:', e.message);
    process.exit(1);
  }
})();
