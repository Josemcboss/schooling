const { User } = require('./src/models');
const db = require('./src/models');
const bcrypt = require('bcryptjs');

async function createAdmin() {
  try {
    await db.testConnection();
    
    // Verificar si ya existe un admin
    const existingAdmin = await User.findOne({ where: { email: 'admin@schooling.com' } });
    
    if (existingAdmin) {
      console.log('\n✅ Usuario admin ya existe:');
      console.log('Email: admin@schooling.com');
      console.log('Password: admin123');
      console.log('Role: admin\n');
      await db.close();
      process.exit(0);
      return;
    }

    // Crear usuario admin
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    const admin = await User.create({
      email: 'admin@schooling.com',
      password: hashedPassword,
      firstName: 'Admin',
      lastName: 'Schooling',
      role: 'admin',
      phoneNumber: '+1234567890',
      isVerified: true
    });

    console.log('\n✅ Usuario administrador creado exitosamente!\n');
    console.log('=== CREDENCIALES DE ADMIN ===');
    console.log('Email: admin@schooling.com');
    console.log('Password: admin123');
    console.log('Role: admin');
    console.log('=============================\n');
    
    await db.close();
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    await db.close();
    process.exit(1);
  }
}

createAdmin();
