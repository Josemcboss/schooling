const { sequelize } = require('./src/models');

(async () => {
  try {
    // Simular las fechas que el frontend envía
    const startDate = '2025-11-08';
    const endDate = '2025-12-08';
    
    const start = new Date(startDate + 'T00:00:00.000Z');
    const end = new Date(endDate + 'T23:59:59.999Z');
    
    console.log('Rango de fechas:', { start, end });
    
    // Verificar el pago
    const [payment] = await sequelize.query('SELECT id, amount, status, created_at FROM payments WHERE status = $1', {
      bind: ['succeeded']
    });
    
    console.log('\nPago actual:', payment[0]);
    
    // Hacer la consulta como en el endpoint
    const [result] = await sequelize.query(
      `SELECT SUM(amount) as total 
       FROM payments 
       WHERE status = $1 
       AND created_at >= $2 
       AND created_at <= $3`,
      {
        bind: ['succeeded', start, end]
      }
    );
    
    console.log('\nResultado de la query:', result[0]);
    
    await sequelize.close();
    process.exit(0);
  } catch(e) {
    console.error('Error:', e.message);
    process.exit(1);
  }
})();
