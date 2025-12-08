const { sequelize } = require('./src/models');

(async () => {
  try {
    // Ver el pago actual
    const [before] = await sequelize.query('SELECT id, amount, status, created_at, updated_at FROM payments WHERE status = $1', {
      bind: ['succeeded']
    });
    console.log('ANTES:', before[0]);
    
    // Actualizar con NOW()
    await sequelize.query('UPDATE payments SET created_at = NOW(), updated_at = NOW() WHERE created_at IS NULL');
    console.log('\n✅ Actualizado');
    
    // Verificar después
    const [after] = await sequelize.query('SELECT id, amount, status, created_at, updated_at FROM payments WHERE status = $1', {
      bind: ['succeeded']
    });
    console.log('\nDESPUÉS:', after[0]);
    
    await sequelize.close();
    process.exit(0);
  } catch(e) {
    console.error('Error:', e.message);
    process.exit(1);
  }
})();
