const { sequelize } = require('./src/models');

(async () => {
  try {
    console.log('🔍 Listando ÍNDICES en tabla ratings...\n');
    
    const [indexes] = await sequelize.query(`
      SELECT indexname, indexdef 
      FROM pg_indexes 
      WHERE tablename = 'ratings'
    `);
    
    console.log('Índices encontrados:');
    indexes.forEach(idx => {
      console.log(`\n  Nombre: ${idx.indexname}`);
      console.log(`  Definición: ${idx.indexdef}`);
    });
    
    console.log('\n📋 Total índices:', indexes.length);
    
    // Buscar específicamente el índice ratings_session_id
    const problematico = indexes.find(i => i.indexname === 'ratings_session_id');
    if (problematico) {
      console.log('\n🎯 Índice problemático encontrado!');
      console.log('   Definición:', problematico.indexdef);
      
      // Eliminar el índice
      console.log('\n🔥 Eliminando índice UNIQUE ratings_session_id...');
      await sequelize.query(`DROP INDEX IF EXISTS ratings_session_id`);
      console.log('✅ Índice eliminado');
      
      // Crear el nuevo índice compuesto
      console.log('\n➕ Creando índice compuesto único (session_id, rater_user_id)...');
      await sequelize.query(`
        CREATE UNIQUE INDEX IF NOT EXISTS ratings_session_rater_unique 
        ON ratings(session_id, rater_user_id)
      `);
      console.log('✅ Índice compuesto creado');
      
      // Verificar cambios
      console.log('\n🔍 Verificando índices finales...');
      const [newIndexes] = await sequelize.query(`
        SELECT indexname 
        FROM pg_indexes 
        WHERE tablename = 'ratings'
      `);
      
      console.log('\nÍndices después de los cambios:');
      newIndexes.forEach(i => console.log(`  - ${i.indexname}`));
      
    } else {
      console.log('\n⚠️  No se encontró el índice ratings_session_id');
    }
    
    await sequelize.close();
    console.log('\n✅ Completado');
    process.exit(0);
  } catch(e) {
    console.error('❌ Error:', e.message);
    console.error(e);
    await sequelize.close();
    process.exit(1);
  }
})();
