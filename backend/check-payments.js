const { Payment } = require('./src/models');
const Sequelize = require('sequelize');

(async () => {
  try {
    const total = await Payment.findOne({
      attributes: [[Sequelize.fn('SUM', Sequelize.col('amount')), 'total']],
      where: { status: 'succeeded' },
      raw: true
    });

    console.log('Ingresos totales (succeeded):', total.total || 0);

    const allPayments = await Payment.findAll({
      attributes: [
        'status',
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'count'],
        [Sequelize.fn('SUM', Sequelize.col('amount')), 'total']
      ],
      group: ['status'],
      raw: true
    });

    console.log('\nPagos por estado:');
    allPayments.forEach(p => {
      console.log(`  ${p.status}: ${p.count} pagos, $${p.total || 0}`);
    });

    process.exit(0);
  } catch(e) {
    console.error('Error:', e.message);
    process.exit(1);
  }
})();
