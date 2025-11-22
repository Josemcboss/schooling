const { Sequelize } = require('sequelize');
const config = require('../config/database');
const fs = require('fs');
const path = require('path');

const env = process.env.NODE_ENV || 'development';
const dbConfig = config[env];

// Inicializar Sequelize
const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  {
    host: dbConfig.host,
    port: dbConfig.port,
    dialect: dbConfig.dialect,
    logging: dbConfig.logging,
    pool: dbConfig.pool,
    dialectOptions: dbConfig.dialectOptions || {},
    define: {
      charset: 'utf8mb4',
      collate: 'utf8mb4_unicode_ci'
    }
  }
);

const db = {};

// Cargar todos los modelos automáticamente
fs.readdirSync(__dirname)
  .filter(file => {
    return (
      file.indexOf('.') !== 0 &&
      file !== 'index.js' &&
      file.slice(-3) === '.js'
    );
  })
  .forEach(file => {
    const model = require(path.join(__dirname, file))(sequelize);
    db[model.name] = model;
  });

// Ejecutar asociaciones
Object.keys(db).forEach(modelName => {
  if (db[modelName].associate) {
    db[modelName].associate(db);
  }
});

db.sequelize = sequelize;
db.Sequelize = Sequelize;

// Función para sincronizar la base de datos
db.sync = async (options = {}) => {
  try {
    // Usar opciones conservadoras para evitar problemas de sintaxis SQL
    const syncOptions = {
      alter: false,
      force: false,
      ...options
    };
    await sequelize.sync(syncOptions);
    console.log('✅ Database synchronized successfully');
    console.log(`📊 Models loaded: ${Object.keys(db).filter(key => key !== 'sequelize' && key !== 'Sequelize').join(', ')}`);
  } catch (error) {
    console.error('❌ Error synchronizing database:', error);
    throw error;
  }
};

// Función para verificar conexión
db.testConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully');
    console.log(`📊 Database: ${dbConfig.database}@${dbConfig.host}:${dbConfig.port}`);
    return true;
  } catch (error) {
    console.error('❌ Unable to connect to the database:', error);
    return false;
  }
};

// Función para crear extensiones de PostgreSQL
db.createExtensions = async () => {
  try {
    // Crear extensión para UUID (si no existe)
    await sequelize.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp";');
    console.log('✅ PostgreSQL extensions created successfully');
  } catch (error) {
    console.warn('⚠️  Could not create extensions:', error.message);
  }
};

// Función para ejecutar migraciones de schema
db.runMigrations = async () => {
  try {
    // Run standalone migrations
    const migrationsPath = path.join(__dirname, '../../migrations');
    if (fs.existsSync(migrationsPath)) {
      const migrationFiles = fs.readdirSync(migrationsPath).filter(file => file.endsWith('.js'));
      
      for (const file of migrationFiles) {
        console.log(`Running migration: ${file}`);
        const migration = require(path.join(migrationsPath, file));
        if (migration.up) {
          await migration.up(sequelize.getQueryInterface(), Sequelize);
        }
      }
    }

    // Check if session_summary column exists (Legacy check, kept for safety)
    const [results] = await sequelize.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name='sessions' AND column_name='session_summary';
    `);

    if (results.length === 0) {
      console.log('🔄 Running migration: Add session_summary column...');
      await sequelize.query(`
        ALTER TABLE sessions 
        ADD COLUMN session_summary TEXT;
      `);
      console.log('✅ Migration completed: session_summary column added');
    }
  } catch (error) {
    console.error('⚠️  Migration error:', error.message);
    throw error;
  }
};

// Función para ejecutar migraciones iniciales
db.initialize = async (options = {}) => {
  try {
    console.log('🔄 Initializing database...');
    
    // Verificar conexión
    const connected = await db.testConnection();
    if (!connected) {
      throw new Error('Database connection failed');
    }

    // Crear extensiones
    await db.createExtensions();

    // Sincronizar modelos
    await db.sync(options);

    console.log('✅ Database initialized successfully');
    return true;
  } catch (error) {
    console.error('❌ Error initializing database:', error);
    throw error;
  }
};

// Función para cerrar conexión
db.close = async () => {
  try {
    await sequelize.close();
    console.log('✅ Database connection closed');
  } catch (error) {
    console.error('❌ Error closing database connection:', error);
    throw error;
  }
};

// Exportar modelos individualmente para facilitar imports
module.exports = db;

// También exportar cada modelo
module.exports.User = db.User;
module.exports.Student = db.Student;
module.exports.Tutor = db.Tutor;
module.exports.Session = db.Session;
module.exports.Payment = db.Payment;
module.exports.Message = db.Message;
module.exports.Assignment = db.Assignment;
module.exports.Rating = db.Rating;
module.exports.Report = db.Report;
module.exports.Notification = db.Notification;
