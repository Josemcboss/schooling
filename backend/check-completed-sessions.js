const { Sequelize, DataTypes } = require('sequelize');
const config = require('./src/config/database');

const sequelize = new Sequelize(config.development);

async function checkCompletedSessions() {
    try {
        const [sessions] = await sequelize.query(`
            SELECT 
                s.id,
                s.status,
                s.scheduled_start_time,
                s.subject,
                t.user_id as tutor_user_id,
                st.user_id as student_user_id
            FROM sessions s
            JOIN tutors t ON s.tutor_id = t.id
            JOIN students st ON s.student_id = st.id
            WHERE s.tutor_id = (
                SELECT id FROM tutors WHERE user_id = '65780eb7-45e4-442b-8149-7fb7be252287'
            )
            AND s.status = 'completed'
            ORDER BY s.scheduled_start_time DESC
        `);

        console.log('\n=== SESIONES COMPLETADAS ===');
        console.log(`Total: ${sessions.length}\n`);

        for (const session of sessions) {
            console.log(`\n📚 Sesión: ${session.subject}`);
            console.log(`   ID: ${session.id}`);
            console.log(`   Fecha: ${session.scheduled_start_time}`);
            console.log(`   Tutor UserID: ${session.tutor_user_id}`);
            console.log(`   Student UserID: ${session.student_user_id}`);

            // Buscar calificaciones
            const [ratings] = await sequelize.query(`
                SELECT 
                    id,
                    rater_user_id,
                    rated_user_id,
                    rating,
                    comment
                FROM ratings
                WHERE session_id = '${session.id}'
            `);

            console.log(`   \n   📊 Calificaciones (${ratings.length}):`);
            if (ratings.length === 0) {
                console.log('      ❌ No hay calificaciones');
            } else {
                ratings.forEach(r => {
                    const raterType = r.rater_user_id === session.tutor_user_id ? 'TUTOR' : 'ESTUDIANTE';
                    const ratedType = r.rated_user_id === session.tutor_user_id ? 'TUTOR' : 'ESTUDIANTE';
                    console.log(`      - ${raterType} calificó a ${ratedType}: ${r.rating}⭐`);
                    console.log(`        rater_user_id: ${r.rater_user_id}`);
                    console.log(`        rated_user_id: ${r.rated_user_id}`);
                });

                // Verificar si ambos calificaron
                const tutorRated = ratings.some(r => r.rater_user_id === session.tutor_user_id);
                const studentRated = ratings.some(r => r.rater_user_id === session.student_user_id);

                console.log(`\n   🔍 Estado:`);
                console.log(`      Tutor calificó: ${tutorRated ? '✅' : '❌'}`);
                console.log(`      Estudiante calificó: ${studentRated ? '✅' : '❌'}`);
                console.log(`      Se mostrará en "Completadas": ${!(tutorRated && studentRated) ? '✅ SÍ' : '❌ NO (ambos calificaron)'}`);
            }
        }

        await sequelize.close();
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

checkCompletedSessions();
