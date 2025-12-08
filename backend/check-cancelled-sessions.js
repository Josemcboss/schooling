const { Session, Student, Tutor, User, sequelize } = require('./src/models');

async function checkCancelledSessions() {
  try {
    console.log('\n=== Verificando Sesiones Canceladas ===\n');
    
    // Obtener sesiones canceladas
    const sessions = await Session.findAll({
      where: { status: 'cancelled' },
      include: [
        {
          model: Student,
          as: 'student',
          include: [{ model: User, as: 'user', attributes: ['firstName', 'lastName', 'email'] }]
        },
        {
          model: Tutor,
          as: 'tutor',
          include: [{ model: User, as: 'user', attributes: ['firstName', 'lastName', 'email'] }]
        }
      ],
      order: [['cancelledAt', 'DESC']],
      limit: 20
    });

    console.log(`Total sesiones canceladas: ${sessions.length}\n`);

    sessions.forEach((session, index) => {
      console.log(`\n--- Sesión Cancelada #${index + 1} ---`);
      console.log(`ID: ${session.id}`);
      console.log(`Materia: ${session.subject}`);
      console.log(`Fecha programada: ${session.scheduledStartTime}`);
      console.log(`Cancelada el: ${session.cancelledAt || 'No registrada'}`);
      console.log(`Cancelada por: ${session.cancelledBy || 'No registrado'}`);
      console.log(`Razón: ${session.cancellationReason || 'Sin razón'}`);
      console.log(`Estudiante: ${session.student?.user?.firstName} ${session.student?.user?.lastName}`);
      console.log(`Tutor: ${session.tutor?.user?.firstName} ${session.tutor?.user?.lastName}`);
      console.log(`Creada: ${session.createdAt}`);
    });

    // Verificar si hay sesiones con estado válido
    const validSessions = await Session.count({
      where: {
        status: ['scheduled', 'confirmed', 'in-progress', 'completed']
      }
    });

    console.log(`\n\n=== Resumen ===`);
    console.log(`Sesiones canceladas: ${sessions.length}`);
    console.log(`Sesiones válidas (no canceladas): ${validSessions}`);
    console.log(`\n✅ Verificación completada\n`);
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await sequelize.close();
  }
}

checkCancelledSessions();
