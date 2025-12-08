const { sequelize } = require('./src/models');

(async () => {
  try {
    await sequelize.query(`UPDATE payments SET created_at = NOW(), updated_at = NOW() WHERE created_at IS NULL`);
    console.log('✅ Fechas actualizadas en pagos');
    
    const [results] = await sequelize.query(`SELECT amount, status, created_at FROM payments WHERE status = 'succeeded'`);
    console.log('Pago verificado:', results[0]);
    
    process.exit(0);
  } catch(e) {
    console.error('Error:', e.message);
    process.exit(1);
  }
})();
