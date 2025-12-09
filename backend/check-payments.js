const { Payment } = require('./src/models');
const Sequelize = require('sequelize');

(async () => {
  try {
    // Get all succeeded payments with details
    const payments = await Payment.findAll({
      where: { 
        tutorId: '40a50adf-a507-4f7f-ad92-6d5a31dd0555',
        status: 'succeeded' 
      },
      attributes: ['id', 'sessionId', 'amount', 'tutorEarnings', 'platformFee', 'status', 'paidAt'],
      raw: true
    });

    console.log('=== PAGOS EXITOSOS DEL TUTOR ===');
    console.log(`Total de pagos: ${payments.length}\n`);
    
    let totalAmount = 0;
    let totalTutorEarnings = 0;
    
    payments.forEach((p, i) => {
      console.log(`Pago ${i + 1}:`);
      console.log(`  ID: ${p.id}`);
      console.log(`  Session: ${p.sessionId}`);
      console.log(`  Amount: ${p.amount} (¿centavos o dólares?)`);
      console.log(`  Tutor Earnings: ${p.tutorEarnings}`);
      console.log(`  Platform Fee: ${p.platformFee}`);
      console.log(`  Paid At: ${p.paidAt}`);
      console.log('');
      
      totalAmount += parseFloat(p.amount || 0);
      totalTutorEarnings += parseFloat(p.tutorEarnings || 0);
    });
    
    console.log('=== TOTALES ===');
    console.log(`Suma total amount: ${totalAmount}`);
    console.log(`Suma total tutorEarnings: ${totalTutorEarnings}`);
    console.log('');
    console.log('Si son CENTAVOS:');
    console.log(`  Total: $${(totalAmount / 100).toFixed(2)}`);
    console.log(`  Tutor: $${(totalTutorEarnings / 100).toFixed(2)}`);
    console.log('');
    console.log('Si son DÓLARES:');
    console.log(`  Total: $${totalAmount.toFixed(2)}`);
    console.log(`  Tutor: $${totalTutorEarnings.toFixed(2)}`);

    process.exit(0);
  } catch(e) {
    console.error('Error:', e.message);
    process.exit(1);
  }
})();
