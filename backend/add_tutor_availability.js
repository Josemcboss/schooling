const { Tutor } = require('./src/models');

async function addAvailability() {
  try {
    await Tutor.sequelize.authenticate();
    console.log('✅ Conectado a la base de datos\n');

    // Horarios estándar para tutores
    const standardAvailability = {
      monday: [{ start: '09:00', end: '12:00' }, { start: '14:00', end: '18:00' }],
      tuesday: [{ start: '09:00', end: '12:00' }, { start: '14:00', end: '18:00' }],
      wednesday: [{ start: '09:00', end: '12:00' }, { start: '14:00', end: '18:00' }],
      thursday: [{ start: '09:00', end: '12:00' }, { start: '14:00', end: '18:00' }],
      friday: [{ start: '09:00', end: '12:00' }, { start: '14:00', end: '17:00' }],
      saturday: [{ start: '10:00', end: '14:00' }],
      sunday: []
    };

    // Actualizar todos los tutores
    const result = await Tutor.update(
      { availability: standardAvailability },
      { where: {} }
    );

    console.log(`✅ Actualizado ${result[0]} tutores con horarios de disponibilidad\n`);
    
    // Mostrar horarios
    console.log('📅 Horarios configurados:');
    console.log('   Lunes a Jueves: 9:00 AM - 12:00 PM, 2:00 PM - 6:00 PM');
    console.log('   Viernes: 9:00 AM - 12:00 PM, 2:00 PM - 5:00 PM');
    console.log('   Sábado: 10:00 AM - 2:00 PM');
    console.log('   Domingo: No disponible\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

addAvailability();
