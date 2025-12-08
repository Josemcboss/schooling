const { Student } = require('./src/models');

(async () => {
  try {
    // Buscar el registro de Kevin Gómez como estudiante
    const kevin = await Student.findOne({
      include: [{
        model: require('./src/models').User,
        as: 'user',
        where: { email: 'kevin.gomez@schooling.com' }
      }]
    });

    if (kevin) {
      console.log('Encontrado: Kevin Gómez como estudiante');
      console.log('Eliminando registro de estudiante...');
      await kevin.destroy();
      console.log('✅ Kevin Gómez ya no es estudiante, solo tutor');
    } else {
      console.log('No se encontró a Kevin como estudiante');
    }

    // Verificar conteo final
    const totalStudents = await Student.count();
    console.log(`\nTotal de estudiantes ahora: ${totalStudents}`);

    process.exit(0);
  } catch(e) {
    console.error('Error:', e.message);
    process.exit(1);
  }
})();
