const { User } = require('./src/models');

async function deleteJoseMenciaUser() {
  try {
    await User.sequelize.authenticate();
    console.log('✅ Conectado a la base de datos\n');

    // Buscar el usuario por email
    const user = await User.findOne({
      where: { email: 'josemencia@schooling.com' }
    });

    if (!user) {
      console.log('❌ No se encontró el usuario con email: josemencia@schooling.com');
      process.exit(0);
    }

    console.log('📋 Usuario encontrado:');
    console.log(`   ID: ${user.id}`);
    console.log(`   Nombre: ${user.firstName} ${user.lastName}`);
    console.log(`   Email: ${user.email}`);
    console.log(`   Rol: ${user.role}`);

    // Eliminar el usuario completamente
    await User.destroy({ where: { id: user.id } });
    console.log('\n✅ Usuario eliminado completamente\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

deleteJoseMenciaUser();
