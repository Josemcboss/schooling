/**
 * Assignment Service
 * Maneja operaciones relacionadas con asignaciones
 */
class AssignmentService {
  /**
   * Obtener todas las asignaciones del estudiante
   */
  async getStudentAssignments() {
    try {
      const response = await apiService.get('/assignments');
      return response.data || [];
    } catch (error) {
      console.error('Error fetching student assignments:', error);
      throw error;
    }
  }

  /**
   * Obtener todas las asignaciones del tutor
   */
  async getTutorAssignments() {
    try {
      const response = await apiService.get('/assignments');
      return response.data || [];
    } catch (error) {
      console.error('Error fetching tutor assignments:', error);
      throw error;
    }
  }

  /**
   * Obtener asignación por ID
   */
  async getAssignmentById(assignmentId) {
    try {
      const response = await apiService.get(`/assignments/${assignmentId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching assignment:', error);
      throw error;
    }
  }

  /**
   * Crear nueva asignación (Tutor)
   */
  async createAssignment(assignmentData) {
    try {
      const response = await apiService.post('/assignments', assignmentData);
      return response.data;
    } catch (error) {
      console.error('Error creating assignment:', error);
      throw error;
    }
  }

  /**
   * Actualizar asignación
   */
  async updateAssignment(assignmentId, assignmentData) {
    try {
      const response = await apiService.put(`/assignments/${assignmentId}`, assignmentData);
      return response.data;
    } catch (error) {
      console.error('Error updating assignment:', error);
      throw error;
    }
  }

  /**
   * Entregar asignación (Estudiante sube archivos)
   */
  async submitAssignment(assignmentId, submissionData) {
    try {
      const response = await apiService.put(`/assignments/${assignmentId}/submit`, submissionData);
      return response.data;
    } catch (error) {
      console.error('Error submitting assignment:', error);
      throw error;
    }
  }

  /**
   * Calificar asignación (Tutor)
   */
  async gradeAssignment(assignmentId, gradeData) {
    try {
      const response = await apiService.put(`/assignments/${assignmentId}/grade`, gradeData);
      return response.data;
    } catch (error) {
      console.error('Error grading assignment:', error);
      throw error;
    }
  }

  /**
   * Eliminar asignación
   */
  async deleteAssignment(assignmentId) {
    try {
      const response = await apiService.delete(`/assignments/${assignmentId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting assignment:', error);
      throw error;
    }
  }

  /**
   * Subir archivos de la asignación
   */
  async uploadFiles(assignmentId, files) {
    try {
      const formData = new FormData();
      for (let i = 0; i < files.length; i++) {
        formData.append('files', files[i]);
      }
      
      const response = await apiService.uploadFile(`/assignments/${assignmentId}/upload`, formData);
      return response.data;
    } catch (error) {
      console.error('Error uploading files:', error);
      throw error;
    }
  }

  /**
   * Obtener estadísticas de asignaciones
   */
  async getAssignmentStats() {
    try {
      const response = await apiService.get('/assignments/stats');
      return response.data;
    } catch (error) {
      console.error('Error fetching assignment stats:', error);
      throw error;
    }
  }

  /**
   * Formatear datos de asignación para mostrar en UI
   */
  formatAssignmentData(assignment) {
    return {
      id: assignment.id,
      title: assignment.title || assignment.titulo,
      description: assignment.description || assignment.descripcion,
      studentName: assignment.student ? 
        `${assignment.student.firstName} ${assignment.student.lastName}` : 
        'N/A',
      tutorName: assignment.tutor ? 
        `${assignment.tutor.firstName} ${assignment.tutor.lastName}` : 
        'N/A',
      dueDate: new Date(assignment.dueDate || assignment.fechaVencimiento),
      status: assignment.status || assignment.estado,
      grade: assignment.grade || assignment.calificacion,
      submittedAt: assignment.submittedAt ? new Date(assignment.submittedAt) : null,
      attachments: assignment.attachments || [],
      studentAttachments: assignment.studentAttachments || []
    };
  }

  /**
   * Agrupar asignaciones por estado
   */
  groupAssignmentsByStatus(assignments) {
    return {
      pending: assignments.filter(a => a.status === 'assigned' || a.status === 'pending'),
      inProgress: assignments.filter(a => a.status === 'in-progress'),
      submitted: assignments.filter(a => a.status === 'submitted'),
      graded: assignments.filter(a => a.status === 'reviewed' || a.status === 'graded'),
      overdue: assignments.filter(a => {
        const dueDate = new Date(a.dueDate || a.fechaVencimiento);
        return dueDate < new Date() && a.status !== 'completed';
      })
    };
  }

  /**
   * Verificar si una asignación está vencida
   */
  isOverdue(assignment) {
    const dueDate = new Date(assignment.dueDate || assignment.fechaVencimiento);
    return dueDate < new Date() && assignment.status !== 'completed';
  }

  /**
   * Calcular días restantes
   */
  getDaysRemaining(assignment) {
    const dueDate = new Date(assignment.dueDate || assignment.fechaVencimiento);
    const now = new Date();
    const diffTime = dueDate - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  }

  /**
   * Obtener badge de estado con color
   */
  getStatusBadge(assignment) {
    const status = assignment.status || assignment.estado;
    const badges = {
      'assigned': { text: 'Asignada', class: 'badge-warning' },
      'pending': { text: 'Pendiente', class: 'badge-warning' },
      'in-progress': { text: 'En Progreso', class: 'badge-info' },
      'submitted': { text: 'Entregada', class: 'badge-primary' },
      'reviewed': { text: 'Calificada', class: 'badge-success' },
      'graded': { text: 'Calificada', class: 'badge-success' },
      'completed': { text: 'Completada', class: 'badge-success' },
      'overdue': { text: 'Vencida', class: 'badge-danger' }
    };

    return badges[status] || { text: status, class: 'badge-secondary' };
  }
}

// Crear instancia global
const assignmentService = new AssignmentService();
