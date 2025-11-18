# 🛡️ MIDDLEWARE DOCUMENTATION

## Tabla de Contenidos
1. [Seguridad (Security)](#seguridad)
2. [Autenticación (Authentication)](#autenticación)
3. [Rate Limiting](#rate-limiting)
4. [Validación (Validation)](#validación)
5. [CORS](#cors)
6. [Error Handling](#error-handling)

---

## Seguridad

### Helmet - Headers de Seguridad HTTP

**Ubicación:** `src/middleware/security.js`

Helmet configura automáticamente headers de seguridad para proteger contra vulnerabilidades comunes:

#### Headers Configurados:

```javascript
// Producción
- Content-Security-Policy (CSP)
- Cross-Origin-Embedder-Policy
- Cross-Origin-Opener-Policy
- Cross-Origin-Resource-Policy
- DNS-Prefetch-Control
- Expect-CT
- X-Frame-Options: DENY
- Strict-Transport-Security (HSTS)
- X-Content-Type-Options: nosniff
- X-XSS-Protection
- Referrer-Policy: strict-origin-when-cross-origin

// Desarrollo (más permisivo)
- Content-Security-Policy: deshabilitado
- HSTS: deshabilitado (no es HTTPS)
- Otros headers: configurados pero más permisivos
```

#### Uso:

```javascript
const { helmet } = require('./src/middleware/security');
app.use(helmet);
```

### Custom Security Headers

Headers adicionales personalizados:

```javascript
// Cache control para APIs
Cache-Control: no-store, no-cache, must-revalidate, private

// Headers de seguridad adicionales
X-API-Version: 1.0.0
X-Download-Options: noopen
X-Permitted-Cross-Domain-Policies: none
```

### Sanitización de Inputs

Limpia y sanitiza todos los inputs del usuario:

```javascript
const { sanitizeInput } = require('./src/middleware/security');
app.use(sanitizeInput);
```

**Funcionalidad:**
- Elimina espacios en blanco al inicio y final
- Aplica a query params y body
- Previene ataques XSS básicos

### Prevención de Timing Attacks

Añade delay aleatorio en rutas de autenticación:

```javascript
const { preventTimingAttacks } = require('./src/middleware/security');
app.use(preventTimingAttacks);
```

**Rutas protegidas:**
- `/auth/*`
- `/login`

**Delay:** 0-100ms aleatorio

---

## Autenticación

### JWT Authentication

**Ubicación:** `src/middleware/auth.js`

#### 1. `authenticate()` - Autenticación Requerida

Verifica que el usuario esté autenticado con JWT válido:

```javascript
const { authenticate } = require('./src/middleware/auth');

router.get('/profile', authenticate, async (req, res) => {
  // req.user contiene los datos del usuario autenticado
  const user = req.user;
});
```

**Proceso:**
1. Extrae token del header `Authorization: Bearer <token>`
2. Verifica firma JWT con secret
3. Busca usuario en base de datos
4. Valida que usuario esté activo (`isActive: true`)
5. Añade `req.user` con datos del usuario
6. Registra en logs (Winston)

**Errores:**
- 401: Token no proporcionado
- 401: Token inválido o expirado
- 401: Usuario no encontrado
- 403: Usuario inactivo

#### 2. `authorize(...roles)` - Autorización por Rol

Verifica que el usuario tenga uno de los roles permitidos:

```javascript
const { authenticate, authorize } = require('./src/middleware/auth');

// Solo tutores
router.post('/sessions', authenticate, authorize('tutor'), createSession);

// Tutores o admins
router.get('/reports', authenticate, authorize('tutor', 'admin'), getReports);

// Todos los roles autenticados
router.get('/notifications', authenticate, getNotifications);
```

**Roles disponibles:**
- `student` - Estudiante
- `tutor` - Tutor
- `admin` - Administrador

**Errores:**
- 403: Acceso denegado (rol insuficiente)

#### 3. `optionalAuth()` - Autenticación Opcional

Intenta autenticar pero no bloquea si falla:

```javascript
const { optionalAuth } = require('./src/middleware/auth');

router.get('/tutors', optionalAuth, getTutors);
// Si está autenticado: req.user existe
// Si no está autenticado: req.user es null (pero continúa)
```

**Uso:**
- Rutas públicas con personalización
- Contenido que varía según autenticación

#### 4. `requireEmailVerified()` - Email Verificado

Verifica que el usuario haya verificado su email:

```javascript
const { authenticate, requireEmailVerified } = require('./src/middleware/auth');

router.post('/sessions', authenticate, requireEmailVerified, createSession);
```

**Errores:**
- 403: Email no verificado

#### 5. `requireOwnership(paramName)` - Propiedad de Recurso

Verifica que el usuario acceda a sus propios recursos:

```javascript
const { authenticate, requireOwnership } = require('./src/middleware/auth');

// Solo puede editar su propio perfil
router.put('/users/:id', authenticate, requireOwnership('id'), updateUser);
```

**Funcionalidad:**
- Compara `req.params[paramName]` con `req.user.id`
- Admins pueden acceder a cualquier recurso
- Otros roles solo a recursos propios

**Errores:**
- 403: No puedes acceder a este recurso

---

## Rate Limiting

**Ubicación:** `src/middleware/rateLimiter.js`

Protege contra ataques de fuerza bruta, spam y abuso de API.

### Limitadores Disponibles:

#### 1. `apiLimiter` - Límite General de API

```javascript
const { apiLimiter } = require('./src/middleware/rateLimiter');
app.use('/api/', apiLimiter);
```

**Límites:**
- 100 requests por 15 minutos
- Por IP
- Responde con 429 Too Many Requests

#### 2. `authLimiter` - Protección Login/Registro

```javascript
const { authLimiter } = require('./src/middleware/rateLimiter');
router.post('/auth/login', authLimiter, login);
router.post('/auth/register', authLimiter, register);
```

**Límites:**
- 5 intentos por 15 minutos
- Por IP + email
- Solo cuenta intentos fallidos
- Previene brute force

#### 3. `createLimiter` - Creación de Recursos

```javascript
const { createLimiter } = require('./src/middleware/rateLimiter');
router.post('/sessions', authenticate, createLimiter, createSession);
router.post('/assignments', authenticate, createLimiter, createAssignment);
```

**Límites:**
- 20 creaciones por hora
- Previene spam de creación

#### 4. `messageLimiter` - Mensajes/Chat

```javascript
const { messageLimiter } = require('./src/middleware/rateLimiter');
router.post('/messages', authenticate, messageLimiter, sendMessage);
```

**Límites:**
- 30 mensajes por minuto
- Previene spam de chat

#### 5. `uploadLimiter` - Subida de Archivos

```javascript
const { uploadLimiter } = require('./src/middleware/rateLimiter');
router.post('/uploads', authenticate, uploadLimiter, upload);
```

**Límites:**
- 50 uploads por hora
- Previene abuso de almacenamiento

#### 6. `passwordResetLimiter` - Reset de Contraseña

```javascript
const { passwordResetLimiter } = require('./src/middleware/rateLimiter');
router.post('/auth/forgot-password', passwordResetLimiter, forgotPassword);
```

**Límites:**
- 3 resets por hora
- Previene spam de emails

#### 7. `emailVerificationLimiter` - Verificación de Email

```javascript
const { emailVerificationLimiter } = require('./src/middleware/rateLimiter');
router.post('/auth/resend-verification', emailVerificationLimiter, resendVerification);
```

**Límites:**
- 5 verificaciones por hora
- Previene spam de emails

### Custom Rate Limiter

Crea límites personalizados:

```javascript
const { createCustomLimiter } = require('./src/middleware/rateLimiter');

const customLimiter = createCustomLimiter(
  10,           // max requests
  60 * 1000,    // 1 minuto
  'Límite personalizado excedido'
);

router.post('/custom-endpoint', customLimiter, handler);
```

---

## Validación

**Ubicación:** `src/middleware/validator.js`

Validación de inputs con `express-validator`.

### Validaciones de Autenticación

#### Registro:
```javascript
const { registerValidation } = require('./src/middleware/validator');

router.post('/auth/register', registerValidation, register);
```

**Valida:**
- Email válido y normalizado
- Contraseña mínimo 6 caracteres
- Contraseña con mayúscula, minúscula y número
- Nombre: 2-50 caracteres
- Apellido: 2-50 caracteres
- Rol: student/tutor/admin (opcional)

#### Login:
```javascript
const { loginValidation } = require('./src/middleware/validator');

router.post('/auth/login', loginValidation, login);
```

**Valida:**
- Email válido
- Contraseña no vacía

#### Cambio de Contraseña:
```javascript
const { changePasswordValidation } = require('./src/middleware/validator');

router.post('/auth/change-password', changePasswordValidation, changePassword);
```

### Validaciones de Sesiones

#### Crear Sesión:
```javascript
const { createSessionValidation } = require('./src/middleware/validator');

router.post('/sessions', createSessionValidation, createSession);
```

**Valida:**
- tutorId: UUID válido
- studentId: UUID válido
- scheduledStartTime: fecha futura en ISO8601
- duration: 15-480 minutos
- subject: no vacío, máximo 100 caracteres
- modality: online/in-person/hybrid
- meetingUrl: URL válida (opcional)
- notes: máximo 1000 caracteres (opcional)

#### Actualizar Sesión:
```javascript
const { updateSessionValidation } = require('./src/middleware/validator');

router.put('/sessions/:id', updateSessionValidation, updateSession);
```

### Validaciones de Pagos

#### Crear Pago:
```javascript
const { createPaymentValidation } = require('./src/middleware/validator');

router.post('/payments', createPaymentValidation, createPayment);
```

**Valida:**
- sessionId, studentId, tutorId: UUID válidos
- amount: mayor a 0.01
- currency: USD/EUR/MXN/ARS/COP
- paymentMethod: card/bank-transfer/cash/other

#### Procesar Pago:
```javascript
const { processPaymentValidation } = require('./src/middleware/validator');

router.post('/payments/process', processPaymentValidation, processPayment);
```

#### Reembolso:
```javascript
const { refundPaymentValidation } = require('./src/middleware/validator');

router.post('/payments/:id/refund', refundPaymentValidation, refundPayment);
```

### Validaciones de Mensajes

#### Enviar Mensaje:
```javascript
const { sendMessageValidation } = require('./src/middleware/validator');

router.post('/messages', sendMessageValidation, sendMessage);
```

**Valida:**
- receiverId o sessionId (al menos uno)
- content: no vacío, máximo 5000 caracteres
- messageType: text/image/file/audio/video/system/link
- attachments: array (opcional)

### Validaciones de Asignaciones

#### Crear Asignación:
```javascript
const { createAssignmentValidation } = require('./src/middleware/validator');

router.post('/assignments', createAssignmentValidation, createAssignment);
```

**Valida:**
- tutorId, studentId: UUID válidos
- title: no vacío, máximo 200 caracteres
- description: no vacía, máximo 2000 caracteres
- dueDate: fecha futura
- priority: low/medium/high/urgent
- maxGrade: 0-100

#### Entregar Asignación:
```javascript
const { submitAssignmentValidation } = require('./src/middleware/validator');

router.post('/assignments/:id/submit', submitAssignmentValidation, submitAssignment);
```

#### Calificar Asignación:
```javascript
const { gradeAssignmentValidation } = require('./src/middleware/validator');

router.post('/assignments/:id/grade', gradeAssignmentValidation, gradeAssignment);
```

### Validaciones de Calificaciones

```javascript
const { createRatingValidation } = require('./src/middleware/validator');

router.post('/ratings', createRatingValidation, createRating);
```

**Valida:**
- tutorId, sessionId: UUID válidos
- rating: 1-5
- comment: máximo 1000 caracteres (opcional)
- communicationRating, knowledgeRating, etc: 1-5 (opcional)
- wouldRecommend: boolean

### Validaciones de Reportes

```javascript
const { createReportValidation } = require('./src/middleware/validator');

router.post('/reports', createReportValidation, createReport);
```

### Validaciones Genéricas

```javascript
const { paginationValidation, searchValidation, uuidValidation } = require('./src/middleware/validator');

// Paginación
router.get('/users', paginationValidation, getUsers);
// Valida: page ≥ 1, limit 1-100

// Búsqueda
router.get('/search', searchValidation, search);
// Valida: search 1-100 caracteres

// UUID
router.get('/users/:id', uuidValidation('id'), getUser);
```

---

## CORS

**Ubicación:** `src/middleware/cors.js`

Control de acceso cross-origin.

### Orígenes Permitidos:

```javascript
// Desarrollo y Producción
const allowedOrigins = [
  'http://localhost:3000',      // Frontend local (React/Next.js)
  'http://127.0.0.1:5500',      // Live Server
  'http://localhost:8000',      // Frontend alternativo
  'http://127.0.0.1:8000'       // Frontend alternativo
];
```

### Configuración:

```javascript
const { corsMiddleware } = require('./src/middleware/cors');
app.use(corsMiddleware);
```

**Headers permitidos:**
- Authorization
- Content-Type
- X-Requested-With
- Accept
- Origin

**Métodos permitidos:**
- GET, POST, PUT, PATCH, DELETE, OPTIONS

**Credenciales:** Permitidas

### Manejo Especial:

- **Sin origen (Postman, curl):** Permitido solo en desarrollo
- **Orígenes no listados:** Bloqueados con error 403

---

## Error Handling

**Ubicación:** `src/middleware/errorHandler.js`

Manejo centralizado de errores.

### Error Handler Global

```javascript
const { errorHandler } = require('./src/middleware/errorHandler');
app.use(errorHandler);
```

**Maneja:**
- Errores de Sequelize (base de datos)
- Errores de JWT (autenticación)
- Errores de Multer (uploads)
- Errores de Stripe (pagos)
- Errores de validación
- Errores genéricos

**Respuesta:**
```json
{
  "success": false,
  "message": "Descripción del error",
  "error": "Detalles técnicos (solo en desarrollo)"
}
```

### Not Found Handler

```javascript
const { notFoundHandler } = require('./src/middleware/errorHandler');
app.use(notFoundHandler);
```

Maneja rutas no encontradas (404).

---

## Orden de Middlewares en index.js

El orden es **crítico** para el correcto funcionamiento:

```javascript
// 1. Helmet - Headers de seguridad
app.use(helmet);

// 2. Headers personalizados
app.use(customSecurityHeaders);

// 3. CORS
app.use(corsMiddleware);
app.use(corsSecurityHeaders);

// 4. Body parser
app.use(express.json());
app.use(express.urlencoded());

// 5. Sanitización
app.use(sanitizeInput);

// 6. Compresión
app.use(compression());

// 7. Logging HTTP
app.use(morgan(...));

// 8. Rate limiting
app.use('/api/', apiLimiter);

// 9. Prevención timing attacks
app.use(preventTimingAttacks);

// 10. Rutas
app.use('/api', routes);

// 11. Not Found
app.use(notFoundHandler);

// 12. Error Handler (SIEMPRE AL FINAL)
app.use(errorHandler);
```

---

## Ejemplos de Uso Completo

### Ruta Pública:
```javascript
router.get('/tutors', optionalAuth, getTutors);
```

### Ruta Autenticada:
```javascript
router.get('/profile', authenticate, getProfile);
```

### Ruta con Rol Específico:
```javascript
router.get('/admin/users', authenticate, authorize('admin'), getUsers);
```

### Ruta con Validación:
```javascript
router.post(
  '/sessions',
  authenticate,
  authorize('student'),
  requireEmailVerified,
  createLimiter,
  createSessionValidation,
  createSession
);
```

### Ruta con Rate Limiting Específico:
```javascript
router.post(
  '/auth/login',
  authLimiter,
  loginValidation,
  login
);
```

### Ruta Completa (Todos los Middlewares):
```javascript
router.post(
  '/assignments/:id/submit',
  authenticate,              // Autenticación
  authorize('student'),      // Solo estudiantes
  requireEmailVerified,      // Email verificado
  requireOwnership('id'),    // Solo su asignación
  createLimiter,            // Rate limiting
  submitAssignmentValidation, // Validación
  submitAssignment          // Controller
);
```

---

## Testing de Middlewares

### Probar Autenticación:

```bash
# Sin token (debe fallar)
curl http://localhost:5000/api/profile

# Con token (debe funcionar)
curl http://localhost:5000/api/profile \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Probar Rate Limiting:

```bash
# Hacer 6 peticiones rápidas (la 6ta debe fallar)
for i in {1..6}; do
  curl http://localhost:5000/api/auth/login \
    -X POST \
    -H "Content-Type: application/json" \
    -d '{"email":"test@test.com","password":"wrong"}'
done
```

### Probar CORS:

```bash
# Origen permitido
curl http://localhost:5000/api/tutors \
  -H "Origin: http://localhost:3000"

# Origen no permitido (debe fallar)
curl http://localhost:5000/api/tutors \
  -H "Origin: http://malicious-site.com"
```

---

## Seguridad Adicional Recomendada

1. **Variables de Entorno:**
   - Nunca commitear `.env`
   - Usar secrets fuertes para JWT
   - Rotar secrets periódicamente

2. **HTTPS en Producción:**
   - Obligatorio para tokens JWT
   - Habilitar HSTS

3. **Monitoreo:**
   - Revisar logs de Winston regularmente
   - Alertas para intentos de login fallidos
   - Monitoreo de rate limiting

4. **Actualizaciones:**
   - Mantener dependencias actualizadas
   - Revisar CVEs de npm audit

---

**Última actualización:** 2024
**Versión:** 1.0.0
