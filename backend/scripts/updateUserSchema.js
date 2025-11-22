const { User } = require('../src/models');
const logger = require('../src/utils/logger');
const db = require('../src/models');

async function updateSchema() {
  try {
    logger.info('Iniciando actualización del esquema de la tabla Users...');
    
    // Intentar sincronizar solo el modelo User con alter: true
    // Esto debería modificar la columna avatar de STRING(500) a TEXT
    await User.sync({ alter: true });
    
    logger.info('Tabla Users actualizada correctamente.');
    
    // Cerrar conexión
    await db.sequelize.close();
  } catch (error) {
    logger.error('Error actualizando la tabla Users:', error);
    process.exit(1);
  }
}

updateSchema();
