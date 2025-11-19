/**
 * Servicio de Autenticación
 * Maneja registro, login, logout y gestión de tokens
 */

class AuthService {
  /**
   * Registrar nuevo usuario
   */
  async register(userData) {
    try {
      const response = await apiService.post(CONFIG.ENDPOINTS.AUTH.REGISTER, userData);
      
      if (response.success && response.data) {
        // Guardar tokens y datos del usuario
        this.saveAuthData(response.data);
      }
      
      return response;
    } catch (error) {
      console.error('Register error:', error);
      throw error;
    }
  }

  /**
   * Iniciar sesión
   */
  async login(email, password) {
    try {
      const response = await apiService.post(CONFIG.ENDPOINTS.AUTH.LOGIN, {
        email,
        password
      });
      
      if (response.success && response.data) {
        // Guardar tokens y datos del usuario
        this.saveAuthData(response.data);
      }
      
      return response;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }

  /**
   * Cerrar sesión
   */
  async logout() {
    try {
      const refreshToken = localStorage.getItem(CONFIG.STORAGE_KEYS.REFRESH_TOKEN);
      
      if (refreshToken) {
        await apiService.post(CONFIG.ENDPOINTS.AUTH.LOGOUT, { refreshToken });
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Limpiar datos locales
      this.clearAuthData();
      // Redirigir al login
      window.location.href = '/HTML/Login.html';
    }
  }

  /**
   * Obtener token de autenticación
   */
  getToken() {
    try {
      return localStorage.getItem(CONFIG.STORAGE_KEYS.TOKEN);
    } catch (error) {
      console.warn('localStorage no disponible:', error);
      return null;
    }
  }

  /**
   * Refrescar token de acceso
   */
  async refreshToken() {
    try {
      const refreshToken = localStorage.getItem(CONFIG.STORAGE_KEYS.REFRESH_TOKEN);
      
      if (!refreshToken) {
        throw new Error('No refresh token available');
      }
      
      const response = await apiService.post(CONFIG.ENDPOINTS.AUTH.REFRESH_TOKEN, {
        refreshToken
      });
      
      if (response.success && response.data) {
        localStorage.setItem(CONFIG.STORAGE_KEYS.TOKEN, response.data.accessToken);
      }
      
      return response;
    } catch (error) {
      console.error('Refresh token error:', error);
      this.clearAuthData();
      throw error;
    }
  }

  /**
   * Solicitar recuperación de contraseña
   */
  async forgotPassword(email) {
    try {
      return await apiService.post(CONFIG.ENDPOINTS.AUTH.FORGOT_PASSWORD, { email });
    } catch (error) {
      console.error('Forgot password error:', error);
      throw error;
    }
  }

  /**
   * Restablecer contraseña
   */
  async resetPassword(token, newPassword) {
    try {
      return await apiService.post(CONFIG.ENDPOINTS.AUTH.RESET_PASSWORD, {
        token,
        newPassword
      });
    } catch (error) {
      console.error('Reset password error:', error);
      throw error;
    }
  }

  /**
   * Verificar email
   */
  async verifyEmail(token) {
    try {
      return await apiService.post(CONFIG.ENDPOINTS.AUTH.VERIFY_EMAIL, { token });
    } catch (error) {
      console.error('Verify email error:', error);
      throw error;
    }
  }

  /**
   * Reenviar email de verificación
   */
  async resendVerification(email) {
    try {
      return await apiService.post(CONFIG.ENDPOINTS.AUTH.RESEND_VERIFICATION, { email });
    } catch (error) {
      console.error('Resend verification error:', error);
      throw error;
    }
  }

  /**
   * Guardar datos de autenticación
   */
  saveAuthData(data) {
    try {
      if (data.accessToken) {
        localStorage.setItem(CONFIG.STORAGE_KEYS.TOKEN, data.accessToken);
      }
      if (data.refreshToken) {
        localStorage.setItem(CONFIG.STORAGE_KEYS.REFRESH_TOKEN, data.refreshToken);
      }
      if (data.user) {
        // Validar que user no tenga referencias circulares
        try {
          const userStr = JSON.stringify(data.user);
          localStorage.setItem(CONFIG.STORAGE_KEYS.USER_DATA, userStr);
        } catch (jsonError) {
          console.error('Error al serializar datos de usuario:', jsonError);
          // Guardar versión simplificada
          const safeUser = {
            id: data.user.id,
            email: data.user.email,
            role: data.user.role,
            firstName: data.user.firstName,
            lastName: data.user.lastName
          };
          localStorage.setItem(CONFIG.STORAGE_KEYS.USER_DATA, JSON.stringify(safeUser));
        }
      }
    } catch (error) {
      console.error('Error al guardar en localStorage:', error);
      // En modo privado, localStorage puede lanzar excepciones
      if (error.name === 'QuotaExceededError') {
        console.warn('localStorage lleno. Limpiando datos antiguos...');
        this.clearAuthData();
        // Intentar guardar de nuevo
        try {
          if (data.accessToken) {
            localStorage.setItem(CONFIG.STORAGE_KEYS.TOKEN, data.accessToken);
          }
        } catch (retryError) {
          console.error('No se pudo guardar el token:', retryError);
        }
      }
    }
  }

  /**
   * Limpiar datos de autenticación
   */
  clearAuthData() {
    try {
      localStorage.removeItem(CONFIG.STORAGE_KEYS.TOKEN);
      localStorage.removeItem(CONFIG.STORAGE_KEYS.REFRESH_TOKEN);
      localStorage.removeItem(CONFIG.STORAGE_KEYS.USER_DATA);
    } catch (error) {
      console.warn('Error al limpiar localStorage:', error);
    }
  }

  /**
   * Obtener usuario actual
   */
  getCurrentUser() {
    try {
      const userData = localStorage.getItem(CONFIG.STORAGE_KEYS.USER_DATA);
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error('Error al obtener usuario de localStorage:', error);
      return null;
    }
  }

  /**
   * Obtener perfil actual del usuario desde el servidor
   */
  async fetchCurrentUser() {
    try {
      const response = await apiService.get('/auth/profile');
      if (response.success && response.data) {
        // Actualizar datos en localStorage
        localStorage.setItem(CONFIG.STORAGE_KEYS.USER_DATA, JSON.stringify(response.data));
        return response.data;
      }
      return null;
    } catch (error) {
      console.error('Error fetching current user:', error);
      throw error;
    }
  }

  /**
   * Verificar autenticación y obtener usuario actual
   * Compatible con llamadas legacy
   */
  async checkAuth() {
    try {
      if (!this.isAuthenticated()) {
        return null;
      }
      // Intentar obtener del servidor para asegurar validez
      try {
        return await this.fetchCurrentUser();
      } catch (e) {
        // Si falla el servidor, intentar devolver local si existe
        return this.getCurrentUser();
      }
    } catch (error) {
      console.error('Check auth failed:', error);
      return null;
    }
  }

  /**
   * Verificar si el usuario está autenticado
   */
  isAuthenticated() {
    return !!localStorage.getItem(CONFIG.STORAGE_KEYS.TOKEN);
  }

  /**
   * Verificar si el usuario tiene un rol específico
   */
  hasRole(role) {
    const user = this.getCurrentUser();
    return user && user.role === role;
  }

  /**
   * Obtener rol del usuario actual
   */
  getUserRole() {
    const user = this.getCurrentUser();
    return user ? user.role : null;
  }
}

// Instancia global del servicio
const authService = new AuthService();

/**
 * Middleware para proteger páginas que requieren autenticación
 */
function requireAuth() {
  if (!authService.isAuthenticated()) {
    window.location.href = '/HTML/Login.html';
    return false;
  }
  return true;
}

/**
 * Middleware para verificar rol específico
 */
function requireRole(role) {
  if (!authService.isAuthenticated()) {
    window.location.href = '/HTML/Login.html';
    return false;
  }
  
  if (!authService.hasRole(role)) {
    alert('No tienes permisos para acceder a esta página');
    window.history.back();
    return false;
  }
  
  return true;
}
