const { sequelize } = require('../src/models');

async function addParentIdColumn() {
  try {
    console.log('🔧 Verificando columna parent_id en tabla students...');
    
    const queryInterface = sequelize.getQueryInterface();
    
    // Verificar si la columna ya existe
    const tableDescription = await queryInterface.describeTable('students');
    
    if (tableDescription.parent_id) {
      console.log('✅ La columna parent_id ya existe en la tabla students');
    } else {
      console.log('⚠️  La columna parent_id no existe. Agregando...');
      
      // Agregar la columna
      await queryInterface.addColumn('students', 'parent_id', {
        type: sequelize.Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'parents',
          key: 'id'
        },
        onDelete: 'SET NULL'
      });
      
      console.log('✅ Columna parent_id agregada exitosamente a la tabla students');
    }
    
    // Mostrar estructura actualizada
    const updatedDescription = await queryInterface.describeTable('students');
    console.log('\n📋 Estructura de la tabla students:');
    console.log(Object.keys(updatedDescription).join(', '));
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error);
  } finally {
    await sequelize.close();
    process.exit();
  }
}

addParentIdColumn();
