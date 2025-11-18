/**
 * Rating Service
 * Maneja operaciones relacionadas con calificaciones y reseñas
 */
class RatingService {
  /**
   * Crear una calificación
   */
  async createRating(ratingData) {
    try {
      const response = await apiService.post('/ratings', ratingData);
      return response.data;
    } catch (error) {
      console.error('Error creating rating:', error);
      throw error;
    }
  }

  /**
   * Obtener calificaciones de un usuario
   */
  async getUserRatings(userId) {
    try {
      const response = await apiService.get(`/ratings/user/${userId}`);
      return response.data || [];
    } catch (error) {
      console.error('Error fetching user ratings:', error);
      throw error;
    }
  }

  /**
   * Obtener calificación promedio de un usuario
   */
  async getUserAverageRating(userId) {
    try {
      const response = await apiService.get(`/ratings/user/${userId}/average`);
      return response.data;
    } catch (error) {
      console.error('Error fetching average rating:', error);
      throw error;
    }
  }

  /**
   * Obtener calificaciones dadas por un usuario
   */
  async getRatingsGivenByUser(userId) {
    try {
      const response = await apiService.get(`/ratings/from/${userId}`);
      return response.data || [];
    } catch (error) {
      console.error('Error fetching ratings given:', error);
      throw error;
    }
  }

  /**
   * Obtener calificación de una sesión específica
   */
  async getSessionRating(sessionId) {
    try {
      const response = await apiService.get(`/ratings/session/${sessionId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching session rating:', error);
      throw error;
    }
  }

  /**
   * Actualizar una calificación
   */
  async updateRating(ratingId, ratingData) {
    try {
      const response = await apiService.put(`/ratings/${ratingId}`, ratingData);
      return response.data;
    } catch (error) {
      console.error('Error updating rating:', error);
      throw error;
    }
  }

  /**
   * Eliminar una calificación
   */
  async deleteRating(ratingId) {
    try {
      const response = await apiService.delete(`/ratings/${ratingId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting rating:', error);
      throw error;
    }
  }

  /**
   * Renderizar estrellas de calificación
   */
  renderStars(rating, maxStars = 5) {
    let html = '';
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const emptyStars = maxStars - fullStars - (hasHalfStar ? 1 : 0);

    // Estrellas llenas
    for (let i = 0; i < fullStars; i++) {
      html += '<i class="material-icons star-filled">star</i>';
    }

    // Media estrella
    if (hasHalfStar) {
      html += '<i class="material-icons star-half">star_half</i>';
    }

    // Estrellas vacías
    for (let i = 0; i < emptyStars; i++) {
      html += '<i class="material-icons star-empty">star_border</i>';
    }

    return html;
  }

  /**
   * Crear selector interactivo de estrellas
   */
  createStarSelector(containerId, onSelect) {
    const container = document.getElementById(containerId);
    if (!container) return;

    let selectedRating = 0;

    for (let i = 1; i <= 5; i++) {
      const star = document.createElement('i');
      star.className = 'material-icons star-selector';
      star.textContent = 'star_border';
      star.dataset.rating = i;

      star.addEventListener('click', () => {
        selectedRating = i;
        this.updateStarSelector(container, i);
        if (onSelect) onSelect(i);
      });

      star.addEventListener('mouseenter', () => {
        this.updateStarSelector(container, i);
      });

      container.appendChild(star);
    }

    container.addEventListener('mouseleave', () => {
      this.updateStarSelector(container, selectedRating);
    });
  }

  /**
   * Actualizar visualización del selector de estrellas
   */
  updateStarSelector(container, rating) {
    const stars = container.querySelectorAll('.star-selector');
    stars.forEach((star, index) => {
      if (index < rating) {
        star.textContent = 'star';
        star.classList.add('selected');
      } else {
        star.textContent = 'star_border';
        star.classList.remove('selected');
      }
    });
  }

  /**
   * Formatear datos de calificación para mostrar
   */
  formatRatingData(rating) {
    return {
      id: rating.id,
      score: rating.score,
      comment: rating.comment || '',
      fromUser: rating.fromUser ? 
        `${rating.fromUser.firstName} ${rating.fromUser.lastName}` : 
        'Anónimo',
      fromUserAvatar: rating.fromUser?.avatar || '/Imagenes/default-avatar.png',
      toUser: rating.toUser ? 
        `${rating.toUser.firstName} ${rating.toUser.lastName}` : 
        'Usuario',
      createdAt: new Date(rating.createdAt),
      sessionId: rating.sessionId
    };
  }

  /**
   * Calcular distribución de calificaciones
   */
  calculateRatingDistribution(ratings) {
    const distribution = {
      5: 0,
      4: 0,
      3: 0,
      2: 0,
      1: 0
    };

    ratings.forEach(rating => {
      const score = Math.floor(rating.score);
      if (distribution[score] !== undefined) {
        distribution[score]++;
      }
    });

    return distribution;
  }

  /**
   * Renderizar distribución de calificaciones
   */
  renderRatingDistribution(ratings) {
    const distribution = this.calculateRatingDistribution(ratings);
    const total = ratings.length;
    let html = '<div class="rating-distribution">';

    for (let star = 5; star >= 1; star--) {
      const count = distribution[star];
      const percentage = total > 0 ? (count / total) * 100 : 0;

      html += `
        <div class="rating-bar">
          <span class="rating-label">${star} <i class="material-icons">star</i></span>
          <div class="progress">
            <div class="progress-bar" style="width: ${percentage}%"></div>
          </div>
          <span class="rating-count">${count}</span>
        </div>
      `;
    }

    html += '</div>';
    return html;
  }

  /**
   * Verificar si el usuario puede calificar una sesión
   */
  canRateSession(session, userId) {
    // Solo se puede calificar si:
    // 1. La sesión está completada
    // 2. El usuario es participante
    // 3. No ha calificado antes
    return session.status === 'completed' && 
           (session.studentId === userId || session.tutorId === userId) &&
           !session.hasRated;
  }

  /**
   * Obtener texto descriptivo de la calificación
   */
  getRatingText(score) {
    const texts = {
      5: 'Excelente',
      4: 'Muy Bueno',
      3: 'Bueno',
      2: 'Regular',
      1: 'Malo'
    };
    return texts[Math.floor(score)] || 'Sin calificación';
  }

  /**
   * Validar datos de calificación
   */
  validateRating(ratingData) {
    const errors = [];

    if (!ratingData.sessionId) {
      errors.push('ID de sesión es requerido');
    }

    if (!ratingData.toUserId) {
      errors.push('Usuario a calificar es requerido');
    }

    if (!ratingData.score || ratingData.score < 1 || ratingData.score > 5) {
      errors.push('La calificación debe ser entre 1 y 5');
    }

    if (ratingData.comment && ratingData.comment.length > 500) {
      errors.push('El comentario no puede exceder 500 caracteres');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
}

// Crear instancia global
const ratingService = new RatingService();
