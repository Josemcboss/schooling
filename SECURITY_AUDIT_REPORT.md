# 🔍 AUDITORÍA DE SEGURIDAD - SCHOOLING PLATFORM
## Reporte Exhaustivo de Vulnerabilidades, Bugs y Problemas

**Fecha:** 29 de Octubre, 2025  
**Proyecto:** Schooling Platform  
**Estado:** ⚠️ CRÍTICO - Requiere Atención Inmediata

---

## 📋 ÍNDICE
1. [Vulnerabilidades de Seguridad Críticas](#vulnerabilidades-críticas)
2. [Problemas de Lógica de Negocio](#problemas-lógica)
3. [Bugs y Errores de Implementación](#bugs)
4. [Problemas de Arquitectura](#arquitectura)
5. [Mala Prácticas](#mala-prácticas)
6. [Resumen de Correcciones](#resumen)

---

## 🚨 VULNERABILIDADES CRÍTICAS

### 1. **CORS Demasiado Permisivo en Desarrollo**
**Severidad:** 🔴 CRÍTICA  
**Ubicación:** `backend/src/middleware/cors.js`, línea 9-10  
**Problema:**
```javascript
// ❌ INSEGURO
if (process.env.NODE_ENV !== 'production') {
    res.header('Access-Control-Allow-Origin', req.get('origin') || '*');
    res.header('Access-Control-Allow-Credentials', 'true');
}
```

**Riesgos:**
- Permite requests desde cualquier origen en desarrollo
- Si se despliega sin cambiar NODE_ENV, es vulnerable a CSRF
- Combinado con `credentials: true`, permite ataques de robo de cookies

**Corrección:**
```javascript
// ✅ SEGURO
const ALLOWED_ORIGINS = [
  'http://localhost:3000',
  'http://localhost:8000',
  'https://yourdomain.com'
];

const corsMiddleware = cors({
  origin: (origin, callback) => {
    // Permitir requests sin origin (mobile apps, Postman, etc.)
    if (!origin || ALLOWED_ORIGINS.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  optionsSuccessStatus: 200
});
```

---

### 2. **Configuración de JWT Insegura**
**Severidad:** 🔴 CRÍTICA  
**Ubicación:** `backend/src/config/environment.js`, línea 20-24  
**Problema:**
```javascript
// ❌ INSEGURO - Secretos por defecto en el código
jwt: {
    secret: process.env.JWT_SECRET || 'your_jwt_secret_key',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'your_refresh_secret',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d'
}
```

**Riesgos:**
- Si falta la variable de entorno, se usan secretos hardcodeados débiles
- Los secretos por defecto son públicos (están en documentación)
- Refresh token dura 30 días - demasiado tiempo
- Sin validación de que existan en producción

**Corrección:**
```javascript
// ✅ SEGURO
const config = {
  jwt: {
    secret: (() => {
      if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET) {
        throw new Error('JWT_SECRET must be set in production');
      }
      return process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');
    })(),
    expiresIn: process.env.JWT_EXPIRES_IN || '1h', // 1 hora, no 7 días
    refreshSecret: (() => {
      if (process.env.NODE_ENV === 'production' && !process.env.JWT_REFRESH_SECRET) {
        throw new Error('JWT_REFRESH_SECRET must be set in production');
      }
      return process.env.JWT_REFRESH_SECRET || crypto.randomBytes(32).toString('hex');
    })(),
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' // 7 días es aceptable
  }
};
```

---

### 3. **Falta Validación en Refresh Token**
**Severidad:** 🔴 CRÍTICA  
**Ubicación:** `backend/src/controllers/authController.js`, línea ~250-300  
**Problema:**
El endpoint `/refresh-token` NO valida si el usuario sigue siendo activo o si su cuenta fue desactivada después del login.

**Riesgo:** 
Un usuario puede tener un refresh token válido, su cuenta es desactivada por admin, pero aún puede obtener nuevos access tokens indefinidamente.

**Corrección:**
```javascript
// ✅ SEGURO - Agregar validación en refreshToken
async refreshToken(req, res) {
  try {
    const { refreshToken } = req.body;

    // Verificar refresh token
    let decoded;
    try {
      decoded = jwt.verify(refreshToken, config.jwt.refreshSecret);
    } catch (error) {
      return errorResponse(res, 'Refresh token inválido o expirado', 401);
    }

    // ⭐ CRÍTICO: Verificar que el usuario siga siendo activo
    const user = await User.findByPk(decoded.userId, {
      attributes: ['id', 'isActive', 'role']
    });

    if (!user || !user.isActive) {
      logger.warn(`Refresh attempt with inactive or deleted user: ${decoded.userId}`);
      return errorResponse(res, 'Usuario inactivo o no existe', 403);
    }

    // Generar nuevo access token
    const accessToken = jwt.sign(
      { userId: user.id, role: user.role },
      config.jwt.secret,
      { expiresIn: config.jwt.expiresIn }
    );

    return successResponse(res, 'Token renovado', { accessToken });
  } catch (error) {
    logger.error('Error in refreshToken:', error);
    return errorResponse(res, 'Error al renovar token', 500);
  }
}
```

---

### 4. **SQL Injection en Frontend - XSS Potencial**
**Severidad:** 🔴 CRÍTICA  
**Ubicación:** `JS/sessionService.js`, `HTML/Secciones_tutores.html` (createSessionCard)  
**Problema:**
```javascript
// ❌ INSEGURO - No sanitiza salida
const studentName = session.student?.user ? 
  `${session.student.user.firstName} ${session.student.user.lastName}` : 
  'Estudiante';

return `
    <div class="section-card p-3 mb-3">
        ...
        <h6 class="mb-1">${session.subject || 'Sesión'}</h6>
        ...
`;
```

**Riesgo:** 
Si un usuario malicioso pone HTML/JavaScript en su nombre, se ejecutará en la página.
Ejemplo: nombre = `<img src=x onerror="alert('XSS')">`

**Corrección:**
```javascript
// ✅ SEGURO - Sanitizar output
function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}

const studentName = session.student?.user ? 
  `${escapeHtml(session.student.user.firstName)} ${escapeHtml(session.student.user.lastName)}` : 
  'Estudiante';

const subjectText = escapeHtml(session.subject || 'Sesión');

// O mejor aún, usar textContent en lugar de innerHTML
const card = document.createElement('div');
card.className = 'section-card p-3 mb-3';
const title = document.createElement('h6');
title.className = 'mb-1';
title.textContent = subjectText; // ✅ Seguro
card.appendChild(title);
```

---

### 5. **Tokens Almacenados en localStorage (Vulnerable a XSS)**
**Severidad:** 🟠 ALTA  
**Ubicación:** `JS/authService.js`, `JS/apiService.js`  
**Problema:**
```javascript
// ❌ RIESGO - localStorage accesible por cualquier script
localStorage.setItem(CONFIG.STORAGE_KEYS.TOKEN, response.data.accessToken);
localStorage.setItem(CONFIG.STORAGE_KEYS.REFRESH_TOKEN, response.data.refreshToken);
```

**Riesgo:**
- Si hay XSS, malware JavaScript puede leer tokens
- localStorage persiste entre pestañas/sesiones

**Corrección Parcial (Mejor Alternativa):**
```javascript
// ✅ MEJOR - Usar httpOnly cookies (requiere backend)
// En Backend: Configurar cookie httpOnly en login
res.cookie('accessToken', token, {
  httpOnly: true,      // ✅ No accesible desde JS
  secure: true,        // ✅ Solo HTTPS en producción
  sameSite: 'Strict',  // ✅ Protege contra CSRF
  maxAge: 3600000      // 1 hora
});

// En Frontend: No necesita almacenar nada
// El navegador envía la cookie automáticamente
```

---

### 6. **Validación de Email Insuficiente**
**Severidad:** 🟠 ALTA  
**Ubicación:** `backend/src/middleware/validator.js`  
**Problema:**
```javascript
// ❌ INSUFICIENTE - Validación débil
const emailValidation = [
  body('email')
    .isEmail()
    .normalizeEmail(),
  // Falta verificar que sea realmente un email
];
```

**Riesgo:**
- Emails fake como "test@test"
- No hay verificación de dominio válido
- Posible spam

**Corrección:**
```javascript
// ✅ MEJOR - Validación robusta
const emailValidation = [
  body('email')
    .trim()
    .toLowerCase()
    .isEmail()
    .withMessage('Email debe ser válido')
    .normalizeEmail()
    .bail()
    .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
    .withMessage('Email debe tener dominio válido')
    .isLength({ max: 254 })
    .withMessage('Email muy largo'),
  
  // Agregar validación de dominio (opcional pero recomendado)
  async (req, res, next) => {
    const email = req.body.email;
    try {
      // Verifica MX records del dominio
      const dns = require('dns').promises;
      const domain = email.split('@')[1];
      const records = await dns.resolveMx(domain);
      if (!records || records.length === 0) {
        return res.status(400).json({ error: 'Dominio de email no válido' });
      }
    } catch (error) {
      return res.status(400).json({ error: 'No se pudo verificar dominio de email' });
    }
    next();
  }
];
```

---

### 7. **Falta Rate Limiting en Endpoints Críticos**
**Severidad:** 🟠 ALTA  
**Ubicación:** `backend/src/routes/sessionRoutes.js`, otras rutas  
**Problema:**
Algunos endpoints no tienen rate limiting:
- POST /sessions (crear sesión)
- PUT /sessions/:id/confirm (confirmar sesión)
- PUT /sessions/:id/cancel (cancelar sesión)

Esto permite ataques de negación de servicio (DoS).

**Corrección:**
```javascript
// ✅ SEGURO - Agregar rate limiting
const sessionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 50, // 50 requests por usuario
  keyGenerator: (req, res) => req.user?.id || req.ip, // Por usuario ID o IP
  skip: (req, res) => req.user?.role === 'admin', // Excepto admin
  message: 'Demasiados requests, intenta más tarde'
});

router.post('/sessions', sessionLimiter, authenticate, createSession);
router.put('/sessions/:id/confirm', sessionLimiter, authenticate, confirmSession);
router.put('/sessions/:id/cancel', sessionLimiter, authenticate, cancelSession);
```

---

## 🐛 PROBLEMAS DE LÓGICA DE NEGOCIO

### 8. **Sesión Puede Ser Aceptada Múltiples Veces**
**Severidad:** 🟡 MEDIA  
**Ubicación:** `backend/src/controllers/sessionController.js` (confirmSession)  
**Problema:**
No hay validación de que el estado de la sesión sea "scheduled" antes de confirmarla.

```javascript
// ❌ INSEGURO - Sin validación de estado
async confirmSession(req, res) {
  const { sessionId } = req.params;
  const session = await Session.findByPk(sessionId);
  
  // Falta validar estado actual
  await session.update({ status: 'confirmed' });
  
  return successResponse(res, 'Sesión confirmada');
}
```

**Riesgo:**
- Confirmar una sesión ya confirmada
- Confirmar una sesión cancelada

**Corrección:**
```javascript
// ✅ SEGURO
async confirmSession(req, res) {
  const { sessionId } = req.params;
  const session = await Session.findByPk(sessionId);

  if (!session) {
    return errorResponse(res, 'Sesión no encontrada', 404);
  }

  // ⭐ Validar estado
  if (session.status !== 'scheduled') {
    return errorResponse(
      res, 
      `No se puede confirmar sesión en estado: ${session.status}`, 
      400
    );
  }

  await session.update({ status: 'confirmed', confirmedAt: new Date() });
  
  return successResponse(res, 'Sesión confirmada');
}
```

---

### 9. **Tutor Puede Confirmar Sesión de Otro Tutor**
**Severidad:** 🔴 CRÍTICA  
**Ubicación:** `backend/src/controllers/sessionController.js`  
**Problema:**
```javascript
// ❌ INSEGURO - Sin verificación de propiedad
async confirmSession(req, res) {
  const { sessionId } = req.params;
  const session = await Session.findByPk(sessionId);
  
  // Falta verificar que req.user.id === session.tutorId
  await session.update({ status: 'confirmed' });
}
```

**Riesgo:** Autorización insuficiente (IDOR - Insecure Direct Object Reference)

**Corrección:**
```javascript
// ✅ SEGURO
async confirmSession(req, res) {
  const { sessionId } = req.params;
  const session = await Session.findByPk(sessionId);

  if (!session) {
    return errorResponse(res, 'Sesión no encontrada', 404);
  }

  // ⭐ Verificar que es el tutor de la sesión
  if (session.tutorId !== req.user.id) {
    logger.warn(`Unauthorized session access: user ${req.user.id} tried to confirm session ${sessionId}`);
    return errorResponse(res, 'No tienes permiso para esta acción', 403);
  }

  if (session.status !== 'scheduled') {
    return errorResponse(res, `No se puede confirmar sesión en estado: ${session.status}`, 400);
  }

  await session.update({ status: 'confirmed' });
  return successResponse(res, 'Sesión confirmada');
}
```

---

### 10. **Estudiante Puede Ver Sesiones de Otros Estudiantes**
**Severidad:** 🔴 CRÍTICA  
**Ubicación:** `backend/src/controllers/sessionController.js` (getStudentSessions)  
**Problema:**
```javascript
// ❌ INSEGURO - Sin filtrar por usuario actual
async getStudentSessions(req, res) {
  // Falta: where: { studentId: req.user.id }
  const sessions = await Session.findAll({
    include: [{ model: Student, as: 'student' }]
  });
  return successResponse(res, 'Sesiones obtenidas', sessions);
}
```

**Riesgo:** Data leak - ver sesiones privadas de otros usuarios

**Corrección:**
```javascript
// ✅ SEGURO
async getStudentSessions(req, res) {
  try {
    // ⭐ Obtener usuario del token
    const user = await User.findByPk(req.user.id);
    const student = await Student.findOne({ where: { userId: user.id } });

    if (!student) {
      return errorResponse(res, 'Perfil de estudiante no encontrado', 404);
    }

    // ⭐ Filtrar solo sesiones del estudiante actual
    const sessions = await Session.findAll({
      where: { studentId: student.id },
      include: [
        { model: Student, as: 'student', include: [{ model: User, as: 'user' }] },
        { model: Tutor, as: 'tutor', include: [{ model: User, as: 'user' }] }
      ],
      order: [['scheduledStartTime', 'DESC']]
    });

    return successResponse(res, 'Sesiones obtenidas', sessions);
  } catch (error) {
    logger.error('Error in getStudentSessions:', error);
    return errorResponse(res, 'Error al obtener sesiones', 500);
  }
}
```

---

## ⚠️ BUGS Y ERRORES DE IMPLEMENTACIÓN

### 11. **Endpoint Inexistente /api/auth/profile**
**Severidad:** 🟡 MEDIA  
**Ubicación:** `JS/authService.js` línea ~190, Frontend intenta usar endpoint  
**Problema:**
Frontend llama a `fetchCurrentUser()` que hace GET `/api/auth/profile`, pero este endpoint no existe en el backend.

```javascript
// ❌ ERROR
async fetchCurrentUser() {
  const response = await apiService.get('/auth/profile');
  return response.data;
}
```

**Solución:** (Ya corregida en tu código actual)
Usar `getCurrentUser()` que lee localStorage, que es más seguro para datos no sensibles.

---

### 12. **Error de Navegación a /HTML/undefined**
**Severidad:** 🟡 MEDIA  
**Ubicación:** Varios archivos HTML  
**Problema:**
El código intenta redirigir a rutas no inicializadas causando `undefined` en la URL.

**Solución:** Verif icar que todas las variables de ruta están definidas antes de usarlas:

```javascript
// ❌ MAL
window.location.href = `/HTML/${profileName}`;

// ✅ BIEN
if (!profileName) {
  window.location.href = '/HTML/Main.html';
} else {
  window.location.href = `/HTML/${profileName}`;
}
```

---

### 13. **Falta Manejo de Errores en Promises**
**Severidad:** 🟡 MEDIA  
**Ubicación:** `HTML/Secciones_tutores.html`, `JS/sessionService.js`  
**Problema:**
```javascript
// ❌ SIN MANEJO DE ERROR
const sessions = await sessionService.getTutorSessions();
// Si falla, la app se rompe sin mensaje

// Mejor:
try {
  const sessions = await sessionService.getTutorSessions();
} catch (error) {
  console.error('Error:', error);
  showMessage('Error al cargar sesiones', 'error');
}
```

---

## 🏗️ PROBLEMAS DE ARQUITECTURA

### 14. **Falta Separación Entre Frontend y Backend**
**Severidad:** 🟡 MEDIA  
**Problema:**
El frontend está en la misma carpeta que el backend, lo que complica:
- Deployments independientes
- Manejo de versiones
- CI/CD

**Solución:**
```
proyecto/
├── backend/          (Node.js Express)
├── frontend/         (Vanilla JS o Framework)
└── docs/
```

---

### 15. **Falta Validación de Datos en Backend**
**Severidad:** 🟡 MEDIA  
**Ubicación:** `backend/src/controllers/sessionController.js`  
**Problema:**
```javascript
// ❌ SIN VALIDACIÓN
async createSession(req, res) {
  const { tutorId, studentId, subject, scheduledStartTime, scheduledEndTime } = req.body;
  
  // Crear directamente sin validar
  const session = await Session.create({...});
}
```

**Solución:**
```javascript
// ✅ CON VALIDACIÓN
async createSession(req, res) {
  const { tutorId, studentId, subject, scheduledStartTime, scheduledEndTime, modality } = req.body;

  // Validaciones
  if (!subject || subject.trim().length === 0) {
    return errorResponse(res, 'El asunto es requerido', 400);
  }

  const startDate = new Date(scheduledStartTime);
  const endDate = new Date(scheduledEndTime);

  if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
    return errorResponse(res, 'Fechas inválidas', 400);
  }

  if (startDate >= endDate) {
    return errorResponse(res, 'La fecha de inicio debe ser antes de la fecha final', 400);
  }

  if (startDate < new Date()) {
    return errorResponse(res, 'No se pueden agendar sesiones en el pasado', 400);
  }

  if (!['online', 'in-person', 'hybrid'].includes(modality)) {
    return errorResponse(res, 'Modalidad inválida', 400);
  }

  // Verificar que tutor y estudiante existen
  const tutor = await Tutor.findByPk(tutorId);
  const student = await Student.findByPk(studentId);

  if (!tutor || !student) {
    return errorResponse(res, 'Tutor o estudiante no encontrado', 404);
  }

  // Crear sesión
  const session = await Session.create({...});
  return successResponse(res, 'Sesión creada', session, 201);
}
```

---

## 💻 MALA PRÁCTICAS

### 16. **Hardcodear URLs del Backend**
**Severidad:** 🟡 MEDIA  
**Ubicación:** `JS/config.js`  
**Problema:**
```javascript
// ❌ HARDCODEADO
const CONFIG = {
  API_BASE_URL: 'http://localhost:5000/api',
};
```

**Solución:**
```javascript
// ✅ DINÁMICO
const CONFIG = {
  API_BASE_URL: (() => {
    if (typeof window !== 'undefined') {
      // En navegador
      if (window.location.hostname === 'localhost') {
        return 'http://localhost:5000/api';
      } else {
        // Usar misma URL que frontend
        return `${window.location.protocol}//${window.location.hostname}:5000/api`;
      }
    }
    return 'http://localhost:5000/api';
  })(),
};
```

---

### 17. **Falta de Validación en Cliente vs Servidor**
**Severidad:** 🟡 MEDIA  
**Problema:**
Validación completa en backend pero NADA en frontend -> Mala UX

**Solución:**
```javascript
// Validación en frontend ANTES de enviar
function validateSessionForm(data) {
  const errors = [];

  if (!data.subject || data.subject.trim() === '') {
    errors.push('El asunto es requerido');
  }

  if (!data.scheduledStartTime) {
    errors.push('La fecha de inicio es requerida');
  }

  if (!data.scheduledEndTime) {
    errors.push('La fecha final es requerida');
  }

  const start = new Date(data.scheduledStartTime);
  const end = new Date(data.scheduledEndTime);

  if (start >= end) {
    errors.push('La fecha de inicio debe ser anterior a la fecha final');
  }

  if (start < new Date()) {
    errors.push('No se pueden agendar sesiones en el pasado');
  }

  return errors;
}

// Usar antes de submit
const errors = validateSessionForm(formData);
if (errors.length > 0) {
  showMessage(errors.join('; '), 'error');
  return;
}

// Enviar al servidor (que también valida)
await sessionService.createSession(formData);
```

---

### 18. **Sin Logs Significativos en Errores**
**Severidad:** 🟡 MEDIA  
**Ubicación:** Frontend - `JS/apiService.js`  
**Problema:**
```javascript
// ❌ POBRE LOGGING
catch (error) {
  console.error('Error:', error);
  throw error;
}
```

**Solución:**
```javascript
// ✅ LOGGING DETALLADO
catch (error) {
  const errorInfo = {
    endpoint: endpoint,
    method: 'GET',
    status: response?.status,
    message: error.message,
    timestamp: new Date().toISOString(),
    userAgent: navigator.userAgent
  };
  
  console.error('API Error:', errorInfo);
  
  // Si es un error de servidor, guardar para reporting
  if (response?.status >= 500) {
    this.reportError(errorInfo);
  }
  
  throw error;
}
```

---

### 19. **Falta de Comprobación de Rol en Frontend**
**Severidad:** 🟡 MEDIA  
**Ubicación:** `HTML/Secciones_tutores.html`  
**Problema:**
Verificación de rol ocurre DESPUÉS de renderizar:
```javascript
// ❌ ORDEN INCORRECTO
document.addEventListener('DOMContentLoaded', async () => {
  // Página ya renderizada
  
  const user = authService.getCurrentUser();
  if (user.role !== 'tutor') { // Aquí
    window.location.href = '/HTML/Main.html';
  }
});
```

**Solución:**
```javascript
// ✅ ORDEN CORRECTO
document.addEventListener('DOMContentLoaded', async () => {
  // Verificar ANTES de mostrar contenido
  if (!authService.isAuthenticated()) {
    window.location.href = '/HTML/Login.html';
    return;
  }

  const user = authService.getCurrentUser();
  if (user?.role !== 'tutor') {
    window.location.href = '/HTML/Main.html';
    return;
  }

  // AHORA renderizar
  await loadSessions();
});
```

---

### 20. **Falta Versionado de API**
**Severidad:** 🟡 MEDIA  
**Problema:**
Rutas: `/api/auth/login` Sin versión, dificulta cambios futuros

**Solución:**
```javascript
// En backend/src/routes/index.js
router.use('/v1/auth', require('./authRoutes'));
router.use('/v1/users', require('./userRoutes'));
router.use('/v1/sessions', require('./sessionRoutes'));

// Frontend
const CONFIG = {
  API_BASE_URL: 'http://localhost:5000/api/v1',
};
```

---

## 📊 RESUMEN DE HALLAZGOS

### Distribución por Severidad:
- 🔴 **CRÍTICA (5):** #1, #2, #3, #4, #9, #10
- 🟠 **ALTA (3):** #5, #6, #7
- 🟡 **MEDIA (12):** #8, #11-#20

### Distribución por Categoría:
- **Seguridad:** 7
- **Lógica de Negocio:** 3
- **Bugs:** 2
- **Arquitectura:** 2
- **Malas Prácticas:** 6

---

## ✅ PLAN DE ACCIÓN RECOMENDADO

### **FASE 1: CRÍTICA (48 HORAS)**
1. ✅ Reemplazar secretos JWT hardcodeados
2. ✅ Implementar CORS blancklist
3. ✅ Validar autorización (IDOR) en todas rutas
4. ✅ Sanitizar salida (XSS)
5. ✅ Validar estado de sesión antes de confirmar

### **FASE 2: ALTA (1 SEMANA)**
6. ✅ Implementar httpOnly cookies para tokens
7. ✅ Rate limiting en endpoints críticos
8. ✅ Validación robusta de emails

### **FASE 3: MEDIA (2 SEMANAS)**
9. ✅ Mejorar logging
10. ✅ Agregar versionado de API
11. ✅ Validación en cliente

---

