/**
 * Manejo del formulario de inicio de sesión
 * Conectado al backend API
 */

document.addEventListener('DOMContentLoaded', () => {
  const form = document.querySelector('.formulario-login');
  const emailInput = document.getElementById('usuario');
  const forgotPasswordLink = document.getElementById('forgot-password-link');
  
  if (form) {
    form.addEventListener('submit', handleLogin);
  }

  // Manejar clic en "Olvidé mi contraseña"
  if (forgotPasswordLink) {
    forgotPasswordLink.addEventListener('click', handleForgotPassword);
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

      // Verificar si hay una URL de redirección guardada
      const redirectUrl = localStorage.getItem('redirectAfterLogin');
      
      // Redirigir según el rol del usuario o a la URL guardada
      setTimeout(() => {
        if (redirectUrl) {
          // Limpiar la URL de redirección guardada
          localStorage.removeItem('redirectAfterLogin');
          window.location.href = redirectUrl;
        } else if (user.role === 'student') {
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

/**
 * Manejar "Olvidé mi contraseña"
 */
async function handleForgotPassword(event) {
  event.preventDefault();
  
  const { value: email } = await Swal.fire({
    title: 'Recuperar contraseña',
    text: 'Ingresa tu email para recibir instrucciones de recuperación',
    input: 'email',
    inputPlaceholder: 'tu@email.com',
    showCancelButton: true,
    confirmButtonText: 'Enviar',
    cancelButtonText: 'Cancelar',
    confirmButtonColor: '#667eea',
    inputValidator: (value) => {
      if (!value) {
        return 'Debes ingresar un email';
      }
      if (!isValidEmail(value)) {
        return 'Email no válido';
      }
    }
  });

  if (email) {
    try {
      // Mostrar loading
      Swal.fire({
        title: 'Enviando...',
        text: 'Por favor espera',
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        }
      });

      // Llamar al endpoint de recuperación de contraseña
      const response = await fetch(`${CONFIG.API_BASE_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email })
      });

      const data = await response.json();

      if (response.ok) {
        await Swal.fire({
          icon: 'success',
          title: '¡Email enviado!',
          text: 'Revisa tu correo para restablecer tu contraseña',
          confirmButtonColor: '#667eea'
        });
      } else {
        await Swal.fire({
          icon: 'error',
          title: 'Error',
          text: data.message || 'No se pudo enviar el email. Intenta nuevamente.',
          confirmButtonColor: '#667eea'
        });
      }
    } catch (error) {
      console.error('Forgot password error:', error);
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Ocurrió un error. Por favor intenta nuevamente.',
        confirmButtonColor: '#667eea'
      });
    }
  }
}
