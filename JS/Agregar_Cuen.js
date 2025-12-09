/**
 * Agregar_Cuen.js - Formulario para agregar cuenta bancaria
 * Permite a tutores registrar sus cuentas bancarias para retiros
 */

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('formAgregarCuenta');
  
  // Inicializar tema
  initializeTheme();

  // Configurar botón de retorno
  const backButton = document.querySelector('.fa-arrow-left').parentElement;
  backButton.addEventListener('click', (e) => {
    e.preventDefault();
    window.location.href = '/HTML/Pago_tutor.html';
  });

  // Mapeo de opciones
  const bankMap = {
    '1': 'Banco de Reservas',
    '2': 'Banco Popular',
    '3': 'Banco BHD León'
  };

  const accountTypeMap = {
    '1': 'corriente',
    '2': 'ahorros'
  };

  const documentTypeMap = {
    '1': 'cedula',
    '2': 'pasaporte'
  };

  // Manejar envío del formulario
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Validar formulario
    if (!form.checkValidity()) {
      form.classList.add('was-validated');
      return;
    }

    const formData = {
      bankName: bankMap[document.getElementById('banco').value],
      accountType: accountTypeMap[document.getElementById('tipoProducto').value],
      accountNumber: document.getElementById('numeroProducto').value,
      documentType: 'cedula', // Por defecto cédula
      documentNumber: '000-0000000-0', // Valor por defecto
      beneficiaryEmail: document.getElementById('correo').value,
      isPrimary: false // Se marcará como primary automáticamente si es la primera cuenta
    };

    try {
      // Mostrar loading
      Swal.fire({
        title: 'Agregando cuenta...',
        text: 'Por favor espera',
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        }
      });

      const response = await apiService.post('/bank-accounts', formData);

      if (response.success) {
        await Swal.fire({
          icon: 'success',
          title: '¡Éxito!',
          text: response.message || 'Cuenta bancaria agregada exitosamente',
          confirmButtonText: 'Aceptar'
        });

        // Redirigir a la página de pagos
        window.location.href = '/HTML/Pago_tutor.html';
      } else {
        throw new Error(response.message || 'Error al agregar la cuenta');
      }

    } catch (error) {
      console.error('Error agregando cuenta bancaria:', error);
      
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message || 'No se pudo agregar la cuenta bancaria. Por favor intenta de nuevo.',
        confirmButtonText: 'Aceptar'
      });
    }
  });

  // Validación en tiempo real para números
  document.getElementById('numeroProducto').addEventListener('input', (e) => {
    e.target.value = e.target.value.replace(/[^\d]/g, '');
  });
});

/**
 * Inicializar tema de la aplicación
 */
function initializeTheme() {
  if (typeof initializeThemeToggle === 'function') {
    initializeThemeToggle('theme-toggle-container');
  }
}
