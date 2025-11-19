# 📚 Guía de Swagger Documentation

## 🚀 Cómo Acceder a la Documentación

### Paso 1: Iniciar el Backend

```bash
cd backend
npm install  # Si no lo has hecho
npm run dev
```

El servidor debe iniciar en: `http://localhost:5000`

### Paso 2: Acceder a Swagger UI

Abre tu navegador y visita:

```
http://localhost:5000/api-docs
```

Verás la interfaz interactiva de Swagger con todos los endpoints documentados.

---

## 📋 Endpoints Documentados

### ✅ Completamente Documentados (100%)

#### 1. Ratings (Calificaciones) - 6 endpoints
- `POST /api/ratings` - Crear calificación
- `GET /api/ratings/user/:userId` - Obtener calificaciones de usuario
- `GET /api/ratings/user/:userId/average` - Promedio de calificación
- `GET /api/ratings/session/:sessionId` - Calificación de sesión
- `GET /api/ratings/average/:userId` - Promedio (alias)
- `PUT /api/ratings/:ratingId` - Actualizar calificación
- `DELETE /api/ratings/:ratingId` - Eliminar calificación

#### 2. Reports (Reportes) - 5 endpoints
- `POST /api/reports` - Crear reporte
- `GET /api/reports` - Listar reportes (admin)
- `GET /api/reports/user/:userId` - Reportes de usuario
- `GET /api/reports/stats` - Estadísticas de reportes
- `PUT /api/reports/:reportId` - Actualizar estado

### 🔄 Parcialmente Documentados

#### 3. Assignments (Asignaciones) - 4/14 documentados
- `POST /api/assignments` - Crear asignación ✅
- `GET /api/assignments` - Listar asignaciones ✅
- `POST /api/assignments/:id/submit` - Entregar asignación ✅
- `POST /api/assignments/:id/grade` - Calificar asignación ✅

#### 4. Tutors (Tutores) - 3/9 documentados
- `GET /api/tutors/search` - Buscar tutores ✅
- `GET /api/tutors/:id` - Perfil de tutor ✅
- `POST /api/tutors/profile` - Crear perfil ✅
- `POST /api/tutors/certificate` - Subir certificado ✅

#### 5. Students (Estudiantes) - 2/7 documentados
- `GET /api/students/:id` - Perfil de estudiante ✅
- `GET /api/students/me/sessions` - Mis sesiones ✅
- `GET /api/students/me/assignments` - Mis asignaciones ✅

#### 6. Auth & Sessions - Parcialmente documentados
- Algunos endpoints ya tienen documentación básica

---

## 🎯 Categorías (Tags) en Swagger

La documentación está organizada en 13 categorías:

1. **Auth** - Autenticación y gestión de usuarios
2. **Users** - Gestión de usuarios
3. **Tutors** - Gestión de tutores
4. **Students** - Gestión de estudiantes
5. **Sessions** - Sesiones de tutoría
6. **Payments** - Pagos y transacciones
7. **Messages** - Mensajería
8. **Chat** - Chat en tiempo real
9. **Assignments** - Asignaciones y tareas
10. **Notifications** - Notificaciones
11. **Ratings** - Calificaciones y reseñas ✅
12. **Reports** - Reportes y denuncias ✅
13. **Admin** - Administración del sistema

---

## 🔐 Autenticación en Swagger

Muchos endpoints requieren autenticación JWT. Para probar endpoints protegidos en Swagger:

### Paso 1: Obtener un Token

Usa el endpoint de login:

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "usuario@ejemplo.com",
    "password": "tu_password"
  }'
```

Respuesta:
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {...}
}
```

### Paso 2: Autorizar en Swagger

1. En Swagger UI, haz clic en el botón **"Authorize"** (candado) en la parte superior
2. Introduce el token en el campo: `Bearer tu_token_aqui`
3. Haz clic en "Authorize"
4. Ahora puedes probar endpoints protegidos

---

## 📝 Ejemplos de Uso

### Ejemplo 1: Crear una Calificación

```bash
curl -X POST http://localhost:5000/api/ratings \
  -H "Authorization: Bearer tu_token" \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "uuid-de-sesion",
    "toUserId": "uuid-de-usuario",
    "score": 5,
    "comment": "Excelente tutor, muy paciente y explica muy bien"
  }'
```

### Ejemplo 2: Crear un Reporte

```bash
curl -X POST http://localhost:5000/api/reports \
  -H "Authorization: Bearer tu_token" \
  -H "Content-Type: application/json" \
  -d '{
    "reportedUserId": "uuid-de-usuario",
    "reason": "inappropriate_behavior",
    "description": "Descripción detallada del comportamiento inapropiado..."
  }'
```

### Ejemplo 3: Obtener Promedio de Calificaciones

```bash
curl http://localhost:5000/api/ratings/average/uuid-de-usuario
```

No requiere autenticación (público).

---

## 🧪 Probar con Swagger UI

Swagger UI permite probar los endpoints directamente desde el navegador:

1. **Expandir endpoint** - Haz clic en el método (GET, POST, etc.)
2. **Ver parámetros** - Revisa los parámetros requeridos y opcionales
3. **Try it out** - Haz clic en este botón
4. **Llenar campos** - Introduce los valores necesarios
5. **Execute** - Ejecuta la petición
6. **Ver respuesta** - Revisa el status code y la respuesta

---

## 📊 Progreso de Documentación

| Categoría | Endpoints | Documentados | Progreso |
|-----------|-----------|--------------|----------|
| Ratings | 6 | 6 | ✅ 100% |
| Reports | 5 | 5 | ✅ 100% |
| Assignments | 14 | 4 | 🔄 29% |
| Tutors | 9 | 3 | 🔄 33% |
| Students | 7 | 2 | 🔄 29% |
| Auth | 7 | 2 | 🔄 29% |
| Sessions | 9 | 2 | 🔄 22% |
| Payments | 9 | 0 | ❌ 0% |
| Messages | 9 | 0 | ❌ 0% |
| Chat | 6 | 0 | ❌ 0% |
| Notifications | 11 | 0 | ❌ 0% |
| Users | 6 | 0 | ❌ 0% |
| Admin | 8 | 0 | ❌ 0% |
| **Total** | **106** | **24** | **23%** |

---

## 🎯 Próximos Pasos

Para completar la documentación Swagger:

1. **Prioridad Alta:**
   - [ ] Documentar endpoints de Payments (Stripe)
   - [ ] Documentar endpoints de Messages
   - [ ] Documentar endpoints de Notifications

2. **Prioridad Media:**
   - [ ] Completar endpoints de Auth
   - [ ] Completar endpoints de Sessions
   - [ ] Documentar endpoints de Chat

3. **Prioridad Baja:**
   - [ ] Documentar endpoints de Users
   - [ ] Documentar endpoints de Admin
   - [ ] Completar endpoints restantes de Assignments, Tutors, Students

4. **Mejoras:**
   - [ ] Agregar ejemplos de request/response
   - [ ] Documentar códigos de error comunes
   - [ ] Agregar descripciones más detalladas
   - [ ] Incluir escenarios de uso

---

## 🔍 Verificar Documentación

### Checklist para cada Endpoint

- [ ] Tiene tag correcto
- [ ] Summary descriptivo
- [ ] Description detallada
- [ ] Parámetros documentados (path, query, body)
- [ ] Request body schema (si aplica)
- [ ] Responses documentados (200, 400, 401, 404, etc.)
- [ ] Security definido (si requiere auth)
- [ ] Tipos de datos correctos
- [ ] Validaciones mencionadas

---

## 📚 Referencias

- **OpenAPI 3.0 Spec:** https://swagger.io/specification/
- **Swagger UI:** https://swagger.io/tools/swagger-ui/
- **JSDoc to Swagger:** https://github.com/Surnet/swagger-jsdoc

---

## 🤝 Contribuir

Para agregar documentación a un endpoint:

```javascript
/**
 * @swagger
 * /api/tu-ruta/{id}:
 *   get:
 *     summary: Descripción breve
 *     description: Descripción detallada
 *     tags: [NombreTag]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Descripción del parámetro
 *     responses:
 *       200:
 *         description: Respuesta exitosa
 *       404:
 *         description: No encontrado
 */
router.get('/:id', controller.method);
```

---

**Última actualización:** 2025-11-19  
**Estado:** 24/106 endpoints documentados (23%)
