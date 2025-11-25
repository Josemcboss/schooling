const { User, Tutor } = require('./src/models');

async function listAllTutors() {
  try {
    await User.sequelize.authenticate();
    console.log('✅ Conectado a la base de datos\n');

    const tutors = await Tutor.findAll({
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'email', 'firstName', 'lastName', 'role']
      }],
      order: [['createdAt', 'DESC']]
    });

    console.log(`📋 Total de tutores: ${tutors.length}\n`);
    
    tutors.forEach((tutor, index) => {
      console.log(`${index + 1}. ${tutor.user.firstName} ${tutor.user.lastName}`);
      console.log(`   Email: ${tutor.user.email}`);
      console.log(`   Especialidad: ${tutor.specialization}`);
      console.log(`   Tutor ID: ${tutor.id}`);
      console.log(`   User ID: ${tutor.userId}`);
      console.log('   ---');
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

listAllTutors();
