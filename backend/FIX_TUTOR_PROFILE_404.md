# Fix: Error 404 en GET /api/sessions/tutor - "Perfil de tutor no encontrado"

## 🐛 Problema Identificado

**Error**: `GET http://localhost:5000/api/sessions/tutor 404 (Not Found)`

**Mensaje**: "Perfil de tutor no encontrado"

**Causa**: Usuarios con rol `'tutor'` en la base de datos no tienen un registro correspondiente en la tabla `Tutor`. Esto ocurre cuando:
- El usuario fue creado directamente en la base de datos
- Se cambió el rol del usuario de 'student' a 'tutor' sin crear el perfil
- El proceso de registro falló parcialmente

---

## ✅ Solución Implementada

Se han realizado 3 cambios para resolver este problema:

### 1. **Auto-creación de Perfil en GET /api/sessions/tutor**

**Archivo**: `backend/src/controllers/sessionController.js`

Cuando se solicitan las sesiones de un tutor y su perfil no existe, el sistema ahora:
- Detecta que no hay registro en la tabla `Tutor`
- Crea automáticamente el perfil con valores por defecto
- Retorna las sesiones del tutor (vacías inicialmente)

```javascript
// Si no existe el perfil de tutor, intentar crear uno automáticamente
if (!tutor) {
  tutor = await Tutor.create({
    userId,
    bio: null,
    specialties: [],
    hourlyRate: 0,
    isActive: true
    // ... otros campos con valores por defecto
  });
  logger.info(`Tutor profile auto-created for userId: ${userId}`);
}
```

### 2. **Endpoint Dedicated para Inicializar Perfil**

**Archivo**: `backend/src/routes/tutorRoutes.js`

Nuevo endpoint: `POST /api/tutors/init-profile`

```bash
curl -X POST http://localhost:5000/api/tutors/init-profile \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json"
```

**Respuesta si perfil no existe (201 Created)**:
```json
{
  "success": true,
  "message": "Perfil de tutor creado exitosamente",
  "data": {
    "id": "uuid-tutor-id",
    "userId": "uuid-user-id",
    "bio": null,
    "specialties": [],
    "hourlyRate": 0,
    "isActive": true,
    "createdAt": "2025-10-29T..."
  }
}
```

**Respuesta si perfil ya existe (200 OK)**:
```json
{
  "success": true,
  "message": "Perfil de tutor ya existe",
  "data": { ... }
}
```

### 3. **Script para Inicializar Todos los Perfiles Faltantes**

**Archivo**: `backend/src/scripts/init-tutor-profiles.js`

Uso:
```bash
cd backend
node src/scripts/init-tutor-profiles.js
```

**Output**:
```
🔍 Buscando usuarios con role tutor que no tienen perfil...
✅ Encontrados 5 usuarios con role tutor
⚠️  Usuario arturotoribio@test.com (f39e0c48...) no tiene perfil de tutor
✅ Perfil de tutor creado para arturotoribio@test.com
✓ otrotutor@test.com ya tiene perfil de tutor
...
✨ Proceso completado: 1 perfiles de tutor creados
```

---

## 🔧 Cómo Resolver el Problema Inmediatamente

### Opción 1: Auto-fix (Automático)
Simplemente vuelve a hacer la solicitud:
```bash
GET http://localhost:5000/api/sessions/tutor
```

El servidor creará automáticamente el perfil faltante.

### Opción 2: Endpoint Dedicado
```bash
POST http://localhost:5000/api/tutors/init-profile
Authorization: Bearer [token_del_usuario]
```

### Opción 3: Script (Todos los tutores a la vez)
```bash
node backend/src/scripts/init-tutor-profiles.js
```

---

## 📋 Verificación del Fix

### Paso 1: Verificar que el usuario tiene rol tutor
```sql
SELECT id, email, role FROM users WHERE email = 'arturotoribio@test.com';
-- Debe retornar: role = 'tutor'
```

### Paso 2: Verificar perfil de tutor
```sql
SELECT * FROM tutors WHERE user_id = 'f39e0c48-c924-4d49-83b2-0c5d7784b1b5';
-- Si retorna vacío, es porque no existe el perfil
```

### Paso 3: Ejecutar el fix
```bash
# Opción A: Hacer la solicitud HTTP
curl -X GET http://localhost:5000/api/sessions/tutor \
  -H "Authorization: Bearer [token]"

# Opción B: Ejecutar el script
node backend/src/scripts/init-tutor-profiles.js
```

### Paso 4: Verificar nuevamente
```sql
SELECT * FROM tutors WHERE user_id = 'f39e0c48-c924-4d49-83b2-0c5d7784b1b5';
-- Ahora debe retornar el registro creado
```

---

## 🚀 Frontend: Cómo Manejar el Error

**Archivo**: `JS/sessionService.js`

```javascript
async getTutorSessions() {
  try {
    const response = await apiService.get('/api/sessions/tutor');
    return response.data;
  } catch (error) {
    if (error.status === 404 && error.data?.message?.includes('Perfil de tutor')) {
      console.log('Inicializando perfil de tutor...');
      // El servidor ahora crea el perfil automáticamente
      // Reintentar la solicitud
      return this.getTutorSessions();
    }
    throw error;
  }
}
```

---

## 📊 Archivos Modificados

| Archivo | Cambios |
|---------|---------|
| `backend/src/controllers/sessionController.js` | Agregar auto-creación de perfil en `getTutorSessions()` |
| `backend/src/controllers/tutorController.js` | Agregar método `initProfile()` |
| `backend/src/routes/tutorRoutes.js` | Agregar ruta `POST /tutors/init-profile` |
| `backend/src/scripts/init-tutor-profiles.js` | Script nuevo para bulk initialization |

---

## 🔍 Debugging

Si el problema persiste después del fix:

### 1. Verificar logs del servidor
```bash
tail -f backend/logs/app.log
# Buscar: "Tutor profile auto-created" o "getTutorSessions"
```

### 2. Verificar que el usuario está autenticado
```javascript
console.log('User:', req.user);
// Debe incluir: { userId: '...', email: '...', role: 'tutor' }
```

### 3. Verificar relación User-Tutor
```sql
SELECT u.id, u.email, u.role, t.id as tutor_id 
FROM users u 
LEFT JOIN tutors t ON u.id = t.user_id 
WHERE u.email = 'arturotoribio@test.com';
```

---

## 🎯 Casos de Uso Cubiertos

✅ **Usuario existente sin perfil**: Se crea automáticamente al solicitar sesiones

✅ **Usuario nuevo registrándose como tutor**: Se crea perfil en el registro (no afectado)

✅ **Cambio de rol en base de datos**: Se crea perfil al solicitar sesiones

✅ **Bulk initialization**: Script para inicializar todos los perfiles faltantes

---

## 📚 Referencia Rápida

```bash
# Ver si hay tutores sin perfil
sqlite3 backend/schooling.db "
  SELECT u.id, u.email FROM users u 
  WHERE u.role = 'tutor' 
  AND u.id NOT IN (SELECT user_id FROM tutors)
"

# Auto-fix todos los perfiles faltantes
node backend/src/scripts/init-tutor-profiles.js

# Verificar endpoint
curl -i -X GET http://localhost:5000/api/sessions/tutor \
  -H "Authorization: Bearer your_token"
```

---

## ✨ Beneficios del Fix

✅ **Automático**: No requiere acción manual del usuario

✅ **Robusto**: Maneja múltiples scenarios de error

✅ **Idempotente**: Se puede ejecutar múltiples veces sin problemas

✅ **Escalable**: Script para bulk operations

✅ **Logged**: Todos los eventos se registran en los logs

---

**Estado**: ✅ RESUELTO

**Fecha**: 29 de Octubre, 2025

**Versión**: 1.0.0
