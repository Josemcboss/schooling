const { Tutor, User } = require('./src/models');
const { sequelize } = require('./src/models');

async function updateTutorSpecialties() {
  try {
    console.log('🔄 Conectando a la base de datos...\n');
    await sequelize.authenticate();
    console.log('✅ Conectado\n');

    // Actualizar Kevin Gómez - Solo especialidades de Geometría
    const kevinUser = await User.findOne({ where: { email: 'kevin.gomez@schooling.com' } });
    if (kevinUser) {
      const kevinTutor = await Tutor.findOne({ where: { userId: kevinUser.id } });
      if (kevinTutor) {
        await kevinTutor.update({
          specialties: ['Geometría', 'Geometría Analítica', 'Geometría Espacial']
        });
        console.log('✅ Kevin Gómez actualizado - Especialidades: Geometría');
      }
    }

    // Actualizar Hugo Rodríguez - Solo especialidades de Cálculo
    const hugoUser = await User.findOne({ where: { email: 'hugo.rodriguez@schooling.com' } });
    if (hugoUser) {
      const hugoTutor = await Tutor.findOne({ where: { userId: hugoUser.id } });
      if (hugoTutor) {
        await hugoTutor.update({
          specialties: ['Cálculo', 'Cálculo Diferencial', 'Cálculo Integral', 'Cálculo Multivariable']
        });
        console.log('✅ Hugo Rodríguez actualizado - Especialidades: Cálculo');
      }
    }

    // Actualizar Oliver Santos - Solo especialidades de Trigonometría
    const oliverUser = await User.findOne({ where: { email: 'oliver.santos@schooling.com' } });
    if (oliverUser) {
      const oliverTutor = await Tutor.findOne({ where: { userId: oliverUser.id } });
      if (oliverTutor) {
        await oliverTutor.update({
          specialties: ['Trigonometría', 'Funciones Trigonométricas', 'Identidades Trigonométricas']
        });
        console.log('✅ Oliver Santos actualizado - Especialidades: Trigonometría');
      }
    }

    console.log('\n✨ Especialidades actualizadas correctamente\n');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

updateTutorSpecialties();
