const { Student, User } = require('./src/models');

(async () => {
  try {
    const students = await Student.findAll({
      include: [{
        model: User,
        as: 'user',
        attributes: ['email', 'firstName', 'lastName']
      }]
    });

    console.log('=== CUENTAS DE ESTUDIANTES ===\n');
    
    students.forEach((s, i) => {
      console.log(`${i + 1}. ${s.user.firstName} ${s.user.lastName}`);
      console.log(`   Email: ${s.user.email}`);
      console.log('');
    });

    process.exit(0);
  } catch(e) {
    console.error('Error:', e.message);
    process.exit(1);
  }
})();
