// Datos simulados (igual que en el ejemplo anterior)
const data = {
    Matemáticas: {
        profesores: [
            { 
                nombre: "Angel Aquino", 
                materia: "Álgebra", 
                horario: "7:00 AM - 9:00 PM", 
                precio: "RD$800 x Hora", 
                profile: {
                    descripcion: "Ángel Aquino es un tutor con más de 5 años de experiencia en álgebra.",
                    experiencia: "5 años",
                    contacto: "angel@ejemplo.com"
                }
            },
            { 
                nombre: "María Pérez", 
                materia: "Cálculo I", 
                horario: "2:00 PM - 5:00 PM", 
                precio: "RD$750 x Hora", 
                profile: {
                    descripcion: "María Pérez es experta en Cálculo con un enfoque práctico.",
                    experiencia: "3 años",
                    contacto: "maria@ejemplo.com"
                }
            }
        ]
    },
    // Otros profesores de diferentes categorías...
};

// Obtener el nombre del tutor desde los parámetros de la URL
const urlParams = new URLSearchParams(window.location.search);
const tutorName = urlParams.get('tutor');  // Por ejemplo, 'Angel Aquino'

// Buscar el tutor en los datos
const tutor = data.Matemáticas.profesores.find(p => p.nombre === tutorName);

// Mostrar los detalles del tutor en la página
if (tutor) {
    document.getElementById('nombre-tutor').innerText = tutor.nombre;
    document.getElementById('descripcion-tutor').innerText = tutor.profile.descripcion;
    document.getElementById('experiencia-tutor').innerText = tutor.profile.experiencia;
    document.getElementById('contacto-tutor').innerText = tutor.profile.contacto;
}
