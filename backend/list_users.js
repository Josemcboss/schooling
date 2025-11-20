const { User } = require('./src/models');
const db = require('./src/models');

async function listUsers() {
  try {
    await db.testConnection();
    
    const users = await User.findAll({
      attributes: ['email', 'role', 'firstName', 'lastName'],
      order: [['role', 'ASC'], ['email', 'ASC']]
    });

    console.log('\n=== USUARIOS EN LA BASE DE DATOS ===\n');
    console.log('Email'.padEnd(35), 'Password'.padEnd(15), 'Rol'.padEnd(10), 'Nombre');
    console.log('-'.repeat(85));
    
    users.forEach(user => {
      const nombre = `${user.firstName} ${user.lastName}`;
      // La contraseña por defecto es "password123" para usuarios de prueba
      console.log(
        user.email.padEnd(35),
        'password123'.padEnd(15),
        user.role.padEnd(10),
        nombre
      );
    });
    
    console.log('\n' + '-'.repeat(85));
    console.log(`Total: ${users.length} usuarios`);
    console.log('\nNota: La contraseña por defecto es "password123" para todos los usuarios de prueba.\n');
    
    await db.close();
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

listUsers();
