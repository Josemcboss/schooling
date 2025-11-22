const bcryptjs = require('bcryptjs');
const path = require('path');
const db = require(path.join(__dirname, '..', 'src', 'models'));
const { User } = db;

async function createAdmin() {
    try {
        console.log('🔧 Conectando a la base de datos...');
        await db.sequelize.authenticate();
        console.log('✅ Conectado a Supabase');

        // Verificar si ya existe un admin
        const existingAdmin = await User.findOne({
            where: { email: 'admin@schooling.com' }
        });

        if (existingAdmin) {
            console.log('⚠️  El usuario admin ya existe');
            console.log('Email:', existingAdmin.email);
            console.log('ID:', existingAdmin.id);
            process.exit(0);
        }

        // Crear usuario admin
        console.log('\n📝 Creando usuario admin...');
        
        const hashedPassword = await bcryptjs.hash('admin123', 10);
        
        const adminUser = await User.create({
            firstName: 'Admin',
            lastName: 'System',
            email: 'admin@schooling.com',
            password: hashedPassword,
            role: 'admin',
            isEmailVerified: true,
            phoneNumber: '+1234567890'
        });

        console.log('✅ Usuario admin creado exitosamente!');
        
        console.log('\n📊 Detalles del admin:');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('ID:       ', adminUser.id);
        console.log('Nombre:   ', adminUser.firstName, adminUser.lastName);
        console.log('Email:    ', adminUser.email);
        console.log('Password: ', 'admin123');
        console.log('Role:     ', adminUser.role);
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('\n✨ ¡Puedes iniciar sesión con estas credenciales!');

        process.exit(0);

    } catch (error) {
        console.error('❌ Error al crear admin:', error);
        console.error('Stack:', error.stack);
        process.exit(1);
    }
}

// Ejecutar
createAdmin();
