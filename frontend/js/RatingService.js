/**
 * Rating Service
 * Gestiona todas las operaciones relacionadas con calificaciones
 */

class RatingService {
  constructor() {
    this.apiBaseUrl = 'http://localhost:5000/api';
  }

  /**
   * Crear una nueva calificación
   * @param {Object} data - { sessionId, toUserId, score (1-5), comment? }
   * @returns {Promise<Object>} Respuesta del servidor
   */
  async createRating(data) {
    try {
      const response = await fetch(`${this.apiBaseUrl}/ratings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`
        },
        body: JSON.stringify(data)
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Error al crear calificación');
      }

      return await response.json();
    } catch (error) {
      console.error('Error creating rating:', error);
      throw error;
    }
  }

  /**
   * Obtener todas las calificaciones de un usuario
   * @param {string} userId - ID del usuario calificado
   * @param {Object} options - { limit?, offset?, sortBy?, order? }
   * @returns {Promise<Object>} Lista de calificaciones
   */
  async getUserRatings(userId, options = {}) {
    try {
      const params = new URLSearchParams({
        limit: options.limit || 10,
        offset: options.offset || 0,
        sortBy: options.sortBy || 'createdAt',
        order: options.order || 'DESC'
      });

      const response = await fetch(
        `${this.apiBaseUrl}/ratings/user/${userId}?${params}`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('authToken')}`
          }
        }
      );

      if (!response.ok) {
        throw new Error('Error al obtener calificaciones');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching user ratings:', error);
      throw error;
    }
  }

  /**
   * Obtener calificación de una sesión específica
   * @param {string} sessionId - ID de la sesión
   * @returns {Promise<Object>} Calificación de la sesión
   */
  async getSessionRating(sessionId) {
    try {
      const response = await fetch(
        `${this.apiBaseUrl}/ratings/session/${sessionId}`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('authToken')}`
          }
        }
      );

      if (!response.ok) {
        if (response.status === 404) {
          return null; // No hay calificación aún
        }
        throw new Error('Error al obtener calificación');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching session rating:', error);
      throw error;
    }
  }

  /**
   * Obtener promedio de calificaciones de un usuario (público)
   * @param {string} userId - ID del usuario
   * @returns {Promise<Object>} { average, total, breakdown }
   */
  async getUserAverageRating(userId) {
    try {
      const response = await fetch(
        `${this.apiBaseUrl}/ratings/average/${userId}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      if (!response.ok) {
        throw new Error('Error al obtener promedio de calificación');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching average rating:', error);
      throw error;
    }
  }

  /**
   * Actualizar una calificación
   * @param {string} ratingId - ID de la calificación
   * @param {Object} data - { score?, comment? }
   * @returns {Promise<Object>} Calificación actualizada
   */
  async updateRating(ratingId, data) {
    try {
      const response = await fetch(
        `${this.apiBaseUrl}/ratings/${ratingId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('authToken')}`
          },
          body: JSON.stringify(data)
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Error al actualizar calificación');
      }

      return await response.json();
    } catch (error) {
      console.error('Error updating rating:', error);
      throw error;
    }
  }

  /**
   * Eliminar una calificación
   * @param {string} ratingId - ID de la calificación
   * @returns {Promise<Object>} Respuesta del servidor
   */
  async deleteRating(ratingId) {
    try {
      const response = await fetch(
        `${this.apiBaseUrl}/ratings/${ratingId}`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('authToken')}`
          }
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Error al eliminar calificación');
      }

      return await response.json();
    } catch (error) {
      console.error('Error deleting rating:', error);
      throw error;
    }
  }

  /**
   * Renderizar estrellas para una calificación
   * @param {number} score - Puntuación (1-5)
   * @param {boolean} interactive - Si es interactivo para seleccionar
   * @returns {string} HTML de estrellas
   */
  static renderStars(score = 0, interactive = false) {
    const maxStars = 5;
    let html = '<div class="rating-stars">';

    for (let i = 1; i <= maxStars; i++) {
      const isFilled = i <= score;
      const className = isFilled ? 'star filled' : 'star';
      const dataValue = interactive ? `data-value="${i}"` : '';
      const cursor = interactive ? 'style="cursor: pointer;"' : '';

      html += `<span class="${className}" ${dataValue} ${cursor}>★</span>`;
    }

    html += '</div>';
    return html;
  }

  /**
   * Formatear fecha de calificación
   * @param {string} date - Fecha ISO
   * @returns {string} Fecha formateada
   */
  static formatDate(date) {
    const d = new Date(date);
    return d.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  /**
   * Validar puntuación
   * @param {number} score - Puntuación a validar
   * @returns {boolean} Es válida
   */
  static isValidScore(score) {
    return Number.isInteger(score) && score >= 1 && score <= 5;
  }
}

// Crear instancia global si no existe
if (typeof window !== 'undefined') {
  if (!window.ratingService) {
    window.ratingService = new RatingService();
  }
}
