const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(process.env.DATABASE_URL, {
    dialect: 'postgres',
    logging: false
});

(async () => {
    const [results] = await sequelize.query(
        "SELECT column_name FROM information_schema.columns WHERE table_name = 'users' ORDER BY ordinal_position"
    );
    console.log('\nColumnas de la tabla users:');
    results.forEach(r => console.log('- ' + r.column_name));
    await sequelize.close();
})();
