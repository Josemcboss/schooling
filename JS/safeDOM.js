/**
 * Utility para manejo seguro del DOM
 * Previene errores de null cuando los elementos no existen
 */

/**
 * Obtener elemento de forma segura y agregar event listener
 * @param {string} elementId - ID del elemento
 * @param {string} event - Tipo de evento (click, change, submit, etc)
 * @param {function} handler - Función a ejecutar
 * @returns {boolean} true si se agregó el listener, false si no
 */
function safeAddEventListener(elementId, event, handler) {
  const element = document.getElementById(elementId);
  
  if (!element) {
    console.warn(`[safeDOM] Element with ID "${elementId}" not found`);
    return false;
  }
  
  try {
    element.addEventListener(event, handler);
    return true;
  } catch (error) {
    console.error(`[safeDOM] Error adding event listener to "${elementId}":`, error);
    return false;
  }
}

/**
 * Obtener elemento de forma segura
 * @param {string} elementId - ID del elemento
 * @returns {Element|null} El elemento o null
 */
function safeGetElement(elementId) {
  const element = document.getElementById(elementId);
  
  if (!element) {
    console.warn(`[safeDOM] Element with ID "${elementId}" not found`);
  }
  
  return element;
}

/**
 * Ejecutar función cuando el DOM esté listo
 * @param {function} callback - Función a ejecutar
 */
function onDOMReady(callback) {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', callback);
  } else {
    callback();
  }
}

/**
 * Agregar múltiples event listeners de forma segura
 * @param {Object} config - Objeto con formato { elementId: { eventType: handler } }
 * @example
 * safeAddEventListeners({
 *   'myButton': { 'click': () => console.log('clicked') },
 *   'myInput': { 'change': () => console.log('changed') }
 * });
 */
function safeAddEventListeners(config) {
  Object.entries(config).forEach(([elementId, events]) => {
    Object.entries(events).forEach(([eventType, handler]) => {
      safeAddEventListener(elementId, eventType, handler);
    });
  });
}
