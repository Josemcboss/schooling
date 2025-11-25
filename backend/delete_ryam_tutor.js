const { User, Tutor } = require('./src/models');

async function deleteTutor() {
  try {
    await User.sequelize.authenticate();
    console.log('✅ Conectado a la base de datos\n');

    // Buscar el usuario por email
    const user = await User.findOne({
      where: { email: 'ryammadera@test.com' },
      include: [{ model: Tutor, as: 'tutorProfile' }]
    });

    if (!user) {
      console.log('❌ No se encontró el usuario con email: ryammadera@test.com');
      process.exit(0);
    }

    console.log('📋 Usuario encontrado:');
    console.log(`   ID: ${user.id}`);
    console.log(`   Nombre: ${user.firstName} ${user.lastName}`);
    console.log(`   Email: ${user.email}`);
    console.log(`   Rol: ${user.role}`);

    // Eliminar el perfil de tutor si existe
    if (user.tutorProfile) {
      await Tutor.destroy({ where: { userId: user.id } });
      console.log('\n✅ Perfil de tutor eliminado');
    }

    // Eliminar el usuario
    await User.destroy({ where: { id: user.id } });
    console.log('✅ Usuario eliminado exitosamente\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

deleteTutor();
