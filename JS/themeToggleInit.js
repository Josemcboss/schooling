/**
 * Universal Theme Toggle Initializer
 * Agrega automáticamente el botón de cambio de tema a las páginas
 * 
 * Uso: Incluir este script al final del body en cualquier página HTML
 * <script src="/JS/themeToggleInit.js"></script>
 */

(function() {
  'use strict';

  // Esperar a que el DOM esté listo
  function initThemeToggle() {
    // Verificar que themeService esté disponible
    if (typeof window.themeService === 'undefined') {
      console.warn('ThemeService no está disponible. Asegúrate de incluir themeService.js');
      return;
    }

    // Buscar contenedores existentes para el toggle
    let container = document.getElementById('theme-toggle-container');

    // Si no existe contenedor, crear uno en posición fija
    if (!container) {
      container = document.createElement('div');
      container.id = 'theme-toggle-container';
      container.style.cssText = 'position: fixed; top: 20px; right: 20px; z-index: 9999;';
      document.body.appendChild(container);
    }

    // Inicializar el toggle
    try {
      themeService.initThemeToggle('#theme-toggle-container', {
        className: 'btn btn-outline-secondary btn-sm',
        showIcon: true,
        showText: false
      });
      console.log('Theme toggle initialized successfully');
    } catch (error) {
      console.error('Error initializing theme toggle:', error);
    }
  }

  // Ejecutar cuando el DOM esté listo
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initThemeToggle);
  } else {
    // DOM ya está listo
    initThemeToggle();
  }
})();
