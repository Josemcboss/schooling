/**
 * Script para inicializar perfiles faltantes de tutor
 * Uso: node src/scripts/init-tutor-profiles.js
 */

const sequelize = require('../config/database');
const { User, Tutor } = require('../models');
const logger = require('../utils/logger');

async function initTutorProfiles() {
  try {
    console.log('🔍 Buscando usuarios con role tutor que no tienen perfil...');
    
    // Encontrar todos los usuarios con role tutor
    const tutorUsers = await User.findAll({
      where: { role: 'tutor' },
      raw: true
    });

    console.log(`✅ Encontrados ${tutorUsers.length} usuarios con role tutor`);

    // Verificar cuáles tienen perfil de Tutor
    let createdCount = 0;
    
    for (const user of tutorUsers) {
      const existingTutor = await Tutor.findOne({
        where: { userId: user.id }
      });

      if (!existingTutor) {
        console.log(`⚠️  Usuario ${user.email} (${user.id}) no tiene perfil de tutor`);
        
        // Crear perfil de tutor
        await Tutor.create({
          userId: user.id,
          bio: null,
          hourlyRate: 0.00,
          specialties: [],
          education: [],
          certifications: [],
          experience: null,
          yearsOfExperience: 0,
          averageRating: 0.00,
          totalRatings: 0,
          totalSessions: 0,
          isVerified: false,
          isActive: true
        });

        console.log(`✅ Perfil de tutor creado para ${user.email}`);
        createdCount++;
      } else {
        console.log(`✓ ${user.email} ya tiene perfil de tutor`);
      }
    }

    console.log(`\n✨ Proceso completado: ${createdCount} perfiles de tutor creados`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Error durante la inicialización:', error);
    logger.error('Error in initTutorProfiles:', error);
    process.exit(1);
  }
}

// Ejecutar si se corre directamente
if (require.main === module) {
  initTutorProfiles();
}

module.exports = initTutorProfiles;
