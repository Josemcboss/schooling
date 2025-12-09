const { Withdrawal, Tutor, User } = require('./src/models');

async function checkWithdrawals() {
  try {
    const withdrawals = await Withdrawal.findAll({
      include: [{
        model: Tutor,
        as: 'tutor',
        include: [{
          model: User,
          as: 'user'
        }]
      }],
      order: [['createdAt', 'DESC']]
    });

    console.log('\n=== WITHDRAWALS EN LA BASE DE DATOS ===\n');
    withdrawals.forEach(w => {
      console.log({
        id: w.id.substring(0, 8),
        tutorEmail: w.tutor?.user?.email || 'N/A',
        amount: `$${w.amount}`,
        status: w.status,
        method: w.method,
        createdAt: w.createdAt.toISOString(),
        processedAt: w.processedAt?.toISOString() || 'N/A'
      });
      console.log('---');
    });

    console.log(`\nTotal: ${withdrawals.length} retiros\n`);
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

checkWithdrawals();
