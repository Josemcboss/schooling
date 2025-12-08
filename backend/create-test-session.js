const { Session, Student, Tutor, User, sequelize } = require('./src/models');

async function createTestSession() {
  try {
    console.log('\n=== Creando Sesión de Prueba ===\n');
    
    // Buscar estudiante Ryam Madera
    const student = await Student.findOne({
      include: [{
        model: User,
        as: 'user',
        where: { email: 'ryam2218@gmail.com' }
      }]
    });

    if (!student) {
      console.error('❌ Estudiante no encontrado');
      return;
    }

    console.log(`✅ Estudiante encontrado: ${student.user.firstName} ${student.user.lastName}`);

    // Buscar tutor Kevin Gómez
    const tutor = await Tutor.findOne({
      include: [{
        model: User,
        as: 'user',
        where: { email: 'kevin.gomez@schooling.com' }
      }]
    });

    if (!tutor) {
      console.error('❌ Tutor no encontrado');
      return;
    }

    console.log(`✅ Tutor encontrado: ${tutor.user.firstName} ${tutor.user.lastName}`);

    // Crear sesión para mañana
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(14, 0, 0, 0); // 2:00 PM

    const endTime = new Date(tomorrow);
    endTime.setHours(15, 0, 0, 0); // 3:00 PM

    const sessionData = {
      tutorId: tutor.id,
      studentId: student.id,
      title: 'Sesión de Prueba - Calificaciones',
      subject: 'Matemáticas',
      scheduledStartTime: tomorrow,
      scheduledEndTime: endTime,
      duration: 60,
      notes: 'Sesión de prueba para verificar sistema de calificaciones',
      modality: 'online',
      status: 'confirmed', // Ya confirmada para poder completarla
      price: tutor.hourlyRate || 25.00,
      currency: 'USD',
      meetingUrl: `https://meet.jit.si/schooling-test-${Date.now()}`
    };

    const session = await Session.create(sessionData);

    console.log('\n✅ Sesión creada exitosamente:');
    console.log(`   ID: ${session.id}`);
    console.log(`   Materia: ${session.subject}`);
    console.log(`   Fecha: ${session.scheduledStartTime.toLocaleString('es-ES')}`);
    console.log(`   Estado: ${session.status}`);
    console.log(`   Estudiante: ${student.user.firstName} ${student.user.lastName}`);
    console.log(`   Tutor: ${tutor.user.firstName} ${tutor.user.lastName}`);
    console.log(`   Meeting URL: ${session.meetingUrl}`);

    console.log('\n📋 Pasos siguientes:');
    console.log('   1. Ve a Secciones como estudiante o tutor');
    console.log('   2. Marca la sesión como COMPLETADA');
    console.log('   3. Califica al otro usuario (tutor → estudiante o viceversa)');
    console.log('   4. Verifica que la calificación aparece en el perfil');
    console.log('   5. La sesión NO se eliminará automáticamente\n');

    // Verificar sesiones activas
    const activeSessions = await Session.count({
      where: {
        status: ['scheduled', 'confirmed', 'in-progress', 'completed']
      }
    });

    console.log(`✅ Total de sesiones activas ahora: ${activeSessions}\n`);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error.stack);
  } finally {
    await sequelize.close();
  }
}

createTestSession();
