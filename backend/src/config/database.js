require('dotenv').config();

// Configuración para Supabase con Session Pooler
const useSSL = process.env.DB_SSL === 'require' || process.env.DB_SSL === 'true';

const baseConfig = {
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'schooling_db',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 5432,
  dialect: 'postgres',
  dialectOptions: useSSL ? {
    ssl: {
      require: true,
      rejectUnauthorized: false
    },
    connectTimeout: 60000
  } : {
    connectTimeout: 60000
  },
  native: false,
  // Configuración optimizada para pgBouncer (Session Pooler)
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000,
    evict: 5000
  }
};

module.exports = {
  development: {
    ...baseConfig,
    logging: false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000,
      evict: 5000
    }
  },
  test: {
    username: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_NAME_TEST || 'schooling_db_test',
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',
    logging: false
  },
  production: {
    ...baseConfig,
    logging: false,
    pool: {
      max: 5,
      min: 1,
      acquire: 60000,
      idle: 5000,
      evict: 5000
    }
  },
  // Configuración para Supabase (desarrollo y producción)
  supabase: {
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || 'postgres',
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',
    logging: console.log,
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false
      }
    },
    pool: {
      max: 10,
      min: 2,
      acquire: 30000,
      idle: 10000
    }
  }
};
