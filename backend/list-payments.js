const { Payment } = require('./src/models');

(async () => {
  try {
    const allPayments = await Payment.findAll({
      attributes: ['id', 'amount', 'status', 'created_at'],
      order: [['created_at', 'DESC']],
      limit: 20
    });

    console.log('=== ÚLTIMOS 20 PAGOS ===\n');
    allPayments.forEach((p, i) => {
      const date = p.created_at ? new Date(p.created_at).toLocaleDateString() : 'N/A';
      console.log(`${i+1}. $${p.amount} - Status: ${p.status} - Fecha: ${date}`);
    });

    const total = await Payment.count();
    console.log(`\nTotal de pagos en BD: ${total}`);

    process.exit(0);
  } catch(e) {
    console.error('Error:', e.message);
    process.exit(1);
  }
})();
