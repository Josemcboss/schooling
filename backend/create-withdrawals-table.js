const { Sequelize } = require('sequelize');
const config = require('./src/config/database');

const env = process.env.NODE_ENV || 'development';
const dbConfig = config[env];

const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  {
    host: dbConfig.host,
    port: dbConfig.port,
    dialect: dbConfig.dialect,
    logging: console.log,
    dialectOptions: dbConfig.dialectOptions || {}
  }
);

async function createWithdrawalsTable() {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established');

    // Create ENUM types first
    await sequelize.query(`
      DO $$ BEGIN
        CREATE TYPE withdrawal_status AS ENUM ('pending', 'processing', 'completed', 'rejected', 'cancelled');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    await sequelize.query(`
      DO $$ BEGIN
        CREATE TYPE withdrawal_method AS ENUM ('bank_transfer', 'paypal', 'stripe');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    console.log('✅ ENUM types created');

    // Create withdrawals table
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS withdrawals (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        tutor_id UUID NOT NULL REFERENCES tutors(id) ON DELETE CASCADE,
        amount DECIMAL(10, 2) NOT NULL CHECK (amount >= 10.00),
        currency VARCHAR(3) NOT NULL DEFAULT 'USD',
        status withdrawal_status NOT NULL DEFAULT 'pending',
        method withdrawal_method NOT NULL DEFAULT 'bank_transfer',
        account_details JSONB,
        processed_at TIMESTAMP,
        notes TEXT,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);

    console.log('✅ Withdrawals table created');

    // Create indexes
    await sequelize.query(`CREATE INDEX IF NOT EXISTS idx_withdrawals_tutor_id ON withdrawals(tutor_id);`);
    await sequelize.query(`CREATE INDEX IF NOT EXISTS idx_withdrawals_status ON withdrawals(status);`);
    await sequelize.query(`CREATE INDEX IF NOT EXISTS idx_withdrawals_created_at ON withdrawals(created_at);`);

    console.log('✅ Indexes created');
    console.log('🎉 Withdrawals table setup complete!');
    
    await sequelize.close();
  } catch (error) {
    console.error('❌ Error creating withdrawals table:', error);
    process.exit(1);
  }
}

createWithdrawalsTable();
