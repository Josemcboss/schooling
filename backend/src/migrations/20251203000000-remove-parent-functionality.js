const { DataTypes } = require('sequelize');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Primero limpiar cualquier tipo enum_users_role_old residual
    try {
      await queryInterface.sequelize.query(`DROP TYPE IF EXISTS enum_users_role_old;`);
    } catch (e) {
      console.log('No old enum type to clean up');
    }
    
    // Primero verificar si existe la columna parent_id
    const results = await queryInterface.sequelize.query(`
      SELECT column_name FROM information_schema.columns 
      WHERE table_name = 'students' AND column_name = 'parent_id';
    `, { type: Sequelize.QueryTypes.SELECT });
    
    if (results && results.length > 0) {
      // Eliminar restricción de clave foránea en students si existe
      try {
        await queryInterface.removeConstraint('students', 'students_parent_id_fkey');
      } catch (e) {
        console.log('Constraint students_parent_id_fkey not found, skipping...');
      }
      
      // Eliminar columna parent_id de la tabla students
      await queryInterface.removeColumn('students', 'parent_id');
    }
    
    // Verificar si existe tabla parents
    const parentTable = await queryInterface.sequelize.query(`
      SELECT table_name FROM information_schema.tables 
      WHERE table_name = 'parents';
    `, { type: Sequelize.QueryTypes.SELECT });
    
    if (parentTable && parentTable.length > 0) {
      // Eliminar tabla parents
      await queryInterface.dropTable('parents');
    }
    
    // Verificar si hay usuarios con rol 'parent' y cambiarlos a 'student'
    try {
      await queryInterface.sequelize.query(`
        UPDATE users SET role = 'student' WHERE role = 'parent';
      `);
    } catch (e) {
      console.log('No parent users to update or parent role does not exist');
    }
    
    // Verificar si el enum actual contiene 'parent'
    const enumValues = await queryInterface.sequelize.query(`
      SELECT enumlabel FROM pg_enum 
      WHERE enumtypid = (SELECT oid FROM pg_type WHERE typname = 'enum_users_role');
    `, { type: Sequelize.QueryTypes.SELECT });
    
    const hasParentRole = enumValues && enumValues.some(v => v.enumlabel === 'parent');
    
    if (hasParentRole) {
      // Eliminar el default antes de cambiar el tipo
      await queryInterface.sequelize.query(`
        ALTER TABLE users ALTER COLUMN role DROP DEFAULT;
      `);
      
      // Modificar enum de role en tabla users para eliminar 'parent'
      await queryInterface.sequelize.query(`
        ALTER TYPE enum_users_role RENAME TO enum_users_role_old;
      `);
      
      await queryInterface.sequelize.query(`
        CREATE TYPE enum_users_role AS ENUM('student', 'tutor', 'admin');
      `);
      
      await queryInterface.sequelize.query(`
        ALTER TABLE users 
        ALTER COLUMN role TYPE enum_users_role 
        USING role::text::enum_users_role;
      `);
      
      await queryInterface.sequelize.query(`
        DROP TYPE enum_users_role_old;
      `);
      
      // Restaurar el default
      await queryInterface.sequelize.query(`
        ALTER TABLE users ALTER COLUMN role SET DEFAULT 'student';
      `);
    } else {
      console.log('Enum already does not contain parent role, skipping enum modification');
    }
  },

  down: async (queryInterface, Sequelize) => {
    // Limpiar tipos residuales
    try {
      await queryInterface.sequelize.query(`DROP TYPE IF EXISTS enum_users_role_old;`);
    } catch (e) {}
    
    // Verificar si el enum actual NO contiene 'parent'
    const enumValues = await queryInterface.sequelize.query(`
      SELECT enumlabel FROM pg_enum 
      WHERE enumtypid = (SELECT oid FROM pg_type WHERE typname = 'enum_users_role');
    `, { type: Sequelize.QueryTypes.SELECT });
    
    const hasParentRole = enumValues && enumValues.some(v => v.enumlabel === 'parent');
    
    if (!hasParentRole) {
      // Eliminar default
      await queryInterface.sequelize.query(`
        ALTER TABLE users ALTER COLUMN role DROP DEFAULT;
      `);
      
      // Recrear enum con 'parent'
      await queryInterface.sequelize.query(`
        ALTER TYPE enum_users_role RENAME TO enum_users_role_old;
      `);
      
      await queryInterface.sequelize.query(`
        CREATE TYPE enum_users_role AS ENUM('student', 'tutor', 'admin', 'parent');
      `);
      
      await queryInterface.sequelize.query(`
        ALTER TABLE users 
        ALTER COLUMN role TYPE enum_users_role 
        USING role::text::enum_users_role;
      `);
      
      await queryInterface.sequelize.query(`
        DROP TYPE enum_users_role_old;
      `);
      
      // Restaurar default
      await queryInterface.sequelize.query(`
        ALTER TABLE users ALTER COLUMN role SET DEFAULT 'student';
      `);
    }
    
    // Verificar si tabla parents no existe antes de crearla
    const parentTable = await queryInterface.sequelize.query(`
      SELECT table_name FROM information_schema.tables 
      WHERE table_name = 'parents';
    `, { type: Sequelize.QueryTypes.SELECT });
    
    if (!parentTable || parentTable.length === 0) {
      // Recrear tabla parents
      await queryInterface.createTable('parents', {
        id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true
        },
        user_id: {
          type: DataTypes.UUID,
          allowNull: false,
          unique: true,
          references: {
            model: 'users',
            key: 'id'
          },
          onDelete: 'CASCADE'
        },
        children_count: {
          type: DataTypes.INTEGER,
          defaultValue: 0
        },
        created_at: {
          allowNull: false,
          type: DataTypes.DATE
        },
        updated_at: {
          allowNull: false,
          type: DataTypes.DATE
        }
      });
    }
    
    // Verificar si columna parent_id no existe
    const parentIdColumn = await queryInterface.sequelize.query(`
      SELECT column_name FROM information_schema.columns 
      WHERE table_name = 'students' AND column_name = 'parent_id';
    `, { type: Sequelize.QueryTypes.SELECT });
    
    if (!parentIdColumn || parentIdColumn.length === 0) {
      // Recrear columna parent_id en students
      await queryInterface.addColumn('students', 'parent_id', {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: 'parents',
          key: 'id'
        },
        onDelete: 'SET NULL'
      });
    }
  }
};
