/**
 * Role Guard - Protección de rutas por rol
 * Verifica que el usuario tenga el rol adecuado antes de acceder a las páginas
 */

class RoleGuard {
  constructor() {
    this.authService = null;
    this.currentUser = null;
  }

  /**
   * Inicializar el guardián de roles
   */
  async init() {
    try {
      // Esperar a que authService esté disponible
      if (typeof authService === 'undefined') {
        console.error('authService not found');
        return false;
      }

      this.authService = authService;

      // Obtener usuario actual
      this.currentUser = await this.authService.checkAuth();
      
      return true;
    } catch (error) {
      console.error('Error initializing RoleGuard:', error);
      return false;
    }
  }

  /**
   * Verificar si el usuario está autenticado
   */
  async checkAuthentication(redirectTo = '/HTML/Log in.html') {
    if (!this.currentUser) {
      this.currentUser = await this.authService.checkAuth();
    }

    if (!this.currentUser) {
      console.warn('User not authenticated, redirecting to login');
      window.location.href = redirectTo;
      return false;
    }

    return true;
  }

  /**
   * Verificar si el usuario tiene un rol específico
   */
  async checkRole(allowedRoles, redirectTo = '/HTML/Main.html') {
    // Verificar autenticación primero
    const isAuth = await this.checkAuthentication();
    if (!isAuth) return false;

    // Convertir a array si es string
    if (typeof allowedRoles === 'string') {
      allowedRoles = [allowedRoles];
    }

    // Normalizar roles (admin, tutor, student, estudiante)
    const userRole = this.currentUser.role.toLowerCase();
    const normalizedAllowedRoles = allowedRoles.map(r => r.toLowerCase());

    // Permitir variaciones de 'student' (estudiante)
    if (normalizedAllowedRoles.includes('student') || normalizedAllowedRoles.includes('estudiante')) {
      if (userRole === 'student' || userRole === 'estudiante') {
        return true;
      }
    }

    // Verificar rol
    if (!normalizedAllowedRoles.includes(userRole)) {
      console.warn(`Unauthorized access attempt. User role: ${userRole}, Required: ${allowedRoles}`);
      this.showUnauthorizedMessage();
      setTimeout(() => {
        window.location.href = redirectTo;
      }, 2000);
      return false;
    }

    return true;
  }

  /**
   * Proteger página - Solo para usuarios autenticados
   */
  async protectPage() {
    return await this.checkAuthentication();
  }

  /**
   * Proteger página por rol
   */
  async protectPageWithRole(allowedRoles, redirectTo) {
    return await this.checkRole(allowedRoles, redirectTo);
  }

  /**
   * Verificar si el usuario es admin
   */
  async requireAdmin(redirectTo = '/HTML/Main.html') {
    return await this.checkRole(['admin'], redirectTo);
  }

  /**
   * Verificar si el usuario es tutor
   */
  async requireTutor(redirectTo = '/HTML/Main.html') {
    return await this.checkRole(['tutor'], redirectTo);
  }

  /**
   * Verificar si el usuario es estudiante
   */
  async requireStudent(redirectTo = '/HTML/Main.html') {
    return await this.checkRole(['student', 'estudiante'], redirectTo);
  }

  /**
   * Verificar si el usuario es tutor o estudiante
   */
  async requireTutorOrStudent(redirectTo = '/HTML/Main.html') {
    return await this.checkRole(['tutor', 'student', 'estudiante'], redirectTo);
  }

  /**
   * Mostrar mensaje de acceso no autorizado
   */
  showUnauthorizedMessage() {
    // Verificar si existe una función global para mostrar mensajes
    if (typeof showMessage === 'function') {
      showMessage('No tienes permiso para acceder a esta página', 'error');
    } else if (typeof showError === 'function') {
      showError('No tienes permiso para acceder a esta página');
    } else {
      alert('No tienes permiso para acceder a esta página');
    }
  }

  /**
   * Obtener información del usuario actual
   */
  getCurrentUser() {
    return this.currentUser;
  }

  /**
   * Verificar si el usuario tiene un rol específico (sin redirigir)
   */
  hasRole(role) {
    if (!this.currentUser) return false;
    
    const userRole = this.currentUser.role.toLowerCase();
    const targetRole = role.toLowerCase();
    
    // Permitir variaciones
    if (targetRole === 'student' || targetRole === 'estudiante') {
      return userRole === 'student' || userRole === 'estudiante';
    }
    
    return userRole === targetRole;
  }

  /**
   * Ocultar/mostrar elementos según rol
   */
  hideForRoles(selector, roles) {
    if (typeof roles === 'string') {
      roles = [roles];
    }

    const normalizedRoles = roles.map(r => r.toLowerCase());
    const userRole = this.currentUser?.role.toLowerCase();

    if (normalizedRoles.includes(userRole)) {
      const elements = document.querySelectorAll(selector);
      elements.forEach(el => el.style.display = 'none');
    }
  }

  /**
   * Mostrar elementos solo para ciertos roles
   */
  showForRoles(selector, roles) {
    if (typeof roles === 'string') {
      roles = [roles];
    }

    const normalizedRoles = roles.map(r => r.toLowerCase());
    const userRole = this.currentUser?.role.toLowerCase();

    if (!normalizedRoles.includes(userRole)) {
      const elements = document.querySelectorAll(selector);
      elements.forEach(el => el.style.display = 'none');
    }
  }
}

// Crear instancia global
const roleGuard = new RoleGuard();

// Auto-inicializar cuando authService esté disponible
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', async () => {
    // Esperar un momento para que authService se cargue
    setTimeout(async () => {
      await roleGuard.init();
    }, 100);
  });
} else {
  // DOM ya cargado
  setTimeout(async () => {
    await roleGuard.init();
  }, 100);
}

// Exportar para uso en otros scripts
if (typeof module !== 'undefined' && module.exports) {
  module.exports = RoleGuard;
}
