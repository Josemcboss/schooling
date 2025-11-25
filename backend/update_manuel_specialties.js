const { Tutor } = require('./src/models/index');

(async () => {
    try {
        await Tutor.update(
            { specialties: ['Álgebra'] },
            { where: { id: '287739b1-d00d-42de-8077-66f553f460df' } }
        );

        console.log('\n✅ Especialidades de Manuel Pérez actualizadas');
        console.log('📚 Nueva especialidad: Álgebra únicamente\n');

        const tutor = await Tutor.findByPk('287739b1-d00d-42de-8077-66f553f460df');
        console.log('Especialidades actuales:', tutor.specialties);
        console.log('');

        process.exit(0);
    } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
})();
