const { sequelize, User, Tutor, Student } = require('./src/models');
const bcrypt = require('bcryptjs');

async function createMathTutors() {
  try {
    await sequelize.authenticate();
    console.log('✅ Conectado a la base de datos\n');

    const tutorsData = [
      {
        // Kevin Gómez - Geometría
        email: 'kevin.gomez@schooling.com',
        password: 'Tutor123!',
        firstName: 'Kevin',
        lastName: 'Gómez',
        role: 'tutor',
        specialty: 'Geometría',
        specialties: ['Geometría', 'Matemáticas Básicas', 'Geometría Analítica', 'Geometría Espacial'],
        bio: 'Tutor especializado en geometría con más de 4 años de experiencia. Experto en geometría plana, espacial y analítica.',
        hourlyRate: 22,
        yearsOfExperience: 4
      },
      {
        // Hugo Rodríguez - Cálculo
        email: 'hugo.rodriguez@schooling.com',
        password: 'Tutor123!',
        firstName: 'Hugo',
        lastName: 'Rodríguez',
        role: 'tutor',
        specialty: 'Cálculo',
        specialties: ['Cálculo', 'Cálculo Diferencial', 'Cálculo Integral', 'Cálculo Multivariable'],
        bio: 'Tutor especializado en cálculo con más de 6 años de experiencia. Experto en cálculo diferencial, integral y multivariable.',
        hourlyRate: 28,
        yearsOfExperience: 6
      },
      {
        // Oliver Santos - Trigonometría
        email: 'oliver.santos@schooling.com',
        password: 'Tutor123!',
        firstName: 'Oliver',
        lastName: 'Santos',
        role: 'tutor',
        specialty: 'Trigonometría',
        specialties: ['Trigonometría', 'Funciones Trigonométricas', 'Identidades Trigonométricas', 'Matemáticas'],
        bio: 'Tutor especializado en trigonometría con más de 3 años de experiencia. Experto en funciones e identidades trigonométricas.',
        hourlyRate: 20,
        yearsOfExperience: 3
      }
    ];

    console.log('📝 Creando tutores de matemáticas...\n');

    for (const tutorData of tutorsData) {
      console.log(`\n🔹 Creando: ${tutorData.firstName} ${tutorData.lastName} (${tutorData.specialty})`);

      // Verificar si el usuario ya existe
      const existingUser = await User.findOne({ where: { email: tutorData.email } });
      if (existingUser) {
        console.log(`⚠️  El usuario ${tutorData.email} ya existe. Saltando...`);
        continue;
      }

      // Crear usuario
      const hashedPassword = await bcrypt.hash(tutorData.password, 10);
      const user = await User.create({
        email: tutorData.email,
        password: hashedPassword,
        firstName: tutorData.firstName,
        lastName: tutorData.lastName,
        role: tutorData.role,
        isEmailVerified: true,
        isActive: true
      });

      // Crear perfil de tutor
      const tutor = await Tutor.create({
        userId: user.id,
        bio: tutorData.bio,
        hourlyRate: tutorData.hourlyRate,
        specialties: tutorData.specialties,
        subjects: tutorData.specialties,
        yearsOfExperience: tutorData.yearsOfExperience,
        languages: ['Spanish', 'English'],
        isAvailable: true,
        isVerified: true,
        isActive: true
      });

      console.log(`✅ Usuario creado: ${user.email}`);
      console.log(`   ID Usuario: ${user.id}`);
      console.log(`   ID Tutor: ${tutor.id}`);
      console.log(`   Especialidad: ${tutorData.specialty}`);
      console.log(`   Tarifa: $${tutorData.hourlyRate}/hora`);
    }

    console.log('\n\n═══════════════════════════════════════════');
    console.log('📊 LISTADO COMPLETO DE TUTORES Y ESTUDIANTES');
    console.log('═══════════════════════════════════════════\n');

    // Listar todos los tutores
    const allTutors = await Tutor.findAll({
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'email', 'firstName', 'lastName', 'isActive']
      }],
      order: [['createdAt', 'ASC']]
    });

    console.log('👨‍🏫 TUTORES REGISTRADOS:\n');
    allTutors.forEach((tutor, index) => {
      console.log(`${index + 1}. ${tutor.user.firstName} ${tutor.user.lastName}`);
      console.log(`   Email: ${tutor.user.email}`);
      console.log(`   Especialidades: ${tutor.specialties.join(', ')}`);
      console.log(`   Tarifa: $${tutor.hourlyRate}/hora`);
      console.log(`   Experiencia: ${tutor.yearsOfExperience} años`);
      console.log(`   Activo: ${tutor.isActive ? 'Sí' : 'No'}`);
      console.log(`   Verificado: ${tutor.isVerified ? 'Sí' : 'No'}`);
      console.log(`   ID Usuario: ${tutor.user.id}`);
      console.log(`   ID Tutor: ${tutor.id}\n`);
    });

    // Listar todos los estudiantes
    const allStudents = await Student.findAll({
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'email', 'firstName', 'lastName', 'isActive']
      }],
      order: [['createdAt', 'ASC']]
    });

    console.log('\n👨‍🎓 ESTUDIANTES REGISTRADOS:\n');
    if (allStudents.length === 0) {
      console.log('   No hay estudiantes registrados.\n');
    } else {
      allStudents.forEach((student, index) => {
        console.log(`${index + 1}. ${student.user.firstName} ${student.user.lastName}`);
        console.log(`   Email: ${student.user.email}`);
        console.log(`   Grado: ${student.gradeLevel || 'No especificado'}`);
        console.log(`   Activo: ${student.isActive ? 'Sí' : 'No'}`);
        console.log(`   ID Usuario: ${student.user.id}`);
        console.log(`   ID Estudiante: ${student.id}\n`);
      });
    }

    console.log('═══════════════════════════════════════════');
    console.log(`\n📈 RESUMEN:`);
    console.log(`   Total de tutores: ${allTutors.length}`);
    console.log(`   Total de estudiantes: ${allStudents.length}`);
    console.log('═══════════════════════════════════════════\n');

    console.log('✅ Proceso completado exitosamente');
    process.exit(0);

  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.errors) {
      error.errors.forEach(e => console.error('   -', e.message));
    }
    process.exit(1);
  }
}

createMathTutors();
