/**
 * Configuración global de la aplicación
 * Centraliza las URLs del backend y configuraciones de API
 */

// Detectar automáticamente la URL base
const getBaseUrl = () => {
  const hostname = window.location.hostname;
  // Si estamos en local (desarrollo), usamos localhost:5000
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return 'http://localhost:5000';
  }
  // Si estamos en producción (Render), usamos la URL actual (mismo origen)
  return window.location.origin;
};

const BASE_URL = getBaseUrl();

const CONFIG = {
  // URL base del backend API (versión 1)
  API_BASE_URL: `${BASE_URL}/api/v1`,
  
  // URL del Socket.io server
  SOCKET_URL: BASE_URL,
  
  // Endpoints de la API
  ENDPOINTS: {
    // Autenticación
    AUTH: {
      REGISTER: '/auth/register',
      LOGIN: '/auth/login',
      LOGOUT: '/auth/logout',
      REFRESH_TOKEN: '/auth/refresh-token',
      FORGOT_PASSWORD: '/auth/forgot-password',
      RESET_PASSWORD: '/auth/reset-password',
      VERIFY_EMAIL: '/auth/verify-email',
      RESEND_VERIFICATION: '/auth/resend-verification'
    },
    
    // Usuarios
    USERS: {
      BASE: '/users',
      GET_BY_ID: (id) => `/users/${id}`,
      UPDATE: (id) => `/users/${id}`,
      DELETE: (id) => `/users/${id}`,
      STATS: '/users/stats'
    },
    
    // Tutores
    TUTORS: {
      BASE: '/tutors',
      SEARCH: '/tutors/search',
      GET_BY_ID: (id) => `/tutors/${id}`,
      CREATE_PROFILE: '/tutors/profile',
      UPDATE_PROFILE: '/tutors/profile',
      UPLOAD_CERTIFICATE: '/tutors/certificate',
      DELETE: (id) => `/tutors/${id}`
    },
    
    // Estudiantes
    STUDENTS: {
      BASE: '/students',
      GET_BY_ID: (id) => `/students/${id}`,
      CREATE_PROFILE: '/students/profile',
      UPDATE_PROFILE: '/students/profile',
      MY_SESSIONS: '/students/me/sessions',
      MY_ASSIGNMENTS: '/students/me/assignments',
      DELETE: (id) => `/students/${id}`
    },
    
    // Sesiones
    SESSIONS: {
      BASE: '/sessions',
      CREATE: '/sessions',
      GET_BY_ID: (id) => `/sessions/${id}`,
      CHECK_AVAILABILITY: (tutorId) => `/sessions/availability/${tutorId}`,
      CONFIRM: (id) => `/sessions/${id}/confirm`,
      START: (id) => `/sessions/${id}/start`,
      COMPLETE: (id) => `/sessions/${id}/complete`,
      CANCEL: (id) => `/sessions/${id}/cancel`,
      RESCHEDULE: (id) => `/sessions/${id}/reschedule`
    },
    
    // Pagos
    PAYMENTS: {
      BASE: '/payments',
      CREATE_INTENT: '/payments/create-intent',
      SETUP_INTENT: '/payments/setup-intent',
      GET_BY_ID: (id) => `/payments/${id}`,
      STATS: '/payments/stats',
      REFUND: (id) => `/payments/${id}/refund`,
      METHODS: '/payments/methods',
      REMOVE_METHOD: (id) => `/payments/methods/${id}`
    },
    
    // Mensajes
    MESSAGES: {
      BASE: '/messages',
      SEND: '/messages',
      CONVERSATIONS: '/messages/conversations',
      CONVERSATION_WITH: (userId) => `/messages/conversation/${userId}`,
      MARK_AS_READ: (id) => `/messages/${id}/read`,
      MARK_ALL_AS_READ: (userId) => `/messages/conversation/${userId}/read-all`,
      DELETE: (id) => `/messages/${id}`,
      UPLOAD: '/messages/upload',
      UNREAD_COUNT: '/messages/unread/count',
      SESSION_MESSAGES: (sessionId) => `/messages/session/${sessionId}`
    }
  },
  
  // Configuración de localStorage
  STORAGE_KEYS: {
    TOKEN: 'schooling_token',
    REFRESH_TOKEN: 'schooling_refresh_token',
    USER_DATA: 'schooling_user',
    THEME: 'schooling_theme'
  },
  
  // Configuración de la aplicación
  APP: {
    NAME: 'Schooling',
    VERSION: '1.0.0',
    DEFAULT_AVATAR: '/Imagenes/default-avatar.png',
    MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
    ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
    ALLOWED_DOCUMENT_TYPES: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
  },
  
  // Mensajes de error comunes
  ERROR_MESSAGES: {
    NETWORK_ERROR: 'Error de conexión. Por favor verifica tu conexión a internet.',
    UNAUTHORIZED: 'Sesión expirada. Por favor inicia sesión nuevamente.',
    FORBIDDEN: 'No tienes permisos para realizar esta acción.',
    NOT_FOUND: 'Recurso no encontrado.',
    SERVER_ERROR: 'Error del servidor. Por favor intenta más tarde.',
    VALIDATION_ERROR: 'Error de validación. Por favor verifica los datos ingresados.'
  }
};

// Hacer CONFIG disponible globalmente
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CONFIG;
}
