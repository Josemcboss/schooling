const { sequelize } = require('../src/models');

async function setupDatabase() {
  try {
    console.log('🔧 Configurando base de datos...\n');
    
    const queryInterface = sequelize.getQueryInterface();
    
    // 1. Verificar/crear tabla Parents
    console.log('1️⃣  Verificando tabla parents...');
    const tables = await queryInterface.showAllTables();
    
    if (!tables.includes('parents') && !tables.includes('Parents')) {
      console.log('⚠️  Tabla parents no existe. Creando...');
      
      await queryInterface.createTable('parents', {
        id: {
          type: sequelize.Sequelize.UUID,
          defaultValue: sequelize.Sequelize.UUIDV4,
          primaryKey: true
        },
        user_id: {
          type: sequelize.Sequelize.UUID,
          allowNull: false,
          unique: true,
          references: {
            model: 'users',
            key: 'id'
          },
          onDelete: 'CASCADE'
        },
        children_count: {
          type: sequelize.Sequelize.INTEGER,
          defaultValue: 0
        },
        created_at: {
          allowNull: false,
          type: sequelize.Sequelize.DATE,
          defaultValue: sequelize.Sequelize.literal('CURRENT_TIMESTAMP')
        },
        updated_at: {
          allowNull: false,
          type: sequelize.Sequelize.DATE,
          defaultValue: sequelize.Sequelize.literal('CURRENT_TIMESTAMP')
        }
      });
      
      console.log('✅ Tabla parents creada exitosamente');
    } else {
      console.log('✅ Tabla parents ya existe');
    }
    
    // 2. Verificar/agregar columna parent_id a students
    console.log('\n2️⃣  Verificando columna parent_id en students...');
    const studentsDescription = await queryInterface.describeTable('students');
    
    if (studentsDescription.parent_id) {
      console.log('✅ La columna parent_id ya existe en students');
    } else {
      console.log('⚠️  Columna parent_id no existe. Agregando...');
      
      await queryInterface.addColumn('students', 'parent_id', {
        type: sequelize.Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'parents',
          key: 'id'
        },
        onDelete: 'SET NULL'
      });
      
      console.log('✅ Columna parent_id agregada a students');
    }
    
    // 3. Mostrar resumen
    console.log('\n📋 Resumen de configuración:');
    const finalTables = await queryInterface.showAllTables();
    console.log('Tablas en base de datos:', finalTables.join(', '));
    
    const finalStudentsDescription = await queryInterface.describeTable('students');
    console.log('\nColumnas en students:', Object.keys(finalStudentsDescription).join(', '));
    
    console.log('\n✅ Configuración completada exitosamente');
    
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    console.error(error);
  } finally {
    await sequelize.close();
    process.exit();
  }
}

setupDatabase();
