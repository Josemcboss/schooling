/**
 * Manejo del formulario de registro
 * Conectado al backend API
 */

document.addEventListener('DOMContentLoaded', () => {
    const form = document.querySelector('.formulario-registro');
    if (form) {
        form.addEventListener('submit', handleRegister);
    }

    // Restaurar datos del formulario si existen
    restoreFormData();

    // Guardar datos mientras el usuario escribe
    const formFields = document.querySelectorAll('.formulario-registro input, .formulario-registro select, .formulario-registro textarea');
    formFields.forEach(field => {
        field.addEventListener('input', saveFormData);
    });

    // Manejar mostrar/ocultar campos adicionales según el rol
    const rolSelect = document.getElementById('rol');
    if (rolSelect) {
        rolSelect.addEventListener('change', handleRoleChange);
        handleRoleChange(); // Ejecutar al cargar
    }

    // Vista previa de la imagen
    const avatarInput = document.getElementById('avatar');
    const avatarPreview = document.getElementById('avatar-preview');
    
    if (avatarInput && avatarPreview) {
        avatarInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    const img = avatarPreview.querySelector('img');
                    img.src = e.target.result;
                    avatarPreview.style.display = 'block';
                }
                reader.readAsDataURL(file);
            } else {
                avatarPreview.style.display = 'none';
            }
        });
    }
});

async function handleRegister(event) {
    event.preventDefault();

    try {
        // Obtener los valores de los campos
        const firstName = document.getElementById('nombres').value.trim();
        const lastName = document.getElementById('apellidos').value.trim();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('contraseña').value;
        const confirmPassword = document.getElementById('confirmar-contraseña').value;
        const role = document.getElementById('rol').value;
        const avatarInput = document.getElementById('avatar');

        // Validar campos obligatorios
        if (!firstName || !lastName || !email || !password || !confirmPassword || !role) {
            throw new Error('Todos los campos obligatorios deben estar completos.');
        }

        // Validar formato del email
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            throw new Error('El correo electrónico tiene un formato inválido.');
        }

        // Validar contraseñas
        if (password !== confirmPassword) {
            throw new Error('Las contraseñas no coinciden.');
        }

        // Procesar imagen si existe
        let avatar = null;
        if (avatarInput && avatarInput.files[0]) {
            const file = avatarInput.files[0];
            // Validar tamaño (max 5MB)
            if (file.size > 5 * 1024 * 1024) {
                throw new Error('La imagen es demasiado grande. Máximo 5MB.');
            }
            avatar = await convertToBase64(file);
        }

        // Mostrar loading
        const submitBtn = event.target.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.disabled = true;
        submitBtn.textContent = 'Registrando...';

        try {
            // Llamar al servicio de registro
            const response = await authService.register({
                firstName,
                lastName,
                email,
                password,
                role,
                avatar, // Enviar avatar en base64
                // Datos adicionales para estudiante
                ...(role === 'student' && {
                    tutorEmail: document.getElementById('reportes-tutoria').value.trim(),
                    academicBackground: document.getElementById('formacion').value.trim()
                }),
                // Datos adicionales para tutor
                ...(role === 'tutor' && {
                    // Agregar campos específicos de tutor si existen
                })
            });

            if (response.success) {
                // Mostrar éxito y redirigir
                await Swal.fire({
                    icon: 'success',
                    title: '¡Registro exitoso!',
                    text: 'Tu cuenta ha sido creada correctamente.',
                    timer: 2000,
                    showConfirmButton: false
                });
                
                // Redirigir al login
                window.location.href = '/HTML/Log in.html';
            }
        } catch (error) {
            throw error;
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        }

    } catch (error) {
        console.error('Error en registro:', error);
        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: error.message || 'Ocurrió un error durante el registro'
        });
    }
}

// Función auxiliar para convertir File a Base64
const convertToBase64 = (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
    });
};


        // Validar que las contraseñas coincidan
        if (password !== confirmPassword) {
            throw new Error('Las contraseñas no coinciden.');
        }

        // Validar fortaleza de contraseña
        if (password.length < 6) {
            throw new Error('La contraseña debe tener al menos 6 caracteres.');
        }

        if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)) {
            throw new Error('La contraseña debe contener al menos una mayúscula, una minúscula y un número.');
        }

        // Deshabilitar botón y mostrar loading
        const submitBtn = event.target.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.disabled = true;
        submitBtn.textContent = 'Registrando...';

        // Preparar datos para enviar al backend
        const userData = {
            firstName,
            lastName,
            email,
            password,
            role
        };

        // Registrar usuario en el backend
        const response = await authService.register(userData);

        if (response.success) {
            // Limpiar datos temporales
            localStorage.removeItem('formData');

            // Mostrar mensaje de éxito
            showSuccess('¡Registro exitoso! Revisa tu correo para verificar tu cuenta.');

            // Redirigir al login después de 2 segundos
            setTimeout(() => {
                window.location.href = 'Login.html';
            }, 2000);
        }
    } catch (error) {
        console.error('Register error:', error);
        showError(error.message || 'Error al registrar. Por favor intenta nuevamente.');

        // Restaurar botón
        const submitBtn = event.target.querySelector('button[type="submit"]');
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Registrarse';
        }
    }
}

/**
 * Manejar cambio de rol
 */
function handleRoleChange() {
    const role = document.getElementById('rol')?.value;
    const tutorFields = document.querySelectorAll('.tutor-only');

    if (tutorFields.length > 0) {
        tutorFields.forEach(field => {
            field.style.display = role === 'tutor' ? 'block' : 'none';
        });
    }
}

/**
 * Guardar datos del formulario en localStorage
 */
function saveFormData() {
    try {
        const formData = {};
        const fields = document.querySelectorAll('.formulario-registro input, .formulario-registro select, .formulario-registro textarea');
        
        fields.forEach(field => {
            if (field.type !== 'password') { // No guardar contraseñas
                formData[field.id] = field.value;
            }
        });
        
        localStorage.setItem('formData', JSON.stringify(formData));
    } catch (error) {
        console.error('Error al guardar los datos del formulario:', error);
    }
}

/**
 * Restaurar datos del formulario desde localStorage
 */
function restoreFormData() {
    try {
        const savedData = localStorage.getItem('formData');
        if (savedData) {
            const formData = JSON.parse(savedData);
            
            Object.keys(formData).forEach(key => {
                const field = document.getElementById(key);
                if (field && field.type !== 'password') {
                    field.value = formData[key];
                }
            });
        }
    } catch (error) {
        console.error('Error al restaurar los datos del formulario:', error);
    }
}

/**
 * Mostrar mensaje de error
 */
function showError(message) {
    const messageContainer = document.getElementById('message-container');
    if (messageContainer) {
        messageContainer.innerHTML = `
            <div class="alert alert-error">
                <span>${message}</span>
            </div>
        `;
        messageContainer.style.display = 'block';
        
        // Auto-ocultar después de 5 segundos
        setTimeout(() => {
            messageContainer.style.display = 'none';
        }, 5000);
    } else {
        alert(message);
    }
}

/**
 * Mostrar mensaje de éxito
 */
function showSuccess(message) {
    const messageContainer = document.getElementById('message-container');
    if (messageContainer) {
        messageContainer.innerHTML = `
            <div class="alert alert-success">
                <span>${message}</span>
            </div>
        `;
        messageContainer.style.display = 'block';
    } else {
        alert(message);
    }
}

// Función para generar el contenido CSV
function generateCSV(users) {
    try {
        const header = ["Nombres", "Apellidos", "Email", "Rol", "Formación", "Reportes de Tutoria"];
        const rows = users.map(user => [
            user.nombres,
            user.apellidos,
            user.email,
            user.rol,
            user.formacion || "N/A",
            user.reportesTutoria || "N/A"
        ]);

        // Crear contenido CSV
        let csv = header.join(",") + "\n"; // Encabezado
        rows.forEach(row => {
            csv += row.join(",") + "\n";
        });

        return csv;
    } catch (error) {
        console.error("Error al generar el contenido CSV:", error);
        throw error;
    }
}

// Función para descargar el archivo CSV
function downloadCSV(csvContent) {
    try {
        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const link = document.createElement("a");
        if (link.download !== undefined) { // Verifica si el navegador soporta la descarga
            const url = URL.createObjectURL(blob);
            link.setAttribute("href", url);
            link.setAttribute("download", "usuarios.csv"); // Nombre del archivo CSV
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link); // Elimina el enlace de descarga
        }
    } catch (error) {
        console.error("Error al descargar el archivo CSV:", error);
        throw error;
    }
}

