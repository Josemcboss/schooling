require('dotenv').config({ path: require('path').join(__dirname, '.env') });
const { Sequelize } = require('sequelize');
const config = require('./src/config/database');

const sequelize = new Sequelize(config.development);

(async () => {
  try {
    console.log('=== VERIFICANDO INTEGRIDAD DE DATOS ===\n');
    
    // Verificar si hay pagos sin sesión (huérfanos)
    const [orphanPayments] = await sequelize.query(`
      SELECT p.id, p.session_id, p.amount, p.tutor_earnings, p.status, p.created_at
      FROM payments p
      LEFT JOIN sessions s ON p.session_id = s.id
      WHERE s.id IS NULL
    `);
    
    console.log(`Pagos huérfanos (sin sesión): ${orphanPayments.length}`);
    if (orphanPayments.length > 0) {
      console.log('\nDETALLE DE PAGOS HUÉRFANOS:');
      orphanPayments.forEach((p, i) => {
        console.log(`${i + 1}. Payment ${p.id}`);
        console.log(`   Session ID (eliminada): ${p.session_id}`);
        console.log(`   Amount: $${p.amount}`);
        console.log(`   Tutor Earnings: $${p.tutor_earnings}`);
        console.log(`   Status: ${p.status}`);
        console.log(`   Created: ${p.created_at}`);
        console.log('');
      });
    }
    
    // Verificar sesiones completadas actuales
    const [completedSessions] = await sequelize.query(`
      SELECT id, title, status, scheduled_start_time, created_at
      FROM sessions
      WHERE tutor_id = '40a50adf-a507-4f7f-ad92-6d5a31dd0555'
      AND status = 'completed'
      ORDER BY created_at DESC
    `);
    
    console.log(`\nSesiones completadas activas: ${completedSessions.length}`);
    completedSessions.forEach((s, i) => {
      console.log(`${i + 1}. ${s.id} - ${s.title || 'Sin título'}`);
    });
    
    // Verificar pagos para el tutor
    const [allPayments] = await sequelize.query(`
      SELECT id, session_id, amount, tutor_earnings, status, created_at
      FROM payments
      WHERE tutor_id = '40a50adf-a507-4f7f-ad92-6d5a31dd0555'
      ORDER BY created_at DESC
    `);
    
    console.log(`\nTotal de pagos del tutor: ${allPayments.length}`);
    allPayments.forEach((p, i) => {
      console.log(`${i + 1}. Payment ${p.id.substring(0, 8)}... - Session ${p.session_id.substring(0, 8)}... - $${p.tutor_earnings} (${p.status})`);
    });
    
    await sequelize.close();
    process.exit(0);
  } catch (e) {
    console.error('Error:', e.message);
    process.exit(1);
  }
})();
