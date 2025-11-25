const { User, Tutor, Session, Conversation, Message } = require('./src/models');

async function deleteJoseMenciaTutor() {
  try {
    await User.sequelize.authenticate();
    console.log('✅ Conectado a la base de datos\n');

    // Buscar el usuario por email
    const user = await User.findOne({
      where: { email: 'josemencia@schooling.com' },
      include: [{ model: Tutor, as: 'tutorProfile' }]
    });

    if (!user) {
      console.log('❌ No se encontró el usuario con email: josemencia@schooling.com');
      process.exit(0);
    }

    console.log('📋 Usuario encontrado:');
    console.log(`   ID: ${user.id}`);
    console.log(`   Nombre: ${user.firstName} ${user.lastName}`);
    console.log(`   Email: ${user.email}`);
    console.log(`   Rol: ${user.role}`);

    // Eliminar solo el perfil de tutor si existe
    if (user.tutorProfile) {
      const tutorId = user.tutorProfile.id;
      
      // Buscar sesiones del tutor
      const sessions = await Session.findAll({ where: { tutorId } });
      console.log(`\n📊 Sesiones encontradas: ${sessions.length}`);
      
      // Eliminar mensajes, conversaciones y sesiones
      for (const session of sessions) {
        // Buscar conversaciones de la sesión
        const conversations = await Conversation.findAll({ where: { sessionId: session.id } });
        
        for (const conversation of conversations) {
          // Eliminar mensajes
          await Message.destroy({ where: { conversationId: conversation.id } });
        }
        
        // Eliminar conversaciones
        await Conversation.destroy({ where: { sessionId: session.id } });
      }
      
      // Eliminar sesiones
      await Session.destroy({ where: { tutorId } });
      console.log('✅ Sesiones, conversaciones y mensajes eliminados');
      
      // Finalmente eliminar el perfil de tutor
      await Tutor.destroy({ where: { userId: user.id } });
      console.log('✅ Perfil de tutor eliminado');
      console.log('ℹ️  El usuario sigue existiendo pero ya no es tutor\n');
    } else {
      console.log('\n⚠️  Este usuario no tiene perfil de tutor\n');
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

deleteJoseMenciaTutor();
