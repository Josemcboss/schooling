const { Rating, User, sequelize } = require('./src/models');

async function checkRatings() {
  try {
    console.log('\n=== Verificando Ratings en la base de datos ===\n');
    
    // Obtener todas las calificaciones
    const ratings = await Rating.findAll({
      include: [
        {
          model: User,
          as: 'rater',
          attributes: ['id', 'firstName', 'lastName', 'email']
        },
        {
          model: User,
          as: 'rated',
          attributes: ['id', 'firstName', 'lastName', 'email']
        }
      ],
      order: [['createdAt', 'DESC']],
      limit: 10
    });

    console.log(`Total ratings encontrados: ${ratings.length}\n`);

    ratings.forEach((rating, index) => {
      console.log(`\n--- Rating #${index + 1} ---`);
      console.log(`ID: ${rating.id}`);
      console.log(`Session ID: ${rating.sessionId}`);
      console.log(`Rating: ${rating.rating}/5`);
      console.log(`Comment: ${rating.comment || 'Sin comentario'}`);
      console.log(`Rater (quien califica): ${rating.rater?.firstName} ${rating.rater?.lastName} (${rating.raterUserId})`);
      console.log(`Rated (calificado): ${rating.rated?.firstName} ${rating.rated?.lastName} (${rating.ratedUserId})`);
      console.log(`Created: ${rating.createdAt}`);
    });

    // Verificar promedios por usuario
    console.log('\n\n=== Promedios calculados ===\n');
    
    const userIds = [...new Set(ratings.map(r => r.ratedUserId))];
    
    for (const userId of userIds) {
      const result = await Rating.findOne({
        attributes: [
          [sequelize.fn('AVG', sequelize.col('rating')), 'average'],
          [sequelize.fn('COUNT', sequelize.col('id')), 'total']
        ],
        where: { ratedUserId: userId },
        raw: true
      });

      const user = await User.findByPk(userId, {
        attributes: ['id', 'firstName', 'lastName', 'email', 'averageRating', 'totalRatings']
      });

      console.log(`\nUsuario: ${user.firstName} ${user.lastName}`);
      console.log(`  Email: ${user.email}`);
      console.log(`  Promedio calculado: ${result.average} (${result.total} ratings)`);
      console.log(`  En tabla users: averageRating=${user.averageRating}, totalRatings=${user.totalRatings}`);
    }

    console.log('\n\n✅ Verificación completada\n');
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await sequelize.close();
  }
}

checkRatings();
