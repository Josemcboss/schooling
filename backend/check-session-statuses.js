const { Session, Student, Tutor, User } = require('./src/models');

async function checkSessionStatuses() {
  try {
    const sessions = await Session.findAll({
      include: [
        { model: Student, as: 'student', include: [{ model: User, as: 'user' }] },
        { model: Tutor, as: 'tutor', include: [{ model: User, as: 'user' }] }
      ],
      order: [['scheduledStartTime', 'DESC']],
      limit: 20
    });

    console.log('\n=== ESTADOS DE SESIONES ===\n');
    console.log(`Total de sesiones: ${sessions.length}\n`);

    const statusCounts = {};
    
    sessions.forEach((s, idx) => {
      console.log(`\n--- Sesión #${idx + 1} ---`);
      console.log(`ID: ${s.id.substring(0, 8)}...`);
      console.log(`Status: ${s.status}`);
      console.log(`Subject: ${s.subject || 'N/A'}`);
      console.log(`Tutor: ${s.tutor?.user?.firstName || 'N/A'} ${s.tutor?.user?.lastName || ''}`);
      console.log(`Student: ${s.student?.user?.firstName || 'N/A'} ${s.student?.user?.lastName || ''}`);
      console.log(`Scheduled Start: ${s.scheduledStartTime?.toISOString() || 'N/A'}`);
      console.log(`Is Paid: ${s.isPaid ? 'Sí' : 'No'}`);
      
      statusCounts[s.status] = (statusCounts[s.status] || 0) + 1;
    });

    console.log('\n\n=== RESUMEN POR ESTADO ===\n');
    Object.entries(statusCounts).forEach(([status, count]) => {
      console.log(`${status}: ${count}`);
    });
    
    console.log('\n');

    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

checkSessionStatuses();
