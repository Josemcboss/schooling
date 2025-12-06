/**
 * Utilidades y funciones helper para el frontend
 */

/**
 * Mostrar mensaje con auto-cierre y botón de cerrar
 */
function showMessage(message, type = 'info', duration = 5000) {
  const container = document.getElementById('message-container');
  if (!container) {
    console.warn('No se encontró #message-container');
    return;
  }

  const alertId = `alert-${Date.now()}`;
  const alertDiv = document.createElement('div');
  alertDiv.id = alertId;
  alertDiv.className = `alert alert-${type}`;
  alertDiv.innerHTML = `
    <span>${message}</span>
    <button class="alert-close" onclick="closeAlert('${alertId}')">&times;</button>
  `;

  container.style.display = 'block';
  container.appendChild(alertDiv);

  // Auto-cerrar después del tiempo especificado
  if (duration > 0) {
    setTimeout(() => {
      closeAlert(alertId);
    }, duration);
  }
}

/**
 * Cerrar alerta específica
 */
function closeAlert(alertId) {
  const alert = document.getElementById(alertId);
  if (alert) {
    alert.classList.add('removing');
    setTimeout(() => {
      alert.remove();
      
      // Ocultar contenedor si no hay más alertas
      const container = document.getElementById('message-container');
      if (container && container.children.length === 0) {
        container.style.display = 'none';
      }
    }, 300);
  }
}

/**
 * Mostrar mensaje de error
 */
function showError(message, duration = 5000) {
  showMessage(message, 'error', duration);
}

/**
 * Mostrar mensaje de éxito
 */
function showSuccess(message, duration = 3000) {
  showMessage(message, 'success', duration);
}

/**
 * Mostrar mensaje de advertencia
 */
function showWarning(message, duration = 4000) {
  showMessage(message, 'warning', duration);
}

/**
 * Mostrar mensaje de información
 */
function showInfo(message, duration = 4000) {
  showMessage(message, 'info', duration);
}

/**
 * Mostrar overlay de carga
 */
function showLoading(message = 'Cargando...') {
  let overlay = document.getElementById('loading-overlay');
  
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'loading-overlay';
    overlay.innerHTML = `
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Cargando...</span>
      </div>
    `;
    document.body.appendChild(overlay);
  }
  
  // Asegurar que sea visible
  overlay.style.display = 'flex';
  overlay.classList.remove('hidden');
}

/**
 * Ocultar overlay de carga
 */
function hideLoading() {
  const overlay = document.getElementById('loading-overlay');
  if (overlay) {
    overlay.style.display = 'none';
    overlay.classList.add('hidden');
  }
}

/**
 * Formatear fecha a texto legible en español
 */
function formatDate(dateString) {
  const date = new Date(dateString);
  const options = { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  };
  return date.toLocaleDateString('es-ES', options);
}

/**
 * Formatear fecha relativa (hace X minutos/horas/días)
 */
function formatRelativeTime(dateString) {
  if (!dateString) return 'Fecha desconocida';
  
  const date = new Date(dateString);
  
  // Validar fecha
  if (isNaN(date.getTime())) {
    return 'Fecha inválida';
  }

  const now = new Date();
  const diffMs = now - date;
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  // Manejar fechas futuras
  if (diffMs < 0) {
    const absDiffSecs = Math.abs(diffSecs);
    const absDiffMins = Math.abs(diffMins);
    const absDiffHours = Math.abs(diffHours);
    const absDiffDays = Math.abs(diffDays);
    
    if (absDiffSecs < 60) return 'En unos segundos';
    if (absDiffMins < 60) return `En ${absDiffMins} minuto${absDiffMins > 1 ? 's' : ''}`;
    if (absDiffHours < 24) return `En ${absDiffHours} hora${absDiffHours > 1 ? 's' : ''}`;
    if (absDiffDays < 7) return `En ${absDiffDays} día${absDiffDays > 1 ? 's' : ''}`;
    return formatDate(dateString);
  }

  if (diffSecs < 60) return 'Hace unos segundos';
  if (diffMins < 60) return `Hace ${diffMins} minuto${diffMins > 1 ? 's' : ''}`;
  if (diffHours < 24) return `Hace ${diffHours} hora${diffHours > 1 ? 's' : ''}`;
  if (diffDays < 7) return `Hace ${diffDays} día${diffDays > 1 ? 's' : ''}`;
  
  return formatDate(dateString);
}

/**
 * Formatear precio en USD
 */
function formatPrice(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount);
}

/**
 * Validar email
 */
function isValidEmail(email) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
}

/**
 * Validar teléfono
 */
function isValidPhone(phone) {
  const regex = /^[\d\s\-\+\(\)]+$/;
  return regex.test(phone) && phone.replace(/\D/g, '').length >= 10;
}

/**
 * Truncar texto
 */
function truncateText(text, maxLength = 100) {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
}

/**
 * Escapar HTML para prevenir XSS
 */
function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}

/**
 * Validar tamaño de archivo
 */
function validateFileSize(file, maxSizeMB = 10) {
  const maxSizeBytes = maxSizeMB * 1024 * 1024;
  if (file.size > maxSizeBytes) {
    showError(`El archivo es demasiado grande. Máximo ${maxSizeMB}MB`);
    return false;
  }
  return true;
}

/**
 * Validar tipo de archivo
 */
function validateFileType(file, allowedTypes) {
  // Validar por MIME type
  const mimeValid = allowedTypes.some(type => {
    if (type.includes('*')) {
      // Permitir wildcards como "image/*"
      const baseType = type.split('/')[0];
      return file.type.startsWith(baseType + '/');
    }
    return file.type === type;
  });
  
  // Validar también por extensión como fallback
  const fileName = file.name.toLowerCase();
  const extensionValid = allowedTypes.some(type => {
    // Extraer extensión del MIME type (ej: "image/jpeg" -> ".jpeg")
    if (type.includes('/')) {
      const ext = type.split('/')[1].replace('jpeg', 'jpg');
      return fileName.endsWith('.' + ext);
    }
    return false;
  });
  
  if (!mimeValid && !extensionValid) {
    showError('Tipo de archivo no permitido');
    return false;
  }
  return true;
}

/**
 * Obtener parámetros de URL
 */
function getUrlParams() {
  const params = {};
  const searchParams = new URLSearchParams(window.location.search);
  for (const [key, value] of searchParams) {
    params[key] = value;
  }
  return params;
}

/**
 * Debounce - retrasar ejecución de función
 */
function debounce(func, wait = 300) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Throttle - limitar ejecución de función
 */
function throttle(func, limit = 300) {
  let inThrottle;
  return function(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

/**
 * Copiar texto al portapapeles
 */
async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    showSuccess('Copiado al portapapeles');
    return true;
  } catch (error) {
    console.error('Error al copiar:', error);
    showError('No se pudo copiar al portapapeles');
    return false;
  }
}

/**
 * Solicitar permisos de notificación
 */
async function requestNotificationPermission() {
  if (!('Notification' in window)) {
    console.log('Este navegador no soporta notificaciones');
    return false;
  }

  if (Notification.permission === 'granted') {
    return true;
  }

  if (Notification.permission === 'denied') {
    try {
      const askedBefore = localStorage.getItem('notification-permission-denied');
      if (!askedBefore) {
        localStorage.setItem('notification-permission-denied', 'true');
      }
    } catch (e) {
      console.warn('No se pudo guardar en localStorage');
    }
    return false;
  }

  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    if (permission === 'denied') {
      try {
        localStorage.setItem('notification-permission-denied', 'true');
      } catch (e) {
        console.warn('No se pudo guardar en localStorage');
      }
    }
    return permission === 'granted';
  }

  return false;
}

/**
 * Mostrar notificación del sistema
 */
function showNotification(title, options = {}) {
  if (!('Notification' in window)) {
    console.warn('Este navegador no soporta notificaciones');
    return null;
  }
  
  if (Notification.permission === 'granted') {
    try {
      return new Notification(title, {
        icon: CONFIG.APP.DEFAULT_AVATAR,
        ...options
      });
    } catch (error) {
      console.error('Error al mostrar notificación:', error);
      return null;
    }
  }
  
  return null;
}

/**
 * Actualizar contador de notificaciones en badge
 */
function updateNotificationBadge(count) {
  const badges = document.querySelectorAll('.notification-badge');
  // Convertir NodeList a Array para compatibilidad con navegadores antiguos
  Array.from(badges).forEach(badge => {
    if (count > 0) {
      badge.textContent = count > 99 ? '99+' : count;
      badge.style.display = 'block';
    } else {
      badge.style.display = 'none';
    }
  });
}

/**
 * Crear indicador de estado en línea
 */
function createStatusIndicator(status = 'offline') {
  return `<span class="status-indicator status-${status}"></span>`;
}

/**
 * Crear indicador de escritura
 */
function createTypingIndicator() {
  const div = document.createElement('div');
  div.className = 'typing-indicator';
  div.innerHTML = '<span></span><span></span><span></span>';
  return div;
}

/**
 * Scroll suave a elemento
 */
function smoothScrollTo(element) {
  if (typeof element === 'string') {
    element = document.querySelector(element);
  }
  
  if (element) {
    element.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}

/**
 * Confirmar acción con modal
 */
function confirmAction(message, onConfirm, onCancel) {
  if (window.confirm(message)) {
    onConfirm && onConfirm();
  } else {
    onCancel && onCancel();
  }
}

/**
 * Detectar si es dispositivo móvil
 */
function isMobile() {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
}

/**
 * Generar ID único
 */
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

/**
 * Formatear duración (minutos a horas y minutos)
 */
function formatDuration(minutes) {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  
  if (hours === 0) return `${mins} min`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}min`;
}

/**
 * Obtener iniciales de nombre
 */
function getInitials(firstName, lastName) {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

/**
 * Verificar si hay conexión a internet
 */
function isOnline() {
  return navigator.onLine;
}

/**
 * Mostrar alerta cuando se pierde conexión
 */
function setupOfflineDetection() {
  window.addEventListener('offline', () => {
    showError('Se perdió la conexión a internet', 0);
  });
  
  window.addEventListener('online', () => {
    showSuccess('Conexión restablecida');
  });
}

/**
 * Actualizar información del usuario en UI
 */
function updateUserInfo() {
  const user = authService.getCurrentUser();
  if (!user) return;

  // Actualizar nombre
  const nameElements = document.querySelectorAll('[data-user-name]');
  nameElements.forEach(el => {
    el.textContent = `${user.firstName} ${user.lastName}`;
  });

  // Actualizar email
  const emailElements = document.querySelectorAll('[data-user-email]');
  emailElements.forEach(el => {
    el.textContent = user.email;
  });

  // Actualizar avatar
  const avatarElements = document.querySelectorAll('[data-user-avatar]');
  avatarElements.forEach(el => {
    el.src = user.avatar || CONFIG.APP.DEFAULT_AVATAR;
  });

  // Actualizar rol
  const roleElements = document.querySelectorAll('[data-user-role]');
  roleElements.forEach(el => {
    el.textContent = user.role === 'student' ? 'Estudiante' : 'Tutor';
  });
}

// Auto-ejecutar al cargar la página si el usuario está autenticado
document.addEventListener('DOMContentLoaded', () => {
  if (authService.isAuthenticated()) {
    updateUserInfo();
  }
});
