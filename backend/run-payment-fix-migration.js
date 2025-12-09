require('dotenv').config({ path: require('path').join(__dirname, '.env') });
const config = require('./src/config/database');
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(config.development);

(async () => {
  try {
    console.log('🔧 Aplicando migración: Fix Payment CASCADE DELETE\n');
    
    // Eliminar la constraint existente de foreign key con CASCADE
    console.log('1. Eliminando constraint antigua...');
    await sequelize.query(`
      ALTER TABLE payments 
      DROP CONSTRAINT IF EXISTS payments_session_id_fkey;
    `);
    console.log('   ✅ Constraint eliminada\n');

    // Agregar nueva constraint con SET NULL
    console.log('2. Agregando nueva constraint con SET NULL...');
    await sequelize.query(`
      ALTER TABLE payments
      ADD CONSTRAINT payments_session_id_fkey
      FOREIGN KEY (session_id)
      REFERENCES sessions(id)
      ON DELETE SET NULL
      ON UPDATE CASCADE;
    `);
    console.log('   ✅ Nueva constraint agregada\n');

    // Modificar la columna para permitir NULL
    console.log('3. Modificando columna para permitir NULL...');
    await sequelize.query(`
      ALTER TABLE payments 
      ALTER COLUMN session_id DROP NOT NULL;
    `);
    console.log('   ✅ Columna modificada\n');

    console.log('✅ Migración completada exitosamente!');
    console.log('\n📋 Resultado:');
    console.log('   - Los pagos ahora se preservarán incluso si la sesión se elimina');
    console.log('   - session_id se establecerá a NULL en lugar de eliminar el pago');
    console.log('   - Esto protege los registros financieros permanentemente\n');

    await sequelize.close();
    process.exit(0);
  } catch (e) {
    console.error('❌ Error ejecutando migración:', e.message);
    console.error(e);
    process.exit(1);
  }
})();
