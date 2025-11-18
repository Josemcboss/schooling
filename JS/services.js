/**
 * Servicio de Tutores
 * Maneja todas las operaciones relacionadas con tutores
 */

class TutorService {
  /**
   * Buscar tutores con filtros
   */
  async searchTutors(filters = {}) {
    try {
      return await apiService.get(CONFIG.ENDPOINTS.TUTORS.SEARCH, filters);
    } catch (error) {
      console.error('Search tutors error:', error);
      throw error;
    }
  }

  /**
   * Obtener tutor por ID
   */
  async getTutorById(id) {
    try {
      return await apiService.get(CONFIG.ENDPOINTS.TUTORS.GET_BY_ID(id));
    } catch (error) {
      console.error('Get tutor error:', error);
      throw error;
    }
  }

  /**
   * Crear perfil de tutor
   */
  async createProfile(profileData) {
    try {
      return await apiService.post(CONFIG.ENDPOINTS.TUTORS.CREATE_PROFILE, profileData);
    } catch (error) {
      console.error('Create tutor profile error:', error);
      throw error;
    }
  }

  /**
   * Actualizar perfil de tutor
   */
  async updateProfile(profileData) {
    try {
      return await apiService.put(CONFIG.ENDPOINTS.TUTORS.UPDATE_PROFILE, profileData);
    } catch (error) {
      console.error('Update tutor profile error:', error);
      throw error;
    }
  }

  /**
   * Subir certificado
   */
  async uploadCertificate(file) {
    try {
      return await apiService.uploadFile(CONFIG.ENDPOINTS.TUTORS.UPLOAD_CERTIFICATE, file, 'certificate');
    } catch (error) {
      console.error('Upload certificate error:', error);
      throw error;
    }
  }

  /**
   * Obtener todos los tutores (Admin)
   */
  async getAllTutors() {
    try {
      return await apiService.get(CONFIG.ENDPOINTS.TUTORS.BASE);
    } catch (error) {
      console.error('Get all tutors error:', error);
      throw error;
    }
  }
}

/**
 * Servicio de Estudiantes
 * Maneja todas las operaciones relacionadas con estudiantes
 */
class StudentService {
  /**
   * Obtener estudiante por ID
   */
  async getStudentById(id) {
    try {
      return await apiService.get(CONFIG.ENDPOINTS.STUDENTS.GET_BY_ID(id));
    } catch (error) {
      console.error('Get student error:', error);
      throw error;
    }
  }

  /**
   * Crear perfil de estudiante
   */
  async createProfile(profileData) {
    try {
      return await apiService.post(CONFIG.ENDPOINTS.STUDENTS.CREATE_PROFILE, profileData);
    } catch (error) {
      console.error('Create student profile error:', error);
      throw error;
    }
  }

  /**
   * Actualizar perfil de estudiante
   */
  async updateProfile(profileData) {
    try {
      return await apiService.put(CONFIG.ENDPOINTS.STUDENTS.UPDATE_PROFILE, profileData);
    } catch (error) {
      console.error('Update student profile error:', error);
      throw error;
    }
  }

  /**
   * Obtener mis sesiones
   */
  async getMySessions(filters = {}) {
    try {
      return await apiService.get(CONFIG.ENDPOINTS.STUDENTS.MY_SESSIONS, filters);
    } catch (error) {
      console.error('Get my sessions error:', error);
      throw error;
    }
  }

  /**
   * Obtener mis asignaciones
   */
  async getMyAssignments(filters = {}) {
    try {
      return await apiService.get(CONFIG.ENDPOINTS.STUDENTS.MY_ASSIGNMENTS, filters);
    } catch (error) {
      console.error('Get my assignments error:', error);
      throw error;
    }
  }

  /**
   * Obtener todos los estudiantes (Admin)
   */
  async getAllStudents() {
    try {
      return await apiService.get(CONFIG.ENDPOINTS.STUDENTS.BASE);
    } catch (error) {
      console.error('Get all students error:', error);
      throw error;
    }
  }
}

/**
 * Servicio de Sesiones
 * Maneja todas las operaciones relacionadas con sesiones de tutoría
 */
class SessionService {
  /**
   * Crear nueva sesión
   */
  async createSession(sessionData) {
    try {
      return await apiService.post(CONFIG.ENDPOINTS.SESSIONS.CREATE, sessionData);
    } catch (error) {
      console.error('Create session error:', error);
      throw error;
    }
  }

  /**
   * Obtener sesiones con filtros
   */
  async getSessions(filters = {}) {
    try {
      return await apiService.get(CONFIG.ENDPOINTS.SESSIONS.BASE, filters);
    } catch (error) {
      console.error('Get sessions error:', error);
      throw error;
    }
  }

  /**
   * Obtener sesión por ID
   */
  async getSessionById(id) {
    try {
      return await apiService.get(CONFIG.ENDPOINTS.SESSIONS.GET_BY_ID(id));
    } catch (error) {
      console.error('Get session error:', error);
      throw error;
    }
  }

  /**
   * Verificar disponibilidad de tutor
   */
  async checkAvailability(tutorId, startTime, endTime) {
    try {
      return await apiService.get(CONFIG.ENDPOINTS.SESSIONS.CHECK_AVAILABILITY(tutorId), {
        startTime,
        endTime
      });
    } catch (error) {
      console.error('Check availability error:', error);
      throw error;
    }
  }

  /**
   * Confirmar sesión (Tutor)
   */
  async confirmSession(id) {
    try {
      return await apiService.put(CONFIG.ENDPOINTS.SESSIONS.CONFIRM(id));
    } catch (error) {
      console.error('Confirm session error:', error);
      throw error;
    }
  }

  /**
   * Iniciar sesión
   */
  async startSession(id) {
    try {
      return await apiService.put(CONFIG.ENDPOINTS.SESSIONS.START(id));
    } catch (error) {
      console.error('Start session error:', error);
      throw error;
    }
  }

  /**
   * Completar sesión (Tutor)
   */
  async completeSession(id, completionData = {}) {
    try {
      return await apiService.put(CONFIG.ENDPOINTS.SESSIONS.COMPLETE(id), completionData);
    } catch (error) {
      console.error('Complete session error:', error);
      throw error;
    }
  }

  /**
   * Cancelar sesión
   */
  async cancelSession(id, reason = '') {
    try {
      return await apiService.put(CONFIG.ENDPOINTS.SESSIONS.CANCEL(id), { reason });
    } catch (error) {
      console.error('Cancel session error:', error);
      throw error;
    }
  }

  /**
   * Reprogramar sesión
   */
  async rescheduleSession(id, newStartTime, newEndTime) {
    try {
      return await apiService.put(CONFIG.ENDPOINTS.SESSIONS.RESCHEDULE(id), {
        newStartTime,
        newEndTime
      });
    } catch (error) {
      console.error('Reschedule session error:', error);
      throw error;
    }
  }
}

// Instancias globales
const tutorService = new TutorService();
const studentService = new StudentService();
const sessionService = new SessionService();
