const { sequelize } = require('./src/models');

(async () => {
  try {
    const startDate = '2025-11-08';
    const endDate = '2025-12-08';
    
    // Simulando la lógica del endpoint actualizado
    const start = new Date(startDate + 'T00:00:00.000Z');
    const end = new Date(endDate);
    end.setDate(end.getDate() + 1);
    end.setHours(23, 59, 59, 999);
    
    console.log('📅 Rango de búsqueda:');
    console.log(`   Start: ${start.toISOString()} (${start})`);
    console.log(`   End: ${end.toISOString()} (${end})\n`);
    
    const [payments] = await sequelize.query(`
      SELECT id, amount, status, created_at
      FROM payments 
      WHERE status = 'succeeded'
        AND created_at >= $1
        AND created_at <= $2
      ORDER BY created_at DESC
    `, {
      bind: [start, end]
    });
    
    console.log(`✅ Pagos encontrados: ${payments.length}\n`);
    payments.forEach((p, i) => {
      console.log(`${i + 1}. $${p.amount} - ${p.created_at}`);
    });
    
    const total = payments.reduce((sum, p) => sum + parseFloat(p.amount), 0);
    console.log(`\n💰 TOTAL: $${total.toFixed(2)}`);
    
    await sequelize.close();
    process.exit(0);
  } catch(e) {
    console.error('❌ Error:', e.message);
    process.exit(1);
  }
})();
