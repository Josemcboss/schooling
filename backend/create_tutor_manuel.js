const bcrypt = require('bcryptjs');
require('dotenv').config();

// Importar modelos
const { User, Tutor } = require('./src/models/index');

(async () => {
    try {
        const password = 'Tutor123!';
        const hashedPassword = await bcrypt.hash(password, 10);

        // Crear usuario
        const user = await User.create({
            email: 'manuel.perez@schooling.com',
            password: hashedPassword,
            firstName: 'Manuel',
            lastName: 'Pérez',
            role: 'tutor',
            isActive: true,
            isEmailVerified: true
        });

        // Crear tutor
        const tutor = await Tutor.create({
            userId: user.id,
            specialties: ['Álgebra', 'Geometría', 'Cálculo', 'Trigonometría'],
            hourlyRate: 25.00,
            bio: 'Tutor especializado en matemáticas con más de 5 años de experiencia. Experto en álgebra, geometría y cálculo.',
            yearsOfExperience: 5,
            languages: ['Spanish', 'English'],
            isAvailable: true,
            isVerified: true
        });

        console.log('\n✅ Tutor creado exitosamente\n');
        console.log('📧 Email: manuel.perez@schooling.com');
        console.log('🔑 Contraseña: Tutor123!');
        console.log('📚 Especialidades: Álgebra, Geometría, Cálculo, Trigonometría');
        console.log('💰 Tarifa: $25/hora');
        console.log('🆔 User ID:', user.id);
        console.log('🆔 Tutor ID:', tutor.id);
        console.log('');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error.message);
        if (error.errors) {
            console.error('\nDetalles de validación:');
            error.errors.forEach(e => console.error('  - Campo:', e.path, '| Mensaje:', e.message));
        }
        if (error.original) {
            console.error('\nError original:', error.original.message);
        }
        console.error('\nStack trace:', error.stack);
        process.exit(1);
    }
})();
