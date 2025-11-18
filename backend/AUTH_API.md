# 🔐 AUTH API DOCUMENTATION

API completa de autenticación y gestión de cuentas para Schooling Platform.

## Base URL
```
http://localhost:5000/api/auth
```

---

## 📋 Tabla de Contenidos

1. [Registro](#1-registro)
2. [Login](#2-login)
3. [Refresh Token](#3-refresh-token)
4. [Forgot Password](#4-forgot-password)
5. [Reset Password](#5-reset-password)
6. [Verify Email](#6-verify-email)
7. [Logout](#7-logout)
8. [Resend Verification](#8-resend-verification)
9. [Códigos de Error](#códigos-de-error)
10. [Rate Limits](#rate-limits)

---

## 1. Registro

Registra un nuevo usuario en la plataforma.

### Endpoint
```http
POST /api/auth/register
```

### Headers
```
Content-Type: application/json
```

### Request Body
```json
{
  "email": "juan@example.com",
  "password": "Password123",
  "firstName": "Juan",
  "lastName": "Pérez",
  "role": "student",
  "phoneNumber": "+52 55 1234 5678"
}
```

### Campos

| Campo | Tipo | Requerido | Descripción |
|-------|------|-----------|-------------|
| `email` | string | ✅ | Email único del usuario (formato válido) |
| `password` | string | ✅ | Contraseña (min 6 chars, mayúscula, minúscula, número) |
| `firstName` | string | ✅ | Nombre (2-50 caracteres) |
| `lastName` | string | ✅ | Apellido (2-50 caracteres) |
| `role` | string | ❌ | Rol del usuario: `student` o `tutor` (default: `student`) |
| `phoneNumber` | string | ❌ | Teléfono de contacto |

### Response 201 - Success
```json
{
  "success": true,
  "message": "Usuario registrado exitosamente. Por favor verifica tu email.",
  "data": {
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "email": "juan@example.com",
      "firstName": "Juan",
      "lastName": "Pérez",
      "role": "student",
      "phoneNumber": "+52 55 1234 5678",
      "isActive": true,
      "isEmailVerified": false,
      "stripeCustomerId": "cus_xxxxxxxxxxxxx",
      "createdAt": "2024-10-27T10:30:00.000Z",
      "updatedAt": "2024-10-27T10:30:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "message": "Te hemos enviado un email de verificación. Por favor revisa tu bandeja de entrada."
  }
}
```

### Response 400 - Email ya registrado
```json
{
  "success": false,
  "message": "El email ya está registrado"
}
```

### Response 400 - Validación fallida
```json
{
  "success": false,
  "message": "Error de validación",
  "errors": [
    {
      "field": "password",
      "message": "La contraseña debe contener al menos una mayúscula, una minúscula y un número",
      "value": "password"
    }
  ]
}
```

### Proceso Post-Registro
1. Usuario creado en base de datos
2. Password hasheado con bcrypt (12 rounds)
3. Cliente Stripe creado automáticamente
4. Perfil extendido creado (Student o Tutor)
5. Token de verificación generado
6. **Email de verificación enviado** con link único
7. JWT temporal devuelto (válido 24h)

### Email Enviado
```
Asunto: ✅ Verifica tu cuenta de Schooling

Hola Juan,

¡Bienvenido a Schooling! 🎓

Para completar tu registro, verifica tu email:
https://schooling.com/verify-email/abc123...

Este enlace expira en 24 horas.
```

### Rate Limit
- **5 registros por 15 minutos** por IP

---

## 2. Login

Inicia sesión con credenciales.

### Endpoint
```http
POST /api/auth/login
```

### Request Body
```json
{
  "email": "juan@example.com",
  "password": "Password123"
}
```

### Response 200 - Success
```json
{
  "success": true,
  "message": "Login exitoso",
  "data": {
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "email": "juan@example.com",
      "firstName": "Juan",
      "lastName": "Pérez",
      "role": "student",
      "isActive": true,
      "isEmailVerified": true,
      "lastLoginAt": "2024-10-27T11:00:00.000Z",
      "studentProfile": {
        "id": "...",
        "institution": "UNAM",
        "grade": "Licenciatura"
      }
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": "24h"
  }
}
```

### Response 200 - Login con advertencia (email no verificado)
```json
{
  "success": true,
  "message": "Login exitoso",
  "data": {
    "user": { ... },
    "accessToken": "...",
    "refreshToken": "...",
    "expiresIn": "24h",
    "warning": "Tu email aún no ha sido verificado. Algunas funciones pueden estar limitadas."
  }
}
```

### Response 401 - Credenciales inválidas
```json
{
  "success": false,
  "message": "Credenciales inválidas"
}
```

### Response 403 - Cuenta desactivada
```json
{
  "success": false,
  "message": "Cuenta desactivada. Contacta a soporte."
}
```

### Tokens Devueltos

#### Access Token (corta duración - 24h)
```javascript
// Payload del Access Token
{
  "userId": "550e8400-e29b-41d4-a716-446655440000",
  "email": "juan@example.com",
  "role": "student",
  "emailVerified": true,
  "iat": 1698408000,
  "exp": 1698494400
}
```

#### Refresh Token (larga duración - 7 días)
```javascript
// Payload del Refresh Token
{
  "userId": "550e8400-e29b-41d4-a716-446655440000",
  "type": "refresh",
  "iat": 1698408000,
  "exp": 1699012800
}
```

### Uso de Tokens

#### Guardar tokens en el cliente
```javascript
// LocalStorage (simple pero menos seguro)
localStorage.setItem('accessToken', data.accessToken);
localStorage.setItem('refreshToken', data.refreshToken);

// HttpOnly Cookie (más seguro)
// Configurar en el servidor para mayor seguridad
```

#### Hacer requests autenticados
```javascript
fetch('http://localhost:5000/api/sessions', {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${accessToken}`,
    'Content-Type': 'application/json'
  }
});
```

### Rate Limit
- **5 intentos de login por 15 minutos** por IP + email
- Solo cuenta intentos fallidos

---

## 3. Refresh Token

Renueva el access token cuando expira.

### Endpoint
```http
POST /api/auth/refresh-token
```

### Request Body
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Response 200 - Success
```json
{
  "success": true,
  "message": "Token renovado exitosamente",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": "24h"
  }
}
```

### Response 401 - Refresh token inválido
```json
{
  "success": false,
  "message": "Refresh token inválido o expirado"
}
```

### Flujo Recomendado

```javascript
// Interceptor de Axios/Fetch
async function makeAuthenticatedRequest(url, options) {
  let accessToken = localStorage.getItem('accessToken');
  
  try {
    // Intentar request con access token actual
    const response = await fetch(url, {
      ...options,
      headers: {
        ...options.headers,
        'Authorization': `Bearer ${accessToken}`
      }
    });
    
    // Si el token expiró (401)
    if (response.status === 401) {
      // Renovar token
      const refreshToken = localStorage.getItem('refreshToken');
      const refreshResponse = await fetch('/api/auth/refresh-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken })
      });
      
      if (refreshResponse.ok) {
        const { data } = await refreshResponse.json();
        localStorage.setItem('accessToken', data.accessToken);
        
        // Reintentar request original con nuevo token
        return fetch(url, {
          ...options,
          headers: {
            ...options.headers,
            'Authorization': `Bearer ${data.accessToken}`
          }
        });
      } else {
        // Refresh token también expiró - redirigir a login
        window.location.href = '/login';
      }
    }
    
    return response;
  } catch (error) {
    console.error('Request error:', error);
    throw error;
  }
}
```

---

## 4. Forgot Password

Solicita recuperación de contraseña.

### Endpoint
```http
POST /api/auth/forgot-password
```

### Request Body
```json
{
  "email": "juan@example.com"
}
```

### Response 200 - Success (siempre devuelve 200)
```json
{
  "success": true,
  "message": "Si el email existe, recibirás instrucciones para resetear tu contraseña."
}
```

**NOTA:** Por seguridad, siempre devuelve éxito incluso si el email no existe.

### Proceso
1. Buscar usuario por email
2. Generar token de reseteo aleatorio (criptográficamente seguro)
3. Hash del token guardado en DB
4. Token expira en **1 hora**
5. **Email de recuperación enviado**

### Email Enviado
```
Asunto: 🔐 Recuperación de contraseña - Schooling

Hola Juan,

Recibimos una solicitud para restablecer tu contraseña.

Haz clic aquí para crear una nueva contraseña:
https://schooling.com/reset-password/xyz789...

Este enlace expira en 1 hora.

Si no fuiste tú, ignora este email.
```

### Rate Limit
- **3 requests por hora** por IP

---

## 5. Reset Password

Restablece la contraseña con el token del email.

### Endpoint
```http
POST /api/auth/reset-password
```

### Request Body
```json
{
  "token": "abc123def456...",
  "password": "NewPassword123"
}
```

### Response 200 - Success
```json
{
  "success": true,
  "message": "Contraseña actualizada exitosamente. Ya puedes iniciar sesión."
}
```

### Response 400 - Token inválido o expirado
```json
{
  "success": false,
  "message": "Token inválido o expirado"
}
```

### Proceso Post-Reset
1. Token validado y no expirado
2. Nueva contraseña hasheada (bcrypt 12 rounds)
3. Token de reseteo eliminado de DB
4. **Email de confirmación enviado**
5. Usuario puede hacer login inmediatamente

### Email de Confirmación
```
Asunto: ✅ Tu contraseña ha sido cambiada - Schooling

Hola Juan,

Tu contraseña ha sido cambiada exitosamente.

Fecha: 27 de octubre de 2024, 11:30 AM

Si no fuiste tú, contacta a soporte inmediatamente.
```

### Rate Limit
- **3 requests por hora** por IP

---

## 6. Verify Email

Verifica el email del usuario con el token enviado por correo.

### Endpoint
```http
GET /api/auth/verify-email/:token
```

### Parámetros
- `token` (path param) - Token de verificación del email

### Ejemplo
```http
GET /api/auth/verify-email/abc123def456ghi789...
```

### Response 200 - Success
```json
{
  "success": true,
  "message": "¡Email verificado exitosamente! Ya puedes usar todas las funcionalidades.",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "emailVerified": true
  }
}
```

### Response 400 - Token inválido
```json
{
  "success": false,
  "message": "Token de verificación inválido o expirado"
}
```

### Proceso
1. Token validado (no expirado - 24 horas)
2. Usuario marcado como verificado en DB
3. Token de verificación eliminado
4. **Email de bienvenida enviado**
5. Nuevo JWT devuelto con `emailVerified: true`

### Email de Bienvenida
```
Asunto: 🎉 ¡Bienvenido a Schooling!

Hola Juan,

¡Tu cuenta ha sido verificada exitosamente! 🎓

Como estudiante, puedes:
- 🔍 Buscar tutores expertos
- 📅 Agendar sesiones
- 📚 Hacer seguimiento a tu progreso
- ⭐ Calificar tus experiencias

Comienza ahora: https://schooling.com/dashboard
```

---

## 7. Logout

Cierra la sesión del usuario.

### Endpoint
```http
POST /api/auth/logout
```

### Headers
```
Authorization: Bearer <access_token>
```

### Response 200 - Success
```json
{
  "success": true,
  "message": "Logout exitoso",
  "data": {
    "message": "Sesión cerrada correctamente. Por favor elimina el token del cliente."
  }
}
```

### Implementación en Cliente
```javascript
async function logout() {
  const accessToken = localStorage.getItem('accessToken');
  
  try {
    // Notificar al servidor (opcional)
    await fetch('/api/auth/logout', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });
  } catch (error) {
    console.error('Logout error:', error);
  } finally {
    // IMPORTANTE: Eliminar tokens del cliente
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    
    // Redirigir a login
    window.location.href = '/login';
  }
}
```

### Nota sobre Invalidación de Tokens

Esta implementación básica confía en que el cliente elimine los tokens. Para mayor seguridad en producción:

1. **Token Blacklist con Redis:**
```javascript
// Guardar refresh token en blacklist
await redisClient.sadd(`blacklist:user:${userId}`, refreshToken);
await redisClient.expire(`blacklist:user:${userId}`, 7 * 24 * 60 * 60); // 7 días
```

2. **Validar en cada request:**
```javascript
// En el middleware authenticate
const isBlacklisted = await redisClient.sismember(`blacklist:user:${userId}`, token);
if (isBlacklisted) {
  return res.status(401).json({ message: 'Token invalidado' });
}
```

---

## 8. Resend Verification

Reenvía el email de verificación.

### Endpoint
```http
POST /api/auth/resend-verification
```

### Headers
```
Authorization: Bearer <access_token>
```

### Response 200 - Success
```json
{
  "success": true,
  "message": "Email de verificación enviado. Por favor revisa tu bandeja de entrada."
}
```

### Response 400 - Email ya verificado
```json
{
  "success": false,
  "message": "Email ya está verificado"
}
```

### Rate Limit
- **5 requests por hora** por usuario

---

## Códigos de Error

### HTTP Status Codes

| Código | Descripción | Cuándo ocurre |
|--------|-------------|---------------|
| 200 | Success | Operación exitosa |
| 201 | Created | Usuario registrado |
| 400 | Bad Request | Validación fallida, datos inválidos |
| 401 | Unauthorized | Credenciales inválidas, token expirado |
| 403 | Forbidden | Cuenta desactivada, sin permisos |
| 404 | Not Found | Recurso no encontrado |
| 429 | Too Many Requests | Rate limit excedido |
| 500 | Internal Server Error | Error del servidor |

### Mensajes de Error Comunes

```json
// Email ya registrado
{
  "success": false,
  "message": "El email ya está registrado"
}

// Credenciales inválidas
{
  "success": false,
  "message": "Credenciales inválidas"
}

// Token expirado
{
  "success": false,
  "message": "Token inválido o expirado"
}

// Email no verificado (advertencia, no error)
{
  "success": true,
  "data": { ... },
  "warning": "Tu email aún no ha sido verificado. Algunas funciones pueden estar limitadas."
}

// Rate limit excedido
{
  "success": false,
  "message": "Demasiadas solicitudes. Intenta más tarde."
}
```

---

## Rate Limits

| Endpoint | Límite | Ventana | Identificador |
|----------|--------|---------|---------------|
| `/register` | 5 requests | 15 min | IP |
| `/login` | 5 intentos | 15 min | IP + email |
| `/forgot-password` | 3 requests | 1 hora | IP |
| `/reset-password` | 3 requests | 1 hora | IP |
| `/resend-verification` | 5 requests | 1 hora | User ID |

### Headers de Rate Limit (Response)

```
X-RateLimit-Limit: 5
X-RateLimit-Remaining: 3
X-RateLimit-Reset: 1698408600
Retry-After: 450
```

---

## Flujo Completo de Usuario

### 1. Registro y Verificación

```mermaid
sequenceDiagram
    participant C as Cliente
    participant A as API
    participant DB as Database
    participant E as Email Service
    
    C->>A: POST /register
    A->>DB: Crear usuario
    A->>E: Enviar email verificación
    A->>C: 201 + token temporal
    
    Note over C: Usuario recibe email
    
    C->>A: GET /verify-email/:token
    A->>DB: Marcar email verificado
    A->>E: Enviar email bienvenida
    A->>C: 200 + nuevo token
```

### 2. Login y Uso de Tokens

```mermaid
sequenceDiagram
    participant C as Cliente
    participant A as API
    
    C->>A: POST /login
    A->>C: accessToken + refreshToken
    
    Note over C: Usar accessToken en requests
    
    C->>A: GET /sessions (con accessToken)
    A->>C: 200 + datos
    
    Note over C: Access token expira
    
    C->>A: POST /refresh-token
    A->>C: nuevo accessToken
```

### 3. Recuperación de Contraseña

```mermaid
sequenceDiagram
    participant C as Cliente
    participant A as API
    participant E as Email
    
    C->>A: POST /forgot-password
    A->>E: Enviar email con token
    A->>C: 200 (siempre éxito)
    
    Note over C: Usuario recibe email
    
    C->>A: POST /reset-password
    A->>E: Enviar confirmación
    A->>C: 200 success
    
    C->>A: POST /login (nueva password)
    A->>C: tokens
```

---

## Variables de Entorno Requeridas

```bash
# JWT
JWT_SECRET=your_super_secret_jwt_key_min_32_chars
JWT_REFRESH_SECRET=your_refresh_secret_different_from_jwt
JWT_EXPIRES_IN=24h
JWT_REFRESH_EXPIRES_IN=7d

# SendGrid
SENDGRID_API_KEY=SG.xxxxxxxxxxxxxxxxxxxxxx
SENDGRID_FROM_EMAIL=noreply@schooling.com
SENDGRID_FROM_NAME=Schooling Platform

# Frontend URL (para links en emails)
FRONTEND_URL=http://localhost:3000
```

---

## Testing con cURL

### Registro
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test123456",
    "firstName": "Test",
    "lastName": "User",
    "role": "student"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test123456"
  }'
```

### Request Autenticado
```bash
curl -X GET http://localhost:5000/api/sessions \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Refresh Token
```bash
curl -X POST http://localhost:5000/api/auth/refresh-token \
  -H "Content-Type: application/json" \
  -d '{
    "refreshToken": "YOUR_REFRESH_TOKEN"
  }'
```

---

## Testing con Postman

### Collection Setup

1. **Variables de entorno:**
```json
{
  "baseUrl": "http://localhost:5000/api",
  "accessToken": "",
  "refreshToken": ""
}
```

2. **Pre-request Script (para auto-refresh):**
```javascript
// Verificar si access token está por expirar
const accessToken = pm.environment.get('accessToken');
if (accessToken) {
    const payload = JSON.parse(atob(accessToken.split('.')[1]));
    const expiresIn = payload.exp * 1000 - Date.now();
    
    // Si expira en menos de 5 minutos, renovar
    if (expiresIn < 5 * 60 * 1000) {
        pm.sendRequest({
            url: pm.environment.get('baseUrl') + '/auth/refresh-token',
            method: 'POST',
            header: 'Content-Type: application/json',
            body: {
                mode: 'raw',
                raw: JSON.stringify({
                    refreshToken: pm.environment.get('refreshToken')
                })
            }
        }, (err, res) => {
            if (!err) {
                const data = res.json().data;
                pm.environment.set('accessToken', data.accessToken);
            }
        });
    }
}
```

3. **Test Script (guardar tokens automáticamente):**
```javascript
// Después de login o register
if (pm.response.code === 200 || pm.response.code === 201) {
    const data = pm.response.json().data;
    if (data.accessToken) {
        pm.environment.set('accessToken', data.accessToken);
    }
    if (data.refreshToken) {
        pm.environment.set('refreshToken', data.refreshToken);
    }
}
```

---

**Última actualización:** Octubre 2024  
**Versión API:** 1.0.0
