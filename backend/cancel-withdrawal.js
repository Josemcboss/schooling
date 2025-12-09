const { Withdrawal } = require('./src/models');

async function cancelWithdrawal() {
  try {
    // Buscar TODOS los retiros completados
    const withdrawals = await Withdrawal.findAll({
      where: {
        status: 'completed'
      }
    });

    if (withdrawals.length === 0) {
      console.log('❌ No se encontraron retiros completados');
      process.exit(1);
    }

    console.log(`\n📝 Se encontraron ${withdrawals.length} retiros completados:\n`);
    
    for (const withdrawal of withdrawals) {
      console.log(`  - ID: ${withdrawal.id.substring(0, 8)}... | Monto: $${withdrawal.amount} | Status: ${withdrawal.status}`);
      console.log(`    Cambiando status a 'cancelled'...`);
      
      await withdrawal.update({ status: 'cancelled' });
      
      console.log(`    ✅ Cancelado\n`);
    }

    console.log('✅ Todos los retiros completados han sido cancelados\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

cancelWithdrawal();
