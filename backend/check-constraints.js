const { sequelize } = require('./src/models');

(async () => {
  try {
    console.log('🔍 Listando constraints en tabla ratings...\n');
    
    const [results] = await sequelize.query(`
      SELECT conname, contype, pg_get_constraintdef(oid) as definition 
      FROM pg_constraint 
      WHERE conrelid = 'ratings'::regclass
    `);
    
    console.log('Constraints encontrados:');
    results.forEach(c => {
      console.log(`\n  Nombre: ${c.conname}`);
      console.log(`  Tipo: ${c.contype}`);
      console.log(`  Definición: ${c.definition}`);
    });
    
    console.log('\n📋 Total constraints:', results.length);
    
    // Ahora eliminar el constraint problemático
    console.log('\n🔥 Eliminando constraint ratings_session_id...');
    await sequelize.query(`ALTER TABLE ratings DROP CONSTRAINT IF EXISTS ratings_session_id`);
    console.log('✅ Constraint eliminado');
    
    // Crear el índice compuesto
    console.log('\n➕ Creando índice compuesto único (session_id, rater_user_id)...');
    await sequelize.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS ratings_session_rater_unique 
      ON ratings(session_id, rater_user_id)
    `);
    console.log('✅ Índice compuesto creado');
    
    // Verificar cambios
    console.log('\n🔍 Verificando cambios...');
    const [newResults] = await sequelize.query(`
      SELECT conname, contype 
      FROM pg_constraint 
      WHERE conrelid = 'ratings'::regclass
    `);
    
    console.log('\nConstraints después de los cambios:');
    newResults.forEach(c => {
      console.log(`  - ${c.conname} (${c.contype})`);
    });
    
    await sequelize.close();
    console.log('\n✅ Completado exitosamente');
    process.exit(0);
  } catch(e) {
    console.error('❌ Error:', e.message);
    await sequelize.close();
    process.exit(1);
  }
})();
