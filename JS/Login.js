/**
 * Manejo del formulario de inicio de sesión
 * Conectado al backend API
 */

document.addEventListener('DOMContentLoaded', () => {
  const form = document.querySelector('.formulario-login');
  const emailInput = document.getElementById('usuario');
  
  if (form) {
    form.addEventListener('submit', handleLogin);
  }

  // Personalizar mensajes de validación de email
  if (emailInput) {
    emailInput.addEventListener('invalid', (event) => {
      if (emailInput.validity.typeMismatch) {
        emailInput.setCustomValidity('Por favor ingresa un email válido');
      } else if (emailInput.validity.valueMissing) {
        emailInput.setCustomValidity('El email es requerido');
      }
    }, true);

    emailInput.addEventListener('input', () => {
      emailInput.setCustomValidity('');
    });
  }
});

async function handleLogin(event) {
  event.preventDefault();

  // Obtener los valores ingresados por el usuario
  const email = document.getElementById('usuario').value.trim();
  const password = document.getElementById('contraseña').value;

  // Validar campos
  if (!email || !password) {
    showError('Por favor completa todos los campos');
    return;
  }

  // Validar formato de email
  if (!isValidEmail(email)) {
    showError('Por favor ingresa un email válido');
    return;
  }

  // Deshabilitar botón y mostrar loading
  const submitBtn = event.target.querySelector('button[type="submit"]');
  const originalText = submitBtn.textContent;
  submitBtn.disabled = true;
  submitBtn.textContent = 'Iniciando sesión...';

  try {
    // Intentar login con el backend
    const response = await authService.login(email, password);

    if (response.success) {
      const user = response.data.user;
      
      // Mostrar mensaje de bienvenida
      showSuccess(`¡Bienvenido ${user.firstName} ${user.lastName}!`);

      // Conectar Socket.io
      if (socketClient) {
        socketClient.connect();
      }

      // Redirigir según el rol del usuario
      setTimeout(() => {
        if (user.role === 'student') {
          window.location.href = '/HTML/Main.html';
        } else if (user.role === 'tutor') {
          window.location.href = '/HTML/Main_tuto.html';
        } else if (user.role === 'admin') {
          window.location.href = '/HTML/Admin_Reportes.html';
        } else {
          window.location.href = '/HTML/Main.html';
        }
      }, 1000);
    }
  } catch (error) {
    console.error('Login error:', error);
    showError(error.message || 'Error al iniciar sesión. Por favor intenta nuevamente.');
    
    // Restaurar botón
    submitBtn.disabled = false;
    submitBtn.textContent = originalText;
  }
}

/**
 * Validar formato de email
 */
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Mostrar mensaje de error
 */
function showError(message) {
  // Si existe un contenedor de mensajes
  const messageContainer = document.getElementById('message-container');
  if (messageContainer) {
    messageContainer.innerHTML = `
      <div class="alert alert-error">
        <span>${message}</span>
      </div>
    `;
    messageContainer.style.display = 'block';
  } else {
    // Si no existe, usar alert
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

