const { User, Tutor } = require('./src/models');
const { Op } = require('sequelize');

async function deleteProgrammingTutor() {
  try {
    await User.sequelize.authenticate();
    console.log('✅ Conectado a la base de datos\n');

    // Buscar tutores de programación por subjects
    const tutors = await Tutor.findAll({
      include: [{
        model: User,
        as: 'user',
        required: true
      }]
    });

    // Filtrar por subjects que contengan programación o web
    const programmingTutors = tutors.filter(tutor => {
      if (!tutor.subjects || tutor.subjects.length === 0) return false;
      const subjectsStr = JSON.stringify(tutor.subjects).toLowerCase();
      return subjectsStr.includes('programación') || 
             subjectsStr.includes('programming') || 
             subjectsStr.includes('web');
    });

    if (programmingTutors.length === 0) {
      console.log('❌ No se encontraron tutores de programación web\n');
      process.exit(0);
    }

    console.log(`📋 Encontrados ${programmingTutors.length} tutor(es) de programación:\n`);
    
    for (const tutor of programmingTutors) {
      console.log(`   Nombre: ${tutor.user.firstName} ${tutor.user.lastName}`);
      console.log(`   Email: ${tutor.user.email}`);
      console.log(`   Subjects: ${JSON.stringify(tutor.subjects)}`);
      console.log(`   Tutor ID: ${tutor.id}`);
      console.log('   ---');
      
      // Eliminar el perfil de tutor
      await Tutor.destroy({ where: { id: tutor.id } });
      console.log(`   ✅ Perfil de tutor eliminado\n`);
    }

    console.log('✅ Proceso completado\n');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

deleteProgrammingTutor();
