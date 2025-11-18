# 🔧 FIX: Error 404 en /api/sessions/tutor

## Problema Identificado ⚠️

El usuario Arturo Toribio (tutor) recibía el error:
```
GET http://localhost:5000/api/sessions/tutor 404 (Not Found)
Error: Perfil de tutor no encontrado
```

**Causa Root**: El usuario tenía `role: 'tutor'` en la tabla `users`, pero **NO** tenía un registro correspondiente en la tabla `tutors`.

---

## Solución Implementada ✅

Se han agregado **3 niveles de protección** para resolver este problema:

### 1️⃣ Auto-Creación en GET /api/sessions/tutor

**Archivo**: `backend/src/controllers/sessionController.js`

Ahora cuando se solicitan las sesiones, el sistema:
- Verifica si existe el perfil de tutor
- **Si NO existe**, lo crea automáticamente
- Retorna las sesiones (vacías inicialmente)

```javascript
// Código en getTutorSessions()
if (!tutor) {
  tutor = await Tutor.create({
    userId,
    bio: null,
    specialties: [],
    hourlyRate: 0,
    isActive: true
  });
  logger.info(`Tutor profile auto-created`);
}
```

**Resultado**: El usuario ya NO recibe 404, el perfil se crea on-demand.

---

### 2️⃣ Endpoint Dedicado para Inicializar

**Nueva ruta**: `POST /api/tutors/init-profile`

Permite crear explícitamente el perfil si no existe.

```bash
# Uso
curl -X POST http://localhost:5000/api/tutors/init-profile \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json"
```

**Respuesta**:
```json
{
  "success": true,
  "message": "Perfil de tutor creado exitosamente",
  "data": {
    "id": "uuid-tutor-id",
    "userId": "uuid-user-id",
    "hourlyRate": 0,
    "isActive": true
  }
}
```

---

### 3️⃣ Script para Bulk Operations

**Script**: `backend/src/scripts/init-tutor-profiles.js`

Inicializa todos los perfiles faltantes de una vez.

```bash
cd backend
node src/scripts/init-tutor-profiles.js
```

**Output**:
```
🔍 Buscando usuarios con role tutor que no tienen perfil...
✅ Encontrados 5 usuarios con role tutor
⚠️  Usuario arturotoribio@test.com no tiene perfil
✅ Perfil de tutor creado
✓ Otros usuarios ya tienen perfil
✨ Proceso completado: 1 perfiles creados
```

---

## ✨ Cómo Usarlo Ahora

### Opción A: Automático (Recomendado) ⭐
Simplemente recarga la página. El sistema creará el perfil automáticamente.

```javascript
// En el frontend (ya funciona sin cambios)
const sessions = await sessionService.getTutorSessions();
// El backend crea el perfil si es necesario
```

### Opción B: Endpoint Dedicado
```bash
# Si prefieres crear explícitamente
POST http://localhost:5000/api/tutors/init-profile
Authorization: Bearer [token_del_usuario]
```

### Opción C: Script Administrativo
```bash
# Para administradores que quieren inicializar todos
node backend/src/scripts/init-tutor-profiles.js
```

---

## 🔍 Verificación del Fix

### Paso 1: Ver si el problema está resuelto
```bash
# Frontend: abre la página de sesiones del tutor
# Debería cargar sin error 404
```

### Paso 2: Verificar en base de datos
```sql
-- Antes del fix:
SELECT * FROM tutors WHERE user_id = 'f39e0c48-...';
-- Resultado: (vacío)

-- Después del fix:
SELECT * FROM tutors WHERE user_id = 'f39e0c48-...';
-- Resultado: (1 registro creado)
```

### Paso 3: Confirmar en logs
```bash
tail -f backend/logs/app.log
# Buscar: "Tutor profile auto-created for userId"
```

---

## 📊 Qué Cambió

| Componente | Antes | Después |
|-----------|-------|---------|
| GET /api/sessions/tutor | ❌ 404 Error | ✅ 200 OK |
| Perfil de tutor | ❌ No existe | ✅ Auto-creado |
| Código de error | ❌ "Perfil no encontrado" | ✅ Sesiones (vacías) |
| Experiencia usuario | ❌ Error visible | ✅ Transparente |

---

## 🛠️ Archivos Modificados

```diff
backend/src/controllers/sessionController.js
  - getTutorSessions(): Agregar auto-creación de perfil

backend/src/controllers/tutorController.js
  + initProfile(): Nuevo método para crear perfil

backend/src/routes/tutorRoutes.js
  + POST /tutors/init-profile: Nueva ruta

backend/src/scripts/init-tutor-profiles.js
  + Script nuevo para bulk initialization
```

---

## 🎯 Por Qué Funciona

### El Problema Original
Cuando se cambió el rol del usuario a `'tutor'` en la BD, no se creó el registro en la tabla `tutors`. El backend requería este registro.

### La Solución
En lugar de rechazar (404), ahora el backend:
1. Detecta que falta el perfil
2. Lo crea automáticamente con valores por defecto
3. Continúa normalmente

**Resultado**: Sin cambios en el frontend, todo funciona.

---

## 🚀 Beneficios

✅ **Transparente**: El usuario no ve errores
✅ **Automático**: No requiere acción manual
✅ **Robusto**: 3 niveles de protección
✅ **Flexible**: Diferentes formas de usar
✅ **Logged**: Todo se registra para debugging

---

## 📝 Próximas Veces

Ahora que el sistema maneja esto automáticamente:
- Si un nuevo usuario se registra como tutor, se crea el perfil en registro
- Si se cambia un rol en BD, el sistema lo maneja al primer acceso
- Si se necesita reinicializar, hay opciones disponibles

---

## 🔗 Referencias

```
Documentación completa: backend/FIX_TUTOR_PROFILE_404.md
Testing:               backend/TESTING_AND_DOCUMENTATION_GUIDE.md
Resumen general:       FINAL_SUMMARY.md
Quick start:           QUICK_START.md
```

---

**Estado**: ✅ RESUELTO

**Fecha**: 29 de Octubre, 2025

**Verificación**: Prueba haciendo click en "Mis Sesiones" como tutor ✓
