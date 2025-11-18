// Datos simulados
const data = {
    Matemáticas: {
        materias: ["Álgebra", "Cálculo I", "Cálculo II"],
        profesores: [
            { nombre: "Angel Aquino", materia: "Álgebra", horario: "7:00 AM - 9:00 PM", precio: "RD$1000 x Hora", profileLink: "#profile-angel" },
            { nombre: "María Pérez", materia: "Cálculo I", horario: "2:00 PM - 5:00 PM", precio: "RD$1000 x Hora", profileLink: "#profile-maria" }
        ]
    },
    Física: {
        materias: ["Física I", "Física II"],
        profesores: [
            { nombre: "Nicole Tineo", materia: "Física I", horario: "10:00 AM - 12:00 PM", precio: "RD$1000 x Hora", profileLink: "#profile-nicole" }
        ]
    },
    Química: {
        materias: ["Química Orgánica", "Química Inorgánica"],
        profesores: [
            { nombre: "Andrea Masini", materia: "Química Orgánica", horario: "1:00 PM - 3:00 PM", precio: "RD$1000 x Hora", profileLink: "#profile-andrea" }
        ]
    },
    Biología: {
        materias: ["Biología Celular", "Genética"],
        profesores: [
            { nombre: "Juan Gómez", materia: "Biología Celular", horario: "3:00 PM - 5:00 PM", precio: "RD$1000 x Hora", profileLink: "#profile-juan" }
        ]
    }
};

// Elementos del DOM
const categoryButtons = document.querySelectorAll(".category-btn");
const materiasDropdown = document.getElementById("materias");
const profesorList = document.getElementById("profesor-list");

// Manejar clicks en las categorías
categoryButtons.forEach(button => {
    button.addEventListener("click", () => {
        const category = button.getAttribute("data-category");
        updateDropdown(category);
        updateProfesores(category);
    });
});

// Actualizar dropdown de materias
function updateDropdown(category) {
    const materias = data[category].materias;
    materiasDropdown.innerHTML = "";
    materias.forEach(materia => {
        const option = document.createElement("option");
        option.textContent = materia;
        materiasDropdown.appendChild(option);
    });
}

// Actualizar listado de profesores
function updateProfesores(category) {
    const profesores = data[category].profesores;
    profesorList.innerHTML = ""; // Limpiar el listado de profesores antes de agregar los nuevos
    profesores.forEach(profesor => {
        const card = document.createElement("div");
        card.className = "card mb-3 shadow-sm";
        const nombreArchivo = profesor.nombre.toLowerCase().replace(/ /g, '-') + '.html'; // Generar el nombre del archivo basado en el nombre del profesor
        card.innerHTML = `   
            
                <div class="col-9">
                    <div class="card-body">
                        <h5 class="card-title mb-0">${profesor.nombre}</h5>
                        <p class="card-text mb-0"><small class="text-muted">${profesor.materia}</small></p>
                        <p class="card-text mb-0"><small>${profesor.horario}</small></p>
                        <p class="card-text mb-0 fw-bold">${profesor.precio}</p>
                        <a href="perfil-${nombreArchivo}" class="btn btn-primary mt-2">Ver Perfil</a>
                    </div>
                </div>
            </div>
        `;
        profesorList.appendChild(card);
    });
}

