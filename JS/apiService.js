/**
 * Servicio de API Base
 * Maneja todas las peticiones HTTP al backend
 */

class ApiService {
  constructor() {
    this.baseURL = CONFIG.API_BASE_URL;
  }

  /**
   * Obtener el token de autenticación
   */
  getToken() {
    return localStorage.getItem(CONFIG.STORAGE_KEYS.TOKEN);
  }

  /**
   * Obtener headers por defecto para las peticiones
   */
  getHeaders(isMultipart = false) {
    const headers = {};
    
    if (!isMultipart) {
      headers['Content-Type'] = 'application/json';
    }
    
    const token = this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    return headers;
  }

  /**
   * Manejo de respuesta HTTP
   */
  async handleResponse(response) {
    // Validar Content-Type antes de parsear
    const contentType = response.headers.get('content-type');
    let data = {};
    
    if (contentType && contentType.includes('application/json')) {
      data = await response.json().catch(() => ({}));
    } else {
      // Si no es JSON, intentar parsear como texto
      const text = await response.text().catch(() => '');
      data = { message: text };
    }
    
    console.log('API Response:', {
      status: response.status,
      statusText: response.statusText,
      data: data
    });
    
    if (!response.ok) {
      // Manejo específico de errores
      if (response.status === 401) {
        // Verificar si tenemos un token - si no, es un error de credenciales
        const token = this.getToken();
        
        if (token) {
          // Token expirado - intentar refresh o logout
          console.error('401 Unauthorized error - Token expired');
          await this.handleUnauthorized();
          throw new Error(CONFIG.ERROR_MESSAGES.UNAUTHORIZED);
        } else {
          // Sin token, es un error de credenciales o permisos
          throw new Error(data.message || CONFIG.ERROR_MESSAGES.UNAUTHORIZED);
        }
      } else if (response.status === 403) {
        // Usar el mensaje del servidor si está disponible, sino el genérico
        throw new Error(data.message || CONFIG.ERROR_MESSAGES.FORBIDDEN);
      } else if (response.status === 404) {
        throw new Error(data.message || CONFIG.ERROR_MESSAGES.NOT_FOUND);
      } else if (response.status === 429) {
        throw new Error('Demasiadas peticiones. Por favor intenta más tarde.');
      } else if (response.status >= 500) {
        throw new Error(CONFIG.ERROR_MESSAGES.SERVER_ERROR);
      } else {
        // Log validation errors for debugging
        if (data.errors && Array.isArray(data.errors)) {
          console.error('Validation errors:', data.errors);
          const errorMessages = data.errors.map(err => `${err.field}: ${err.message}`).join(', ');
          throw new Error(errorMessages || data.message || CONFIG.ERROR_MESSAGES.VALIDATION_ERROR);
        }
        throw new Error(data.message || CONFIG.ERROR_MESSAGES.VALIDATION_ERROR);
      }
    }
    
    return data;
  }

  /**
   * Manejo de error 401 (no autorizado)
   */
  async handleUnauthorized() {
    // Limpiar tokens y redirigir al login
    localStorage.removeItem(CONFIG.STORAGE_KEYS.TOKEN);
    localStorage.removeItem(CONFIG.STORAGE_KEYS.REFRESH_TOKEN);
    localStorage.removeItem(CONFIG.STORAGE_KEYS.USER_DATA);
    
    // Redirigir al login
    if (window.location.pathname !== '/HTML/Login.html') {
      window.location.href = '/HTML/Login.html';
    }
  }

  /**
   * Realizar petición GET
   */
  async get(endpoint, params = {}) {
    try {
      const url = new URL(this.baseURL + endpoint);
      Object.keys(params).forEach(key => url.searchParams.append(key, params[key]));
      
      const response = await fetch(url, {
        method: 'GET',
        headers: this.getHeaders()
      });
      
      return await this.handleResponse(response);
    } catch (error) {
      if (error.message === CONFIG.ERROR_MESSAGES.UNAUTHORIZED) {
        throw error;
      }
      console.error('GET request error:', error);
      throw new Error(error.message || CONFIG.ERROR_MESSAGES.NETWORK_ERROR);
    }
  }

  /**
   * Realizar petición POST
   */
  async post(endpoint, data = {}, isMultipart = false) {
    try {
      const body = isMultipart ? data : JSON.stringify(data);
      
      const response = await fetch(this.baseURL + endpoint, {
        method: 'POST',
        headers: this.getHeaders(isMultipart),
        body
      });
      
      return await this.handleResponse(response);
    } catch (error) {
      if (error.message === CONFIG.ERROR_MESSAGES.UNAUTHORIZED) {
        throw error;
      }
      console.error('POST request error:', error);
      throw new Error(error.message || CONFIG.ERROR_MESSAGES.NETWORK_ERROR);
    }
  }

  /**
   * Realizar petición PUT
   */
  async put(endpoint, data = {}, isMultipart = false) {
    try {
      const body = isMultipart ? data : JSON.stringify(data);
      
      const response = await fetch(this.baseURL + endpoint, {
        method: 'PUT',
        headers: this.getHeaders(isMultipart),
        body
      });
      
      return await this.handleResponse(response);
    } catch (error) {
      if (error.message === CONFIG.ERROR_MESSAGES.UNAUTHORIZED) {
        throw error;
      }
      console.error('PUT request error:', error);
      throw new Error(error.message || CONFIG.ERROR_MESSAGES.NETWORK_ERROR);
    }
  }

  /**
   * Realizar petición PATCH
   */
  async patch(endpoint, data = {}, isMultipart = false) {
    try {
      const body = isMultipart ? data : JSON.stringify(data);
      
      const response = await fetch(this.baseURL + endpoint, {
        method: 'PATCH',
        headers: this.getHeaders(isMultipart),
        body
      });
      
      return await this.handleResponse(response);
    } catch (error) {
      if (error.message === CONFIG.ERROR_MESSAGES.UNAUTHORIZED) {
        throw error;
      }
      console.error('PATCH request error:', error);
      throw new Error(error.message || CONFIG.ERROR_MESSAGES.NETWORK_ERROR);
    }
  }

  /**
   * Realizar petición DELETE
   */
  async delete(endpoint) {
    try {
      const response = await fetch(this.baseURL + endpoint, {
        method: 'DELETE',
        headers: this.getHeaders()
      });
      
      return await this.handleResponse(response);
    } catch (error) {
      if (error.message === CONFIG.ERROR_MESSAGES.UNAUTHORIZED) {
        throw error;
      }
      console.error('DELETE request error:', error);
      throw new Error(error.message || CONFIG.ERROR_MESSAGES.NETWORK_ERROR);
    }
  }

  /**
   * Subir archivo
   */
  async uploadFile(endpoint, file, fieldName = 'file') {
    try {
      const formData = new FormData();
      formData.append(fieldName, file);
      
      return await this.post(endpoint, formData, true);
    } catch (error) {
      console.error('File upload error:', error);
      throw error;
    }
  }
}

// Instancia global del servicio
const apiService = new ApiService();
