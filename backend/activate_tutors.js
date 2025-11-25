const { Tutor, User } = require('./src/models');
const { sequelize } = require('./src/models');

async function activateAllTutors() {
  try {
    console.log('🔄 Conectando a la base de datos...\n');
    await sequelize.authenticate();
    console.log('✅ Conectado\n');

    // Actualizar todos los tutores para que estén disponibles
    const [count] = await Tutor.update(
      { isAvailable: true },
      { 
        where: { isVerified: true }
      }
    );

    console.log(`✅ ${count} tutores activados correctamente\n`);

    // Mostrar todos los tutores activos
    const tutors = await Tutor.findAll({
      include: [{ model: User, as: 'user' }],
      where: { isVerified: true },
      order: [['createdAt', 'ASC']]
    });

    console.log('👨‍🏫 TUTORES ACTIVOS Y VERIFICADOS:\n');
    tutors.forEach((tutor, index) => {
      console.log(`${index + 1}. ${tutor.user.firstName} ${tutor.user.lastName}`);
      console.log(`   Especialidades: ${tutor.specialties.join(', ')}`);
      console.log(`   Disponible: ${tutor.isAvailable ? 'Sí ✅' : 'No ❌'}\n`);
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

activateAllTutors();
