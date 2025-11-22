/**
 * Migration: Add session_summary column to sessions table
 * Run this with: node migrations/add-session-summary.js
 */

require('dotenv').config();
const { Sequelize } = require('sequelize');

// Create connection
const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',
    logging: false,
    dialectOptions: {
      ssl: process.env.DB_HOST && process.env.DB_HOST.includes('supabase') ? {
        require: true,
        rejectUnauthorized: false
      } : false
    }
  }
);

async function runMigration() {
  try {
    console.log('🔄 Conectando a la base de datos...');
    await sequelize.authenticate();
    console.log('✅ Conexión exitosa');

    console.log('🔄 Verificando si la columna ya existe...');
    const [results] = await sequelize.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name='sessions' AND column_name='session_summary';
    `);

    if (results.length > 0) {
      console.log('ℹ️  La columna session_summary ya existe');
      await sequelize.close();
      return;
    }

    console.log('🔄 Agregando columna session_summary...');
    await sequelize.query(`
      ALTER TABLE sessions 
      ADD COLUMN IF NOT EXISTS session_summary TEXT;
    `);

    console.log('✅ Columna session_summary agregada exitosamente');
    
    // Verify
    const [verify] = await sequelize.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name='sessions' AND column_name='session_summary';
    `);
    
    console.log('✅ Verificación:', verify);
    
    await sequelize.close();
    console.log('✅ Migración completada');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error en la migración:', error.message);
    console.error(error);
    await sequelize.close();
    process.exit(1);
  }
}

runMigration();
