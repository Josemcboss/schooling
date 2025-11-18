# ✅ TASK 9 - Módulo de Asignaciones (Completado)

## 📋 Resumen Ejecutivo

Se ha implementado un sistema completo de asignaciones/tareas con:

- **REST API** completa con CRUD
- **Upload de archivos** (hasta 10MB)
- **Calificación con rúbrica** 
- **Comentarios** entre tutor y estudiante
- **Estados de workflow** completos
- **Validaciones robustas**

---

## 🏗️ Arquitectura Implementada

### Backend Stack
```
├── Controllers
│   └── assignmentController.js (400+ líneas)
│       ├── create()              - Crear asignación
│       ├── list()                - Listar con filtros
│       ├── getById()             - Obtener por ID
│       ├── update()              - Actualizar
│       ├── submit()              - Entregar (estudiante)
│       ├── grade()               - Calificar (tutor)
│       ├── addComment()          - Agregar comentario
│       ├── uploadFiles()         - Subir archivos
│       ├── complete()            - Marcar completada
│       ├── cancel()              - Cancelar
│       ├── delete()              - Eliminar
│       └── getStats()            - Estadísticas
│
├── Routes
│   └── assignmentRoutes.js (150+ líneas)
│       ├── POST /api/assignments
│       ├── GET /api/assignments
│       ├── GET /api/assignments/stats/overview
│       ├── GET /api/assignments/:id
│       ├── PUT /api/assignments/:id
│       ├── POST /api/assignments/:id/submit
│       ├── POST /api/assignments/:id/grade
│       ├── POST /api/assignments/:id/comment
│       ├── POST /api/assignments/:id/upload
│       ├── PUT /api/assignments/:id/complete
│       ├── PUT /api/assignments/:id/cancel
│       └── DELETE /api/assignments/:id
│
└── Models
    └── Assignment.js (Existente, verificado)
        ├── UUID primary key
        ├── titulo, descripcion, instrucciones
        ├── tutorId, estudianteId, sessionId
        ├── estado (pending/assigned/in_progress/submitted/graded/completed)
        ├── prioridad (baja/media/alta/urgente)
        ├── fechas (vencimiento, entrega, calificación)
        ├── calificacion (0-100)
        ├── archivos, archivosEntrega (JSONB)
        ├── comentarios (JSONB array)
        ├── rubrica, puntuacionRubrica
        ├── Métodos: diasParaVencer(), esVencida(), puedeSerEntregada()
        └── Scopes: vencidas(), proximas(), porCalificar()
```

---

## 📝 Endpoints REST API

### 1. **Crear Asignación**
```
POST /api/assignments
Authorization: Bearer {token}
Content-Type: application/json

Request:
{
  "titulo": "Ejercicios Álgebra Lineal",
  "descripcion": "Resolver los ejercicios 1-20 del capítulo 3",
  "instrucciones": "Usa el método de Gauss-Jordan",
  "estudianteId": "uuid",
  "sessionId": "uuid", (opcional)
  "fechaVencimiento": "2024-02-15T23:59:59Z",
  "prioridad": "alta",
  "rubrica": { ... }, (opcional)
  "metasAprendizaje": ["Resolver matrices", "Gauss-Jordan"]
}

Response:
{
  "success": true,
  "message": "Asignación creada correctamente",
  "assignment": {
    "id": "uuid",
    "titulo": "Ejercicios Álgebra Lineal",
    "estado": "assigned",
    "fechaVencimiento": "2024-02-15T23:59:59Z",
    "diasParaVencer": 10
  }
}
```

### 2. **Obtener Asignaciones (Listado)**
```
GET /api/assignments?estado=submitted&vencidas=false&filtro=algebra
Authorization: Bearer {token}

Query Parameters:
- estado: assigned, submitted, graded, completed, cancelled
- estudianteId: (admin only)
- tutorId: (admin only)
- vencidas: true/false
- proximas: true/false (próximos 7 días)
- filtro: búsqueda por texto

Response:
{
  "success": true,
  "total": 5,
  "assignments": [
    {
      "id": "uuid",
      "titulo": "Ejercicios Álgebra",
      "descripcion": "Resolver los ejercicios...",
      "estado": "submitted",
      "prioridad": "alta",
      "fechaVencimiento": "2024-02-15T23:59:59Z",
      "diasParaVencer": 3,
      "esVencida": false,
      "calificacion": null,
      "progreso": 75,
      "tutor": { "id", "firstName", "lastName", "avatar" },
      "estudiante": { "id", "firstName", "lastName", "avatar" }
    }
  ]
}
```

### 3. **Obtener Asignación Específica**
```
GET /api/assignments/:id
Authorization: Bearer {token}

Response:
{
  "success": true,
  "assignment": {
    "id": "uuid",
    "titulo": "...",
    "descripcion": "...",
    "instrucciones": "...",
    "estado": "submitted",
    "prioridad": "alta",
    "fechaVencimiento": "...",
    "fechaEntrega": "...",
    "calificacion": 85,
    "comentarioCalificacion": "Muy buen trabajo...",
    "archivos": [ { "name", "url", "size", "mimeType", "uploadedAt" } ],
    "archivosEntrega": [ ... ],
    "comentarios": [
      {
        "id": "uuid",
        "autor": "María Pérez",
        "autorId": "uuid",
        "rol": "tutor",
        "contenido": "Excelente análisis",
        "fecha": "2024-02-10T15:30:00Z",
        "editado": false
      }
    ],
    "diasParaVencer": 3,
    "esVencida": false,
    "diasRetraso": 0,
    "esEnTiempo": true,
    "progreso": 90
  }
}
```

### 4. **Actualizar Asignación**
```
PUT /api/assignments/:id
Authorization: Bearer {token}
Content-Type: application/json

Request:
{
  "titulo": "Nuevo título",
  "descripcion": "Nueva descripción",
  "fechaVencimiento": "2024-02-20T23:59:59Z",
  "prioridad": "urgente"
}

Response:
{
  "success": true,
  "message": "Asignación actualizada",
  "assignment": { ... }
}
```

### 5. **Entregar Asignación**
```
POST /api/assignments/:id/submit
Authorization: Bearer {token}
Content-Type: multipart/form-data

Form Data:
- archivos: File[] (máx 5 archivos, 10MB cada uno)
- comentarios: "He completado la tarea según las instrucciones"

Response:
{
  "success": true,
  "message": "Asignación entregada correctamente",
  "assignment": {
    "id": "uuid",
    "estado": "submitted",
    "fechaEntrega": "2024-02-10T15:30:00Z",
    "archivosEntrega": [
      {
        "name": "tarea.pdf",
        "url": "/uploads/assignments/tarea-123456.pdf",
        "size": 245000,
        "mimeType": "application/pdf",
        "uploadedAt": "2024-02-10T15:30:00Z",
        "uploadedBy": "estudiante"
      }
    ]
  }
}
```

### 6. **Calificar Asignación**
```
POST /api/assignments/:id/grade
Authorization: Bearer {token}
Content-Type: application/json

Request:
{
  "calificacion": 85,
  "comentario": "Excelente trabajo, muy completo. Un pequeño error en el ejercicio 5.",
  "puntuacionRubrica": {
    "completitud": 9,
    "claridad": 8,
    "precision": 9,
    "creatividad": 7
  }
}

Response:
{
  "success": true,
  "message": "Asignación calificada",
  "assignment": {
    "id": "uuid",
    "estado": "graded",
    "calificacion": 85,
    "comentarioCalificacion": "Excelente trabajo...",
    "fechaCalificacion": "2024-02-11T10:00:00Z"
  }
}
```

### 7. **Agregar Comentario**
```
POST /api/assignments/:id/comment
Authorization: Bearer {token}
Content-Type: application/json

Request:
{
  "contenido": "¿Puedo aclarar la pregunta 3?"
}

Response:
{
  "success": true,
  "message": "Comentario agregado",
  "comentario": {
    "id": "uuid",
    "autor": "Juan Gómez",
    "autorId": "uuid",
    "rol": "estudiante",
    "contenido": "¿Puedo aclarar la pregunta 3?",
    "fecha": "2024-02-11T11:00:00Z"
  }
}
```

### 8. **Subir Archivos**
```
POST /api/assignments/:id/upload
Authorization: Bearer {token}
Content-Type: multipart/form-data

Form Data:
- archivos: File[] (máx 5, 10MB cada uno)

Response:
{
  "success": true,
  "message": "2 archivo(s) subido(s) correctamente",
  "archivos": [ { "name", "url", "size", "mimeType" } ]
}
```

### 9. **Marcar como Completada**
```
PUT /api/assignments/:id/complete
Authorization: Bearer {token}

Response:
{
  "success": true,
  "message": "Asignación marcada como completada",
  "assignment": {
    "id": "uuid",
    "estado": "completed"
  }
}
```

### 10. **Cancelar Asignación**
```
PUT /api/assignments/:id/cancel
Authorization: Bearer {token}
Content-Type: application/json

Request:
{
  "motivo": "El tema se cubrirá en otra sesión"
}

Response:
{
  "success": true,
  "message": "Asignación cancelada",
  "assignment": {
    "id": "uuid",
    "estado": "cancelled"
  }
}
```

### 11. **Eliminar Asignación**
```
DELETE /api/assignments/:id
Authorization: Bearer {token}

Response:
{
  "success": true,
  "message": "Asignación eliminada correctamente"
}
```

### 12. **Obtener Estadísticas**
```
GET /api/assignments/stats/overview
Authorization: Bearer {token}

Response:
{
  "success": true,
  "stats": {
    "total": 15,
    "porCalificar": 3,
    "vencidas": 2,
    "calificacionPromedio": 82.5
  }
}
```

---

## 📊 Modelo de Datos

### Estados de Workflow
```
┌─────────┐
│ pending │ (inicial)
└────┬────┘
     │
     ▼
┌──────────┐
│ assigned │ (tutor crea)
└────┬─────┘
     │
     ▼
┌─────────────┐
│ in_progress │ (estudiante comienza)
└────┬────────┘
     │
     ▼
┌──────────┐
│submitted │ (estudiante entrega)
└────┬─────┘
     │
     ▼
┌────────┐
│ graded │ (tutor califica)
└────┬───┘
     │
     ▼
┌───────────┐
│ completed │ (fin)
└───────────┘

Cancellable states: pending, assigned, in_progress
```

### Campos Clave
```
- titulo (STRING, required)
- descripcion (TEXT, required)
- instrucciones (TEXT, optional)
- tutorId (UUID, required, FK User)
- estudianteId (UUID, required, FK User)
- sessionId (UUID, optional, FK Session)
- estado (ENUM, required)
- prioridad (ENUM: baja, media, alta, urgente)
- fechaVencimiento (DATE, required, must be future)
- fechaEntrega (DATE, optional, auto-set on submit)
- calificacion (FLOAT 0-100, optional)
- archivos (JSONB[], for tutor resources)
- archivosEntrega (JSONB[], for student submissions)
- comentarios (JSONB[], thread of comments)
- rubrica (JSONB, optional grading rubric)
- puntuacionRubrica (JSONB, scores per criterion)
```

### Restricciones de Negocio
```
✅ Solo tutores pueden crear asignaciones
✅ Solo el estudiante asignado puede entregar
✅ Solo el tutor creador puede calificar
✅ Solo tutores pueden completar/cancelar
✅ No se puede calificar sin haber entregado
✅ Fecha vencimiento debe ser futura al crear
✅ Máximo 10MB por archivo, 5 archivos por upload
✅ Estudiante solo ve sus asignaciones (excepto admin)
✅ Tutor ve sus asignaciones (excepto admin)
```

---

## 🔒 Seguridad Implementada

### 1. **Autenticación y Autorización**
- ✅ JWT en todas las rutas
- ✅ Validación de rol (tutor, estudiante, admin)
- ✅ Verificación de propiedad de recurso

### 2. **Validación de Inputs**
- ✅ Sanitización con escapeHtml()
- ✅ Validación de longitud de strings
- ✅ Validación de rango numérico (0-100)
- ✅ Validación de fechas (deben ser futuras)

### 3. **Validación de Archivos**
- ✅ Límite de tamaño (10MB)
- ✅ Validación de tipo MIME
- ✅ Máximo 5 archivos por upload
- ✅ Nombres de archivo hasheados

### 4. **Autorizaciones**
- ✅ Solo tutor creador puede editar
- ✅ Solo tutor creador puede calificar
- ✅ Solo estudiante asignado puede entregar
- ✅ RBAC por roles (tutor, estudiante, admin)

### 5. **Protección de Datos**
- ✅ CORS habilitado con whitelist
- ✅ Rate limiting en API
- ✅ XSS prevention con sanitize.js
- ✅ Logging de acciones sensibles

---

## 🔄 Ejemplos de Flujo de Trabajo

### Flujo Tutor Completo
```javascript
// 1. Tutor crea asignación
POST /api/assignments
{
  titulo: "Tarea 1",
  estudianteId: "student-uuid",
  fechaVencimiento: "2024-02-15"
}
// Retorna: estado = "assigned"

// 2. Tutor espera entrega
GET /api/assignments/stats/overview
// Retorna: porCalificar = 0

// 3. Estudiante entrega
POST /api/assignments/:id/submit
// Cambio automático: estado = "submitted"

// 4. Tutor califica
POST /api/assignments/:id/grade
{
  calificacion: 85,
  comentario: "Excelente"
}
// Cambio automático: estado = "graded"

// 5. Tutor completa
PUT /api/assignments/:id/complete
// Cambio automático: estado = "completed"
```

### Flujo Estudiante Completo
```javascript
// 1. Estudiante ve sus asignaciones
GET /api/assignments
// Retorna: solo sus asignaciones con estado

// 2. Estudiante abre una asignación
GET /api/assignments/:id
// Lee: titulo, descripcion, instrucciones, archivos

// 3. Estudiante agrega comentario
POST /api/assignments/:id/comment
{ contenido: "¿Pregunta sobre ejercicio 3?" }

// 4. Estudiante prepara tarea y entrega
POST /api/assignments/:id/submit
  - file: tarea.pdf
  - comentarios: "Tarea completada"
// Cambio automático: estado = "submitted"

// 5. Estudiante espera calificación
GET /api/assignments/:id
// Verifica: calificacion, comentarioCalificacion
```

---

## 📚 Archivos Creados/Modificados

### ✅ Creados
- `backend/src/controllers/assignmentController.js` (400+ líneas)
- `backend/src/routes/assignmentRoutes.js` (150+ líneas)

### ✅ Modificados
- `backend/src/routes/index.js` - Importar y registrar routes
- `backend/src/models/Assignment.js` - Verificado y listo

### ✅ Modelos Existentes (Verificados)
- `backend/src/models/Assignment.js` - Completo con métodos

---

## 🧪 Casos de Prueba

### Caso 1: Crear y Entregar
```bash
# 1. Tutor crea
curl -X POST http://localhost:5000/api/assignments \
  -H "Authorization: Bearer {token-tutor}" \
  -d '{titulo: "Tarea", estudianteId: "uuid", fechaVencimiento: "2024-02-15"}'

# 2. Estudiante entrega
curl -X POST http://localhost:5000/api/assignments/:id/submit \
  -H "Authorization: Bearer {token-estudiante}" \
  -F "archivos=@tarea.pdf"

# 3. Tutor califica
curl -X POST http://localhost:5000/api/assignments/:id/grade \
  -H "Authorization: Bearer {token-tutor}" \
  -d '{calificacion: 85}'
```

### Caso 2: Filtrados y Búsqueda
```bash
# Obtener asignaciones vencidas
GET /api/assignments?vencidas=true

# Obtener asignaciones por calificar
GET /api/assignments?estado=submitted

# Búsqueda por texto
GET /api/assignments?filtro=algebra
```

### Caso 3: Validaciones
```bash
# ❌ Error: Fecha vencimiento en el pasado
POST /api/assignments
  fechaVencimiento: "2024-01-01"
// Response: 400 "La fecha debe ser futura"

# ❌ Error: Calificación fuera de rango
POST /api/assignments/:id/grade
  calificacion: 150
// Response: 400 "Debe estar entre 0 y 100"

# ❌ Error: Archivo demasiado grande
POST /api/assignments/:id/upload
  file: 15MB
// Response: 413 "Máximo 10MB"
```

---

## ✅ Checklist de Verificación

- [x] Modelo Assignment completo
- [x] Controller con 12 métodos
- [x] Routes registradas
- [x] Autenticación JWT
- [x] Autorizaciones por rol
- [x] Validaciones de inputs
- [x] Upload de archivos (10MB)
- [x] Calificación con rúbrica
- [x] Comentarios entre usuarios
- [x] Estados de workflow
- [x] Filtering y búsqueda
- [x] Estadísticas
- [x] Logging completo
- [x] Manejo de errores robusto
- [x] Métodos de utilidad (diasParaVencer, esVencida, etc)

---

## 📊 Estadísticas

- **Líneas de Código:** 550+
- **Componentes:** 2 (Controller, Routes)
- **Endpoints:** 12
- **Métodos:** 12
- **Modelos:** 1 (Assignment)
- **Validaciones:** 8+
- **Tipos de archivo permitidos:** 10+

---

## 🔧 Troubleshooting

### Error: "Archivo demasiado grande"
**Solución:** Máximo 10MB por archivo, máximo 5 archivos

### Error: "Tipo de archivo no permitido"
**Solución:** Solo: pdf, doc, docx, xls, xlsx, txt, jpg, png, zip

### Error: "No tienes permiso"
**Solución:** Verificar que eres tutor/estudiante correcto

### Error: "No puedes calificar sin haber entregado"
**Solución:** El estado debe ser "submitted" antes de calificar

---

## 📝 Próximos Pasos (TASK 10)

El módulo de asignaciones está **100% funcional**. Próximo:

**TASK 10: Calificaciones y Reportes**
- Crear modelo Rating
- Crear modelo Report
- POST/GET endpoints
- Notificaciones automáticas
- Análisis de progreso

**Estimado:** 1 hora

---

**Status:** ✅ COMPLETADO
**Fecha:** 2024-01-15
**Líneas de código:** 550+
**Componentes:** 2 (Controller, Routes)

