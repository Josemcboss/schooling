const { sequelize } = require('./src/models');

(async () => {
  try {
    console.log('📋 Creando tabla bank_accounts...');
    
    // Crear la tabla bank_accounts
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS bank_accounts (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tutor_id UUID NOT NULL REFERENCES tutors(id) ON DELETE CASCADE,
        bank_name VARCHAR(100) NOT NULL,
        account_type VARCHAR(20) NOT NULL CHECK (account_type IN ('corriente', 'ahorros')),
        account_number VARCHAR(50) NOT NULL,
        document_type VARCHAR(20) NOT NULL CHECK (document_type IN ('cedula', 'pasaporte')),
        document_number VARCHAR(50) NOT NULL,
        beneficiary_email VARCHAR(255) NOT NULL,
        is_active BOOLEAN DEFAULT true,
        is_primary BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    console.log('✅ Tabla bank_accounts creada');
    
    // Crear índices
    await sequelize.query(`CREATE INDEX IF NOT EXISTS idx_bank_accounts_tutor_id ON bank_accounts(tutor_id);`);
    await sequelize.query(`CREATE INDEX IF NOT EXISTS idx_bank_accounts_is_active ON bank_accounts(is_active);`);
    await sequelize.query(`CREATE INDEX IF NOT EXISTS idx_bank_accounts_tutor_primary ON bank_accounts(tutor_id, is_primary);`);
    
    console.log('✅ Índices creados');
    
    // Verificar la tabla
    const [result] = await sequelize.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'bank_accounts' 
      ORDER BY ordinal_position;
    `);
    
    console.log('\n📋 Columnas en bank_accounts:');
    result.forEach(col => {
      console.log(`  - ${col.column_name}: ${col.data_type}`);
    });
    
    console.log('\n✅ Migración completada exitosamente');
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error en migración:', error.message);
    console.error(error);
    process.exit(1);
  }
})();
