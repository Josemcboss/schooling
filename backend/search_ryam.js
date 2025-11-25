const { User, Tutor } = require('./src/models');
const { Op } = require('sequelize');

async function searchUser() {
  try {
    await User.sequelize.authenticate();
    console.log('✅ Conectado a la base de datos\n');

    // Buscar usuarios con nombre Ryam
    const users = await User.findAll({
      where: {
        [Op.or]: [
          { firstName: { [Op.iLike]: '%ryam%' } },
          { lastName: { [Op.iLike]: '%madera%' } },
          { email: { [Op.iLike]: '%ryam%' } }
        ]
      },
      include: [{ model: Tutor, as: 'tutorProfile', required: false }]
    });

    if (users.length === 0) {
      console.log('❌ No se encontraron usuarios con "Ryam" o "Madera"\n');
      process.exit(0);
    }

    console.log(`📋 Encontrados ${users.length} usuario(s):\n`);
    users.forEach(user => {
      console.log(`   ID: ${user.id}`);
      console.log(`   Nombre: ${user.firstName} ${user.lastName}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Rol: ${user.role}`);
      console.log(`   Es tutor: ${user.tutorProfile ? 'Sí' : 'No'}`);
      console.log('   ---');
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

searchUser();
