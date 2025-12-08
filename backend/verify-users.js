const { Student, User, Tutor } = require('./src/models');

(async () => {
  try {
    console.log('=== VERIFICACIÓN DE USUARIOS ===\n');
    
    // Obtener todos los usuarios
    const users = await User.findAll({
      attributes: ['id', 'email', 'firstName', 'lastName', 'role'],
      order: [['firstName', 'ASC']]
    });

    console.log('TODOS LOS USUARIOS:');
    for (const user of users) {
      const isStudent = await Student.findOne({ where: { userId: user.id } });
      const isTutor = await Tutor.findOne({ where: { userId: user.id } });
      
      console.log(`\n${user.firstName} ${user.lastName}`);
      console.log(`  Email: ${user.email}`);
      console.log(`  Rol en User: ${user.role}`);
      console.log(`  Es Estudiante: ${isStudent ? 'SÍ' : 'NO'}`);
      console.log(`  Es Tutor: ${isTutor ? 'SÍ' : 'NO'}`);
    }

    console.log('\n\n=== RESUMEN ===');
    const totalStudents = await Student.count();
    const totalTutors = await Tutor.count();
    console.log(`Total registros en tabla Students: ${totalStudents}`);
    console.log(`Total registros en tabla Tutors: ${totalTutors}`);

    process.exit(0);
  } catch(e) {
    console.error('Error:', e.message);
    process.exit(1);
  }
})();
