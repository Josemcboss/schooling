/**
 * Funciones de sanitización para prevenir XSS
 * Utilizar en todas las instancias donde se muestre contenido del usuario
 */

/**
 * Escapar caracteres HTML especiales
 * @param {string} text - Texto a escapar
 * @returns {string} Texto escapado
 */
function escapeHtml(text) {
  if (!text) return '';
  
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  
  return String(text).replace(/[&<>"']/g, m => map[m]);
}

/**
 * Crear elemento DOM de forma segura
 * @param {string} tag - Tag HTML
 * @param {string} content - Contenido de texto
 * @param {string} className - Clases CSS (opcional)
 * @returns {HTMLElement} Elemento creado
 */
function createSafeElement(tag, content, className = '') {
  const element = document.createElement(tag);
  element.textContent = content; // ⭐ textContent es seguro contra XSS
  if (className) {
    element.className = className;
  }
  return element;
}

/**
 * Sanitizar URL para prevenir javascript: o data: URLs
 * @param {string} url - URL a validar
 * @returns {string} URL válida o vacío
 */
function sanitizeUrl(url) {
  if (!url) return '';
  
  const trimmed = String(url).trim();
  
  // Rechazar javascript: y data: URLs
  if (trimmed.match(/^(javascript|data|vbscript):/i)) {
    console.warn('Suspicious URL blocked:', trimmed);
    return '';
  }
  
  // Permitir URLs relativas y absolutas válidas
  if (trimmed.match(/^(https?:\/\/|\/)/i)) {
    return trimmed;
  }
  
  return '';
}

/**
 * Crear URL de imagen de forma segura con fallback
 * @param {string} imgUrl - URL de la imagen
 * @param {string} fallbackUrl - URL fallback si la primera es inválida
 * @returns {string} URL válida
 */
function getSafeImageUrl(imgUrl, fallbackUrl = '/Imagenes/default-avatar.png') {
  const sanitized = sanitizeUrl(imgUrl);
  
  if (!sanitized) {
    // Solo mostrar advertencia si se proporcionó una URL inválida (no null/undefined)
    if (imgUrl && imgUrl !== null && imgUrl !== undefined) {
      console.warn('Invalid image URL, using fallback:', imgUrl);
    }
    return fallbackUrl;
  }
  
  return sanitized;
}

/**
 * Escapar atributos HTML
 * @param {string} attr - Atributo a escapar
 * @returns {string} Atributo escapado
 */
function escapeAttr(attr) {
  if (!attr) return '';
  return String(attr)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Validar y escapar email
 * @param {string} email - Email a validar
 * @returns {string} Email escapado si es válido, vacío si no
 */
function sanitizeEmail(email) {
  if (!email) return '';
  
  const trimmed = String(email).trim().toLowerCase();
  
  // Validar formato básico
  if (!trimmed.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
    console.warn('Invalid email format:', email);
    return '';
  }
  
  return escapeHtml(trimmed);
}

// Exportar para uso en Node.js/módulos
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    escapeHtml,
    createSafeElement,
    sanitizeUrl,
    getSafeImageUrl,
    escapeAttr,
    sanitizeEmail
  };
}
