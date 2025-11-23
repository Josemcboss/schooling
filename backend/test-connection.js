require('dotenv').config();
const { Client } = require('pg');

console.log('📝 Leyendo configuración del .env...');
console.log('DB_HOST:', process.env.DB_HOST);
console.log('DB_PORT:', process.env.DB_PORT);
console.log('DB_USER:', process.env.DB_USER);
console.log('DB_PASSWORD:', process.env.DB_PASSWORD ? '***' + process.env.DB_PASSWORD.slice(-4) : 'NO DEFINIDA');
console.log('DB_NAME:', process.env.DB_NAME);

// Configuración 1: Con postgres.project
const config1 = {
  user: 'postgres.xdzxrzkwfmbeuobjqlqh',
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT),
  database: process.env.DB_NAME,
  ssl: false
};

// Configuración 2: Solo postgres
const config2 = {
  user: 'postgres',
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT),
  database: process.env.DB_NAME,
  ssl: false
};

async function testConnection(config, name) {
  console.log(`\n🔧 Probando ${name}...`);
  const client = new Client(config);
  
  try {
    await client.connect();
    console.log(`✅ ${name} - Conexión exitosa!`);
    const res = await client.query('SELECT NOW()');
    console.log(`⏰ Hora del servidor:`, res.rows[0].now);
    await client.end();
    return true;
  } catch (err) {
    console.log(`❌ ${name} - Error:`, err.message);
    return false;
  }
}

async function main() {
  console.log('🚀 Iniciando pruebas de conexión a Supabase...\n');
  
  const result1 = await testConnection(config1, 'Config 1: postgres.xdzxrzkwfmbeuobjqlqh');
  const result2 = await testConnection(config2, 'Config 2: postgres');
  
  console.log('\n📊 Resultados:');
  console.log(`Config 1: ${result1 ? '✅ Funciona' : '❌ Falla'}`);
  console.log(`Config 2: ${result2 ? '✅ Funciona' : '❌ Falla'}`);
}

main().catch(console.error);
