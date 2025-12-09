const { Payment, Session, Student, Tutor, User } = require('./src/models');

async function checkPayments() {
  try {
    const payments = await Payment.findAll({
      include: [
        { 
          model: Session, 
          as: 'session',
          include: [
            { model: Student, as: 'student', include: [{ model: User, as: 'user' }] },
            { model: Tutor, as: 'tutor', include: [{ model: User, as: 'user' }] }
          ]
        },
        { model: Student, as: 'student', include: [{ model: User, as: 'user' }] },
        { model: Tutor, as: 'tutor', include: [{ model: User, as: 'user' }] }
      ],
      order: [['createdAt', 'DESC']]
    });

    console.log('\n=== ANÁLISIS DE PAGOS ===\n');
    console.log(`Total de pagos: ${payments.length}\n`);

    const issues = [];
    
    payments.forEach((p, idx) => {
      console.log(`\n--- Pago #${idx + 1} ---`);
      console.log(`ID: ${p.id.substring(0, 8)}...`);
      console.log(`Status: ${p.status}`);
      console.log(`Monto: $${parseFloat(p.amount).toFixed(2)}`);
      console.log(`Comisión Plataforma: $${parseFloat(p.platformFee).toFixed(2)}`);
      console.log(`Ganancia Tutor: $${parseFloat(p.tutorEarnings).toFixed(2)}`);
      
      // Verificar que la suma sea correcta
      const expectedTotal = parseFloat(p.platformFee) + parseFloat(p.tutorEarnings);
      const actualTotal = parseFloat(p.amount);
      const diff = Math.abs(expectedTotal - actualTotal);
      
      if (diff > 0.01) {
        const issue = `⚠️  ERROR: Monto no coincide. Expected: $${expectedTotal.toFixed(2)}, Actual: $${actualTotal.toFixed(2)}`;
        console.log(issue);
        issues.push(`Pago ${p.id.substring(0, 8)}: ${issue}`);
      } else {
        console.log('✅ Cálculo correcto');
      }
      
      // Verificar que tenga estudiante
      const studentName = p.student?.user ? 
        `${p.student.user.firstName} ${p.student.user.lastName}` : 
        (p.session?.student?.user ? 
          `${p.session.student.user.firstName} ${p.session.student.user.lastName}` : 
          'NO DISPONIBLE');
      
      console.log(`Estudiante: ${studentName}`);
      if (studentName === 'NO DISPONIBLE') {
        const issue = '⚠️  ERROR: No se encuentra información del estudiante';
        console.log(issue);
        issues.push(`Pago ${p.id.substring(0, 8)}: ${issue}`);
      }
      
      // Verificar que tenga tutor
      const tutorName = p.tutor?.user ? 
        `${p.tutor.user.firstName} ${p.tutor.user.lastName}` : 
        (p.session?.tutor?.user ? 
          `${p.session.tutor.user.firstName} ${p.session.tutor.user.lastName}` : 
          'NO DISPONIBLE');
      
      console.log(`Tutor: ${tutorName}`);
      if (tutorName === 'NO DISPONIBLE') {
        const issue = '⚠️  ERROR: No se encuentra información del tutor';
        console.log(issue);
        issues.push(`Pago ${p.id.substring(0, 8)}: ${issue}`);
      }
      
      console.log(`Fecha: ${p.createdAt.toISOString()}`);
      console.log(`Stripe Payment Intent: ${p.stripePaymentIntentId || 'N/A'}`);
    });

    console.log('\n\n=== RESUMEN ===\n');
    
    if (issues.length === 0) {
      console.log('✅ No se encontraron errores en los pagos\n');
    } else {
      console.log(`⚠️  Se encontraron ${issues.length} problemas:\n`);
      issues.forEach((issue, idx) => {
        console.log(`${idx + 1}. ${issue}`);
      });
      console.log('');
    }

    // Estadísticas por status
    const statusCounts = {};
    payments.forEach(p => {
      statusCounts[p.status] = (statusCounts[p.status] || 0) + 1;
    });
    
    console.log('Pagos por estado:');
    Object.entries(statusCounts).forEach(([status, count]) => {
      console.log(`  ${status}: ${count}`);
    });
    
    // Totales
    const succeededPayments = payments.filter(p => p.status === 'succeeded');
    const totalAmount = succeededPayments.reduce((sum, p) => sum + parseFloat(p.amount), 0);
    const totalFees = succeededPayments.reduce((sum, p) => sum + parseFloat(p.platformFee), 0);
    const totalEarnings = succeededPayments.reduce((sum, p) => sum + parseFloat(p.tutorEarnings), 0);
    
    console.log('\nTotales (solo pagos succeeded):');
    console.log(`  Total recibido: $${totalAmount.toFixed(2)}`);
    console.log(`  Total comisiones: $${totalFees.toFixed(2)}`);
    console.log(`  Total ganancias tutores: $${totalEarnings.toFixed(2)}`);
    console.log('');

    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

checkPayments();
