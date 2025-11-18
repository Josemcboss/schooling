/**
 * Report Service
 * Gestiona todas las operaciones relacionadas con reportes/denuncias
 */

class ReportService {
  constructor() {
    this.apiBaseUrl = 'http://localhost:5000/api';
    this.validReasons = [
      'inappropriate_behavior',
      'offensive_language',
      'no_show',
      'unqualified_tutor',
      'payment_issue',
      'scam_attempt',
      'harassment',
      'other'
    ];
    this.reasonLabels = {
      'inappropriate_behavior': 'Comportamiento Inapropiado',
      'offensive_language': 'Lenguaje Ofensivo',
      'no_show': 'No Presentarse',
      'unqualified_tutor': 'Tutor no Calificado',
      'payment_issue': 'Problema de Pago',
      'scam_attempt': 'Intento de Estafa',
      'harassment': 'Acoso',
      'other': 'Otro'
    };
  }

  /**
   * Crear un nuevo reporte
   * @param {Object} data - { sessionId?, reportedUserId, reason, description }
   * @returns {Promise<Object>} Respuesta del servidor
   */
  async createReport(data) {
    try {
      // Validar datos
      if (!data.reportedUserId) {
        throw new Error('Usuario a reportar es requerido');
      }
      if (!data.reason || !this.validReasons.includes(data.reason)) {
        throw new Error('Razón inválida');
      }
      if (!data.description || data.description.length < 20) {
        throw new Error('Descripción debe tener al menos 20 caracteres');
      }

      const response = await fetch(`${this.apiBaseUrl}/reports`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`
        },
        body: JSON.stringify(data)
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Error al crear reporte');
      }

      return await response.json();
    } catch (error) {
      console.error('Error creating report:', error);
      throw error;
    }
  }

  /**
   * Obtener todos los reportes (solo admin)
   * @param {Object} options - { status?, limit?, offset?, sortBy?, order? }
   * @returns {Promise<Object>} Lista de reportes
   */
  async getReports(options = {}) {
    try {
      const params = new URLSearchParams({
        status: options.status || 'pending',
        limit: options.limit || 20,
        offset: options.offset || 0,
        sortBy: options.sortBy || 'createdAt',
        order: options.order || 'DESC'
      });

      const response = await fetch(
        `${this.apiBaseUrl}/reports?${params}`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('authToken')}`
          }
        }
      );

      if (!response.ok) {
        throw new Error('Error al obtener reportes');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching reports:', error);
      throw error;
    }
  }

  /**
   * Obtener reportes de un usuario (propios)
   * @param {string} userId - ID del usuario
   * @param {Object} options - { limit?, offset? }
   * @returns {Promise<Object>} Lista de reportes del usuario
   */
  async getUserReports(userId, options = {}) {
    try {
      const params = new URLSearchParams({
        limit: options.limit || 10,
        offset: options.offset || 0
      });

      const response = await fetch(
        `${this.apiBaseUrl}/reports/user/${userId}?${params}`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('authToken')}`
          }
        }
      );

      if (!response.ok) {
        throw new Error('Error al obtener reportes del usuario');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching user reports:', error);
      throw error;
    }
  }

  /**
   * Actualizar estado de un reporte (solo admin)
   * @param {string} reportId - ID del reporte
   * @param {Object} data - { status, notes? }
   * @returns {Promise<Object>} Reporte actualizado
   */
  async updateReportStatus(reportId, data) {
    try {
      const validStatuses = ['pending', 'investigating', 'resolved', 'dismissed'];
      if (!data.status || !validStatuses.includes(data.status)) {
        throw new Error('Estado inválido');
      }

      const response = await fetch(
        `${this.apiBaseUrl}/reports/${reportId}`,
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
        throw new Error(error.message || 'Error al actualizar reporte');
      }

      return await response.json();
    } catch (error) {
      console.error('Error updating report status:', error);
      throw error;
    }
  }

  /**
   * Obtener estadísticas de reportes (solo admin)
   * @returns {Promise<Object>} Estadísticas
   */
  async getReportStats() {
    try {
      const response = await fetch(
        `${this.apiBaseUrl}/reports/stats`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('authToken')}`
          }
        }
      );

      if (!response.ok) {
        throw new Error('Error al obtener estadísticas');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching report stats:', error);
      throw error;
    }
  }

  /**
   * Obtener etiqueta legible de razón
   * @param {string} reason - Código de razón
   * @returns {string} Etiqueta legible
   */
  getReasonLabel(reason) {
    return this.reasonLabels[reason] || reason;
  }

  /**
   * Obtener todas las razones válidas
   * @returns {Array} Array de razones
   */
  getValidReasons() {
    return this.validReasons;
  }

  /**
   * Obtener opciones para dropdown de razones
   * @returns {Array} Array de { value, label }
   */
  getReasonOptions() {
    return this.validReasons.map(reason => ({
      value: reason,
      label: this.reasonLabels[reason]
    }));
  }

  /**
   * Obtener badge de estado
   * @param {string} status - Estado del reporte
   * @returns {string} HTML del badge
   */
  static getStatusBadge(status) {
    const badges = {
      'pending': '<span class="badge bg-warning">Pendiente</span>',
      'investigating': '<span class="badge bg-info">Investigando</span>',
      'resolved': '<span class="badge bg-success">Resuelto</span>',
      'dismissed': '<span class="badge bg-secondary">Desestimado</span>'
    };
    return badges[status] || `<span class="badge bg-light">${status}</span>`;
  }

  /**
   * Validar descripción de reporte
   * @param {string} description - Descripción a validar
   * @returns {Object} { isValid, error }
   */
  static validateDescription(description) {
    if (!description || !description.trim()) {
      return { isValid: false, error: 'La descripción es requerida' };
    }
    if (description.length < 20) {
      return { isValid: false, error: 'La descripción debe tener al menos 20 caracteres' };
    }
    if (description.length > 1000) {
      return { isValid: false, error: 'La descripción no puede exceder 1000 caracteres' };
    }
    return { isValid: true };
  }

  /**
   * Formatear fecha de reporte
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
}

// Crear instancia global si no existe
if (typeof window !== 'undefined') {
  if (!window.reportService) {
    window.reportService = new ReportService();
  }
}
