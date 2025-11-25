const { User, Tutor } = require('./src/models');
const { sequelize } = require('./src/models');
const bcrypt = require('bcryptjs');

async function createAllTutors() {
  try {
    console.log('🔄 Conectando a la base de datos...\n');
    await sequelize.authenticate();
    console.log('✅ Conectado a la base de datos\n');

    console.log('📝 Creando tutores de Física, Química y Biología...\n');

    // ==================== FÍSICA ====================
    const physicsTutors = [
      {
        email: 'carlos.ruiz@schooling.com',
        password: 'Tutor123!',
        firstName: 'Carlos',
        lastName: 'Ruiz',
        specialties: ['Mecánica', 'Cinemática', 'Dinámica', 'Estática'],
        hourlyRate: 24,
        yearsOfExperience: 5,
        bio: 'Tutor especializado en mecánica clásica con más de 5 años de experiencia. Experto en cinemática, dinámica y estática.'
      },
      {
        email: 'sofia.martinez@schooling.com',
        password: 'Tutor123!',
        firstName: 'Sofía',
        lastName: 'Martínez',
        specialties: ['Termodinámica', 'Calor', 'Entropía', 'Leyes Termodinámicas'],
        hourlyRate: 26,
        yearsOfExperience: 6,
        bio: 'Tutora con experiencia en termodinámica y procesos térmicos. Especializada en resolver problemas de calor y entropía.'
      },
      {
        email: 'diego.torres@schooling.com',
        password: 'Tutor123!',
        firstName: 'Diego',
        lastName: 'Torres',
        specialties: ['Óptica', 'Reflexión', 'Refracción', 'Ondas Luminosas'],
        hourlyRate: 23,
        yearsOfExperience: 4,
        bio: 'Tutor especializado en óptica y fenómenos luminosos. Experto en reflexión, refracción y propagación de ondas.'
      },
      {
        email: 'ana.castro@schooling.com',
        password: 'Tutor123!',
        firstName: 'Ana',
        lastName: 'Castro',
        specialties: ['Electricidad', 'Circuitos Eléctricos', 'Electromagnetismo', 'Corriente'],
        hourlyRate: 27,
        yearsOfExperience: 7,
        bio: 'Tutora con amplia experiencia en electricidad y electromagnetismo. Especializada en análisis de circuitos y campos electromagnéticos.'
      }
    ];

    // ==================== QUÍMICA ====================
    const chemistryTutors = [
      {
        email: 'laura.vargas@schooling.com',
        password: 'Tutor123!',
        firstName: 'Laura',
        lastName: 'Vargas',
        specialties: ['Química Orgánica', 'Hidrocarburos', 'Compuestos Orgánicos', 'Reacciones Orgánicas'],
        hourlyRate: 28,
        yearsOfExperience: 6,
        bio: 'Tutora especializada en química orgánica con más de 6 años de experiencia. Experta en hidrocarburos y reacciones orgánicas.'
      },
      {
        email: 'ricardo.morales@schooling.com',
        password: 'Tutor123!',
        firstName: 'Ricardo',
        lastName: 'Morales',
        specialties: ['Química Inorgánica', 'Elementos', 'Compuestos Inorgánicos', 'Tabla Periódica'],
        hourlyRate: 25,
        yearsOfExperience: 5,
        bio: 'Tutor con experiencia en química inorgánica y elementos de la tabla periódica. Especializado en compuestos inorgánicos.'
      },
      {
        email: 'patricia.silva@schooling.com',
        password: 'Tutor123!',
        firstName: 'Patricia',
        lastName: 'Silva',
        specialties: ['Bioquímica', 'Metabolismo', 'Biomoléculas', 'Enzimas'],
        hourlyRate: 29,
        yearsOfExperience: 7,
        bio: 'Tutora especializada en bioquímica y procesos metabólicos. Experta en biomoléculas, enzimas y rutas metabólicas.'
      },
      {
        email: 'miguel.herrera@schooling.com',
        password: 'Tutor123!',
        firstName: 'Miguel',
        lastName: 'Herrera',
        specialties: ['Física Química', 'Termodinámica Química', 'Cinética Química', 'Equilibrio Químico'],
        hourlyRate: 26,
        yearsOfExperience: 6,
        bio: 'Tutor con experiencia en física química y procesos termodinámicos. Especializado en cinética y equilibrio químico.'
      }
    ];

    // ==================== BIOLOGÍA ====================
    const biologyTutors = [
      {
        email: 'elena.jimenez@schooling.com',
        password: 'Tutor123!',
        firstName: 'Elena',
        lastName: 'Jiménez',
        specialties: ['Biología Celular', 'Células', 'Mitosis', 'Meiosis'],
        hourlyRate: 24,
        yearsOfExperience: 5,
        bio: 'Tutora especializada en biología celular con más de 5 años de experiencia. Experta en estructura celular y división celular.'
      },
      {
        email: 'fernando.navarro@schooling.com',
        password: 'Tutor123!',
        firstName: 'Fernando',
        lastName: 'Navarro',
        specialties: ['Ecología', 'Ecosistemas', 'Cadenas Alimenticias', 'Biodiversidad'],
        hourlyRate: 23,
        yearsOfExperience: 4,
        bio: 'Tutor con experiencia en ecología y sistemas ambientales. Especializado en ecosistemas y conservación de la biodiversidad.'
      },
      {
        email: 'gabriela.rojas@schooling.com',
        password: 'Tutor123!',
        firstName: 'Gabriela',
        lastName: 'Rojas',
        specialties: ['Genética', 'ADN', 'Herencia', 'Mutaciones'],
        hourlyRate: 27,
        yearsOfExperience: 6,
        bio: 'Tutora especializada en genética molecular y herencia. Experta en ADN, genes y mecanismos de herencia.'
      },
      {
        email: 'pedro.medina@schooling.com',
        password: 'Tutor123!',
        firstName: 'Pedro',
        lastName: 'Medina',
        specialties: ['Anatomía', 'Sistemas del Cuerpo', 'Fisiología', 'Órganos'],
        hourlyRate: 25,
        yearsOfExperience: 5,
        bio: 'Tutor con experiencia en anatomía humana y fisiología. Especializado en sistemas del cuerpo y funcionamiento de órganos.'
      }
    ];

    // Combinar todos los tutores
    const allNewTutors = [...physicsTutors, ...chemistryTutors, ...biologyTutors];

    // Crear tutores
    for (const tutorData of allNewTutors) {
      console.log(`🔹 Creando: ${tutorData.firstName} ${tutorData.lastName} (${tutorData.specialties[0]})`);
      
      // Verificar si el usuario ya existe
      const existingUser = await User.findOne({ where: { email: tutorData.email } });
      if (existingUser) {
        console.log(`⚠️  El usuario ${tutorData.email} ya existe. Saltando...`);
        continue;
      }

      // Hash de la contraseña
      const hashedPassword = await bcrypt.hash(tutorData.password, 10);

      // Crear usuario
      const user = await User.create({
        email: tutorData.email,
        password: hashedPassword,
        firstName: tutorData.firstName,
        lastName: tutorData.lastName,
        role: 'tutor',
        isEmailVerified: true,
        isActive: true
      });

      // Crear perfil de tutor
      await Tutor.create({
        userId: user.id,
        bio: tutorData.bio,
        hourlyRate: tutorData.hourlyRate,
        specialties: tutorData.specialties,
        yearsOfExperience: tutorData.yearsOfExperience,
        languages: ['Spanish', 'English'],
        isAvailable: true,
        isVerified: true
      });

      console.log(`✅ ${tutorData.firstName} ${tutorData.lastName} creado exitosamente`);
    }

    console.log('\n\n═══════════════════════════════════════════');
    console.log('📊 LISTADO COMPLETO DE TUTORES Y ESTUDIANTES');
    console.log('═══════════════════════════════════════════\n');

    // Obtener todos los tutores
    const tutors = await Tutor.findAll({
      include: [{ model: User, as: 'user' }],
      order: [['createdAt', 'ASC']]
    });

    console.log('👨‍🏫 TUTORES REGISTRADOS:\n');
    tutors.forEach((tutor, index) => {
      console.log(`${index + 1}. ${tutor.user.firstName} ${tutor.user.lastName}`);
      console.log(`   Email: ${tutor.user.email}`);
      console.log(`   Contraseña: Tutor123!`);
      console.log(`   Especialidades: ${tutor.specialties.join(', ')}`);
      console.log(`   Tarifa: $${tutor.hourlyRate}/hora`);
      console.log(`   Experiencia: ${tutor.yearsOfExperience} años`);
      console.log(`   Activo: ${tutor.isAvailable ? 'Sí' : 'No'}`);
      console.log(`   Verificado: ${tutor.isVerified ? 'Sí' : 'No'}`);
      console.log(`   ID Usuario: ${tutor.user.id}`);
      console.log(`   ID Tutor: ${tutor.id}\n`);
    });

    // Obtener todos los estudiantes
    const { Student } = require('./src/models');
    const students = await Student.findAll({
      include: [{ model: User, as: 'user' }],
      order: [['createdAt', 'ASC']]
    });

    console.log('\n👨‍🎓 ESTUDIANTES REGISTRADOS:\n');
    students.forEach((student, index) => {
      console.log(`${index + 1}. ${student.user.firstName} ${student.user.lastName}`);
      console.log(`   Email: ${student.user.email}`);
      console.log(`   Contraseña: (Contraseña original del usuario)`);
      console.log(`   Grado: ${student.gradeLevel || 'No especificado'}`);
      console.log(`   Activo: Sí`);
      console.log(`   ID Usuario: ${student.user.id}`);
      console.log(`   ID Estudiante: ${student.id}\n`);
    });

    console.log('═══════════════════════════════════════════\n');
    console.log(`📈 RESUMEN:`);
    console.log(`   Total de tutores: ${tutors.length}`);
    console.log(`   Total de estudiantes: ${students.length}`);
    console.log('═══════════════════════════════════════════\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.errors) {
      error.errors.forEach(e => console.error('-', e.message));
    }
    process.exit(1);
  }
}

createAllTutors();
