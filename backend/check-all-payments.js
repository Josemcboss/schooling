const { sequelize } = require('./src/models');

(async () => {
  try {
    // Ver todos los pagos con succeeded
    const [payments] = await sequelize.query(`
      SELECT id, amount, status, created_at, updated_at 
      FROM payments 
      WHERE status = 'succeeded'
      ORDER BY created_at DESC
    `);
    
    console.log('📊 TODOS LOS PAGOS EXITOSOS:\n');
    payments.forEach((p, i) => {
      console.log(`${i + 1}. ID: ${p.id}`);
      console.log(`   Monto: $${p.amount}`);
      console.log(`   Status: ${p.status}`);
      console.log(`   Created: ${p.created_at}`);
      console.log(`   Updated: ${p.updated_at}\n`);
    });
    
    const total = payments.reduce((sum, p) => sum + parseFloat(p.amount), 0);
    console.log(`💰 TOTAL: $${total.toFixed(2)}`);
    console.log(`📝 Cantidad de pagos: ${payments.length}\n`);
    
    // Verificar rango de fechas para últimos 30 días
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - 30);
    
    console.log(`📅 Rango de últimos 30 días:`);
    console.log(`   Inicio: ${startDate.toISOString()}`);
    console.log(`   Fin: ${endDate.toISOString()}\n`);
    
    const [filteredPayments] = await sequelize.query(`
      SELECT id, amount, created_at
      FROM payments 
      WHERE status = 'succeeded'
        AND created_at >= $1
        AND created_at <= $2
      ORDER BY created_at DESC
    `, {
      bind: [startDate, endDate]
    });
    
    console.log(`🔍 Pagos en los últimos 30 días: ${filteredPayments.length}`);
    filteredPayments.forEach((p, i) => {
      console.log(`${i + 1}. $${p.amount} - ${p.created_at}`);
    });
    
    const filteredTotal = filteredPayments.reduce((sum, p) => sum + parseFloat(p.amount), 0);
    console.log(`\n💵 Total en últimos 30 días: $${filteredTotal.toFixed(2)}`);
    
    await sequelize.close();
    process.exit(0);
  } catch(e) {
    console.error('❌ Error:', e.message);
    process.exit(1);
  }
})();
