/**
 * Theme Service - Gestión de modo claro/oscuro
 * Maneja el cambio de tema y persistencia en localStorage
 */

class ThemeService {
  constructor() {
    this.storageKey = CONFIG.STORAGE_KEYS.THEME;
    this.currentTheme = this.getStoredTheme() || this.getSystemPreference();
    this.listeners = new Set();
    
    // Aplicar tema inicial
    this.applyTheme(this.currentTheme, false);
    
    // Escuchar cambios del sistema
    this.watchSystemPreference();
  }

  /**
   * Obtiene el tema guardado en localStorage
   */
  getStoredTheme() {
    try {
      return localStorage.getItem(this.storageKey);
    } catch (error) {
      console.error('Error reading theme from localStorage:', error);
      return null;
    }
  }

  /**
   * Obtiene la preferencia del sistema operativo
   */
  getSystemPreference() {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  }

  /**
   * Guarda el tema en localStorage
   */
  saveTheme(theme) {
    try {
      localStorage.setItem(this.storageKey, theme);
    } catch (error) {
      console.error('Error saving theme to localStorage:', error);
    }
  }

  /**
   * Aplica el tema al documento
   */
  applyTheme(theme, notify = true) {
    const root = document.documentElement;
    
    if (theme === 'dark') {
      root.setAttribute('data-theme', 'dark');
    } else {
      root.removeAttribute('data-theme');
    }
    
    this.currentTheme = theme;
    
    if (notify) {
      this.notifyListeners(theme);
    }
  }

  /**
   * Cambia el tema
   */
  toggleTheme() {
    const newTheme = this.currentTheme === 'light' ? 'dark' : 'light';
    this.setTheme(newTheme);
    return newTheme;
  }

  /**
   * Establece un tema específico
   */
  setTheme(theme) {
    if (theme !== 'light' && theme !== 'dark') {
      console.error('Invalid theme:', theme);
      return;
    }
    
    this.applyTheme(theme);
    this.saveTheme(theme);
  }

  /**
   * Obtiene el tema actual
   */
  getTheme() {
    return this.currentTheme;
  }

  /**
   * Verifica si está en modo oscuro
   */
  isDark() {
    return this.currentTheme === 'dark';
  }

  /**
   * Verifica si está en modo claro
   */
  isLight() {
    return this.currentTheme === 'light';
  }

  /**
   * Registra un listener para cambios de tema
   */
  addListener(callback) {
    if (typeof callback === 'function') {
      this.listeners.add(callback);
    }
  }

  /**
   * Elimina un listener
   */
  removeListener(callback) {
    this.listeners.delete(callback);
  }

  /**
   * Notifica a todos los listeners
   */
  notifyListeners(theme) {
    this.listeners.forEach(callback => {
      try {
        callback(theme);
      } catch (error) {
        console.error('Error in theme listener:', error);
      }
    });
  }

  /**
   * Observa cambios en la preferencia del sistema
   */
  watchSystemPreference() {
    if (window.matchMedia) {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      
      // Listener para cambios en la preferencia del sistema
      const handler = (e) => {
        // Solo aplicar si no hay tema guardado (usuario no ha elegido manualmente)
        if (!this.getStoredTheme()) {
          const newTheme = e.matches ? 'dark' : 'light';
          this.applyTheme(newTheme);
        }
      };
      
      // Usar el método apropiado según disponibilidad
      if (mediaQuery.addEventListener) {
        mediaQuery.addEventListener('change', handler);
      } else if (mediaQuery.addListener) {
        mediaQuery.addListener(handler);
      }
    }
  }

  /**
   * Obtiene el ícono correspondiente al tema
   */
  getThemeIcon(theme = this.currentTheme) {
    return theme === 'dark' ? '🌙' : '☀️';
  }

  /**
   * Obtiene el texto del botón según el tema
   */
  getThemeLabel(theme = this.currentTheme) {
    return theme === 'dark' ? 'Modo Claro' : 'Modo Oscuro';
  }

  /**
   * Crea un botón de toggle para el tema
   */
  createThemeToggleButton(options = {}) {
    const {
      id = 'theme-toggle',
      className = 'btn btn-outline-primary',
      showIcon = true,
      showText = true,
      position = null // 'fixed-top-right', 'fixed-bottom-right', etc.
    } = options;

    const button = document.createElement('button');
    button.id = id;
    button.className = className;
    button.setAttribute('aria-label', 'Cambiar tema');
    button.style.cssText = 'display: flex; align-items: center; gap: 8px;';

    // Posición fija si se especifica
    if (position) {
      button.classList.add('position-fixed');
      switch (position) {
        case 'fixed-top-right':
          button.style.cssText += 'top: 20px; right: 20px; z-index: 1000;';
          break;
        case 'fixed-bottom-right':
          button.style.cssText += 'bottom: 20px; right: 20px; z-index: 1000;';
          break;
        case 'fixed-top-left':
          button.style.cssText += 'top: 20px; left: 20px; z-index: 1000;';
          break;
        case 'fixed-bottom-left':
          button.style.cssText += 'bottom: 20px; left: 20px; z-index: 1000;';
          break;
      }
    }

    const updateButton = () => {
      const icon = showIcon ? `<span>${this.getThemeIcon()}</span>` : '';
      const text = showText ? `<span>${this.getThemeLabel()}</span>` : '';
      button.innerHTML = icon + text;
      
      // Estilo para botón solo icono (redondo)
      if (showIcon && !showText) {
        button.style.borderRadius = '50%';
        button.style.width = '40px';
        button.style.height = '40px';
        button.style.padding = '0';
        button.style.justifyContent = 'center';
        button.style.boxShadow = '0 2px 5px rgba(0,0,0,0.2)';
      }
    };

    updateButton();

    button.addEventListener('click', () => {
      this.toggleTheme();
      updateButton();
    });

    // Actualizar cuando cambie el tema desde otro lugar
    this.addListener(() => {
      updateButton();
    });

    return button;
  }

  /**
   * Crea un dropdown para seleccionar tema
   */
  createThemeDropdown(options = {}) {
    const {
      id = 'theme-dropdown',
      className = 'dropdown',
      buttonClass = 'btn btn-outline-primary dropdown-toggle'
    } = options;

    const container = document.createElement('div');
    container.id = id;
    container.className = className;

    const button = document.createElement('button');
    button.className = buttonClass;
    button.setAttribute('data-bs-toggle', 'dropdown');
    button.setAttribute('aria-expanded', 'false');
    button.innerHTML = `${this.getThemeIcon()} Tema`;

    const menu = document.createElement('ul');
    menu.className = 'dropdown-menu';
    menu.innerHTML = `
      <li><button class="dropdown-item" data-theme="light">☀️ Modo Claro</button></li>
      <li><button class="dropdown-item" data-theme="dark">🌙 Modo Oscuro</button></li>
      <li><hr class="dropdown-divider"></li>
      <li><button class="dropdown-item" data-theme="auto">💻 Sistema</button></li>
    `;

    // Event listeners
    menu.querySelectorAll('[data-theme]').forEach(item => {
      item.addEventListener('click', (e) => {
        const theme = e.target.dataset.theme;
        if (theme === 'auto') {
          localStorage.removeItem(this.storageKey);
          this.setTheme(this.getSystemPreference());
        } else {
          this.setTheme(theme);
        }
        
        // Actualizar icono del botón
        button.innerHTML = `${this.getThemeIcon()} Tema`;
      });
    });

    container.appendChild(button);
    container.appendChild(menu);

    return container;
  }

  /**
   * Inicializa el theme toggle en un elemento específico
   */
  initThemeToggle(selector, options = {}) {
    const container = document.querySelector(selector);
    if (!container) {
      console.error('Theme toggle container not found:', selector);
      return null;
    }

    const {
      type = 'button', // 'button' o 'dropdown'
      ...otherOptions
    } = options;

    const element = type === 'dropdown' 
      ? this.createThemeDropdown(otherOptions)
      : this.createThemeToggleButton(otherOptions);

    container.appendChild(element);
    return element;
  }
}

// Crear instancia global
const themeService = new ThemeService();

// Exponer para uso en otros scripts
if (typeof window !== 'undefined') {
  window.themeService = themeService;
}
