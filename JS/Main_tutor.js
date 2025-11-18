// Función para cargar materias según la categoría seleccionada
function loadSubjects(category) {
    let subjects = [];

    // Determina las materias según la categoría
    if (category === 'Matemáticas') {
        subjects = ['Álgebra', 'Cálculo', 'Geometría'];
    } else if (category === 'Física') {
        subjects = ['Mecánica', 'Termodinámica', 'Electromagnetismo'];
    } else if (category === 'Química') {
        subjects = ['Química Orgánica', 'Química Inorgánica', 'Físicoquímica'];
    } else if (category === 'Biología') {
        subjects = ['Genética', 'Bioquímica', 'Ecología'];
    }

    // Actualiza el selector de materias
    let materiasSelect = document.getElementById('materias');
    materiasSelect.innerHTML = '<option value="">Seleccione una materia</option>'; // Resetea las opciones

    subjects.forEach(function(subject) {
        let option = document.createElement('option');
        option.value = subject;
        option.textContent = subject;
        materiasSelect.appendChild(option);
    });

    // Actualiza la lista de estudiantes
    loadStudents();
}

// Función para cargar los estudiantes según la materia seleccionada
function loadStudents() {
    let subject = document.getElementById('materias').value;
    let studentList = document.getElementById('student-list');

    if (!subject) {
        studentList.innerHTML = '<p class="text-muted">Seleccione una materia para ver los estudiantes disponibles.</p>';
        return;
    }

    // Ejemplo de estudiantes por materia
    let students = [];
    if (subject === 'Álgebra') {
        students = [
            { name: 'Estudiante Juan', image: '/Imagenes/chamaco2.png' },
            { name: 'Estudiante Ana', image: '/Imagenes/chamaco1.png' },
            { name: 'Estudiante Carlos', image: '/Imagenes/chamaco4.png' }
        ];
    } else if (subject === 'Mecánica') {
        students = [
            { name: 'Estudiante Luis', image: '/Imagenes/chamaco6.png' },
            { name: 'Estudiante Marta', image: '/Imagenes/chamaco7.png' },
            { name: 'Estudiante Clara', image: '/Imagenes/chamaco8.png' }
        ];
    } else if (subject === 'Genética') {
        students = [
            { name: 'Estudiante Paula', image: '/Imagenes/chamaco9.png' },
            { name: 'Estudiante Tomás', image: '/Imagenes/chamaco10.png' },
            { name: 'Estudiante Elena', image: '/Imagenes/chamaco11.png' }
        ];
    }

    // Muestra los estudiantes usando tarjetas de Bootstrap
    if (students.length === 0) {
        studentList.innerHTML = '<p class="text-muted">No hay estudiantes disponibles para esta materia.</p>';
    } else {
        studentList.innerHTML = students.map(function(student) {
            return `
                <div class="card mb-3">
                    <div class="row g-0">
                        <div class="col-md-4">
                            <img src="${student.image}" class="img-fluid rounded-start" alt="${student.name}">
                        </div>
                        <div class="col-md-8">
                            <div class="card-body">
                                <h5 class="card-title">${student.name}</h5>
                                <p class="card-text">Información adicional sobre el estudiante.</p>
                                <p class="card-text"><small class="text-muted">Materia: ${subject}</small></p>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }
}

// Función de búsqueda (opcional)
function searchStudents() {
    let searchTerm = document.getElementById('searchInput').value.toLowerCase();
    let studentList = document.getElementById('student-list');
    
    // Filtra los estudiantes según la búsqueda (ejemplo simple)
    let students = [
        { name: 'Estudiante Juan', image: 'https://via.placeholder.com/150' },
        { name: 'Estudiante Ana', image: 'https://via.placeholder.com/150' },
        { name: 'Estudiante Carlos', image: 'https://via.placeholder.com/150' },
        { name: 'Estudiante Luis', image: 'https://via.placeholder.com/150' },
        { name: 'Estudiante Marta', image: 'https://via.placeholder.com/150' },
        { name: 'Estudiante Clara', image: 'https://via.placeholder.com/150' }
    ];
    let filteredStudents = students.filter(function(student) {
        return student.name.toLowerCase().includes(searchTerm);
    });

    if (filteredStudents.length === 0) {
        studentList.innerHTML = '<p class="text-muted">No se encontraron resultados.</p>';
    } else {
        studentList.innerHTML = filteredStudents.map(function(student) {
            return `
                <div class="card mb-3">
                    <div class="row g-0">
                        <div class="col-md-4">
                            <img src="${student.image}" class="img-fluid rounded-start" alt="${student.name}">
                        </div>
                        <div class="col-md-8">
                            <div class="card-body">
                                <h5 class="card-title">${student.name}</h5>
                                <p class="card-text">Información adicional sobre el estudiante.</p>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }
}
