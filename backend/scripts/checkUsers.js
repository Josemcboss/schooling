const path = require('path');
const db = require(path.join(__dirname, '..', 'src', 'models'));

async function checkUsers() {
    try {
        console.log('🔧 Conectando a Supabase...');
        await db.sequelize.authenticate();
        console.log('✅ Conectado\n');

        const users = await db.User.findAll({
            attributes: ['id', 'firstName', 'lastName', 'email', 'role', 'createdAt'],
            order: [['createdAt', 'DESC']],
            limit: 10
        });

        console.log(`📊 Total de usuarios en Supabase: ${users.length}\n`);
        
        users.forEach((user, index) => {
            console.log(`${index + 1}. ${user.firstName} ${user.lastName}`);
            console.log(`   Email: ${user.email}`);
            console.log(`   Role:  ${user.role}`);
            console.log(`   ID:    ${user.id}`);
            console.log(`   Creado: ${user.createdAt}\n`);
        });

        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
}

checkUsers();
