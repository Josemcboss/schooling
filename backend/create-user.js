const { User } = require('./src/models');
const db = require('./src/models');
const bcrypt = require('bcryptjs');

async function createUser() {
  try {
    await db.testConnection();
    
    const email = 'ryam2218@gmail.com';
    const password = 'password123';
    
    // Verificar si el usuario ya existe
    const existingUser = await User.findOne({ where: { email } });
    
    if (existingUser) {
      console.log(`\n❌ El usuario con email ${email} ya existe.\n`);
      process.exit(0);
    }
    
    // Hashear contraseña
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Crear usuario
    const user = await User.create({
      email,
      password: hashedPassword,
      firstName: 'Ryam',
      lastName: 'Madera',
      role: 'student',
      emailVerified: true
    });
    
    console.log('\n✅ Usuario creado exitosamente:');
    console.log(`Email: ${email}`);
    console.log(`Password: ${password}`);
    console.log(`Nombre: ${user.firstName} ${user.lastName}`);
    console.log(`Rol: ${user.role}\n`);
    
    await db.close();
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

createUser();
