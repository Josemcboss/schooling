# 🎯 TASK 5: Calificaciones y Reportes - PLAN DETALLADO

## 📋 Descripción General

Implementar un sistema completo de calificaciones y reportes para tutores y estudiantes, permitiendo retroalimentación mutua y análisis de desempeño.

---

## 🏗️ Arquitectura del Sistema

### **1. Modelos de Base de Datos**

Ya existen en el proyecto:
- **Rating**: Calificaciones entre usuarios
  - `id`, `sessionId`, `fromUserId`, `toUserId`, `score` (1-5), `comment`, `createdAt`
  - Relaciones: Session, User (reviewer), User (reviewee)

- **Report**: Reportes de sesiones/usuarios
  - `id`, `sessionId`, `userId`, `reportedUserId`, `reason`, `status` (pending, reviewed, resolved)
  - Relaciones: Session, User

### **2. Backend - Controllers**

#### **RatingController.js**
```
Métodos principales:
- createRating()        // POST /api/ratings - Crear calificación
- getRatingsByUser()    // GET /api/ratings/user/:userId - Obtener calificaciones de un usuario
- getSessionRating()    // GET /api/ratings/session/:sessionId - Calificación de una sesión
- updateRating()        // PUT /api/ratings/:ratingId - Actualizar calificación
- deleteRating()        // DELETE /api/ratings/:ratingId - Eliminar calificación
```

#### **ReportController.js**
```
Métodos principales:
- createReport()        // POST /api/reports - Crear reporte
- getReports()          // GET /api/reports - Listar reportes (admin)
- updateReportStatus()  // PUT /api/reports/:reportId - Actualizar estado
- getReportsByUser()    // GET /api/reports/user/:userId - Reportes sobre un usuario
```

### **3. Backend - Routes**

```javascript
// Rating Routes
POST   /api/ratings                    // Crear calificación
GET    /api/ratings/user/:userId       // Obtener calificaciones de usuario
GET    /api/ratings/session/:sessionId // Calificación de sesión
PUT    /api/ratings/:ratingId          // Actualizar calificación
DELETE /api/ratings/:ratingId          // Eliminar calificación

// Report Routes
POST   /api/reports                    // Crear reporte
GET    /api/reports                    // Listar reportes (admin)
PUT    /api/reports/:reportId          // Actualizar estado de reporte
GET    /api/reports/user/:userId       // Reportes sobre usuario
```

---

## 🎨 Frontend - Componentes

### **1. Página: Calificar Sesión**
- **Ruta**: `HTML/Calificar_Sesion.html`
- **Acceso**: Estudiante y Tutor (después de sesión completada)
- **Componentes**:
  - Información de la sesión (tutor/estudiante, materia, fecha)
  - Rating estrellas (1-5)
  - Textarea para comentario
  - Botón enviar
  - Validación de permisos

### **2. Página: Perfil de Tutor - Tab Calificaciones**
- **Ubicación**: `HTML/Perfil_Tuto.html`
- **Contenido**:
  - Promedio de calificaciones
  - Desglose por estrellas (gráfico)
  - Lista de comentarios recientes
  - Total de calificaciones
  - Tendencia (mejorando/decayendo)

### **3. Página: Perfil de Estudiante - Tab Calificaciones**
- **Ubicación**: `HTML/Perfil.html`
- **Contenido**:
  - Promedio de calificaciones
  - Comentarios de tutores
  - Historial de calificaciones

### **4. Página: Reportar Usuario**
- **Ruta**: `HTML/Reportar_Usuario.html`
- **Acceso**: Cualquier usuario autenticado
- **Componentes**:
  - Seleccionar usuario a reportar
  - Seleccionar razón (lista predefinida)
  - Descripción detallada
  - Evidencia (links, etc.)
  - Botón enviar

### **5. Página: Gestión de Reportes (Admin)**
- **Ruta**: `HTML/Admin_Reportes.html`
- **Acceso**: Admin only
- **Componentes**:
  - Lista de reportes pendientes
  - Filtros por estado, usuario
  - Detalles del reporte
  - Acciones (revisar, resolver, rechazar)

---

## 📱 Frontend - Services

### **RatingService.js**
```javascript
class RatingService {
  // Crear calificación
  async createRating(sessionId, toUserId, score, comment)
  
  // Obtener calificaciones de un usuario
  async getUserRatings(userId)
  
  // Obtener calificación de sesión
  async getSessionRating(sessionId)
  
  // Actualizar calificación
  async updateRating(ratingId, score, comment)
  
  // Eliminar calificación
  async deleteRating(ratingId)
  
  // Obtener promedio de usuario
  async getUserAverageRating(userId)
}
```

### **ReportService.js**
```javascript
class ReportService {
  // Crear reporte
  async createReport(reportedUserId, reason, description)
  
  // Obtener reportes (admin)
  async getReports(status = null)
  
  // Actualizar estado de reporte
  async updateReportStatus(reportId, status, adminComment)
  
  // Obtener reportes sobre un usuario
  async getUserReports(userId)
}
```

---

## 🔄 Flujos de Usuario

### **Flujo 1: Calificar después de sesión**
1. Sesión completada
2. Sistema sugiere calificar
3. Usuario abre diálogo de calificación
4. Selecciona estrellas y escribe comentario
5. Sistema valida que solo pueda calificar una vez por sesión
6. Guarda en BD
7. Actualiza promedio del tutor/estudiante

### **Flujo 2: Ver calificaciones en perfil**
1. Usuario abre perfil (propio o de otro)
2. Si es tutor, muestra tab "Calificaciones"
3. Muestra promedio, gráfico de distribución
4. Lista últimos comentarios
5. Opción para filtrar/ordenar

### **Flujo 3: Reportar usuario**
1. Usuario va a página de reporte
2. Selecciona usuario a reportar
3. Elige razón (spam, acoso, fraude, etc.)
4. Escribe descripción detallada
5. Sistema registra al reportador (anónimo o no)
6. Admin recibe notificación
7. Admin revisa y toma acción

---

## 📊 Validaciones

### **Calificaciones**
- ✅ Score entre 1-5
- ✅ Solo una calificación por sesión y usuario
- ✅ Solo después de que sesión esté completada
- ✅ Solo si fue participante de la sesión
- ✅ Comentario máximo 500 caracteres

### **Reportes**
- ✅ Usuario debe estar autenticado
- ✅ No puede reportarse a sí mismo
- ✅ Razón debe ser de lista predefinida
- ✅ Descripción mínimo 20 caracteres
- ✅ No reportes duplicados en 30 días

---

## 🛣️ Ruta de Implementación

### **Fase 1: Backend (2 horas)**
1. ✅ RatingController completo
2. ✅ ReportController completo
3. ✅ Routes (rating y report)
4. ✅ Validaciones
5. ✅ Tests unitarios

### **Fase 2: Frontend Services (1 hora)**
1. ✅ RatingService.js
2. ✅ ReportService.js
3. ✅ Integración con authService

### **Fase 3: Frontend UI (3 horas)**
1. ✅ Calificar_Sesion.html
2. ✅ Tab calificaciones en Perfil_Tuto.html
3. ✅ Tab calificaciones en Perfil.html
4. ✅ Reportar_Usuario.html
5. ✅ Admin_Reportes.html (básico)

### **Fase 4: Testing & Polish (1 hora)**
1. ✅ End-to-end testing
2. ✅ Validación de permisos
3. ✅ Manejo de errores
4. ✅ Documentación

---

## 📈 Métricas de Éxito

- ✅ Usuarios pueden calificar sesiones completadas
- ✅ Promedio de calificación se actualiza automáticamente
- ✅ Reportes se registran correctamente
- ✅ Admin puede ver y gestionar reportes
- ✅ Permisos verificados en cada acción
- ✅ UI responsivo en móvil y desktop

---

## 🚀 **¡Comenzamos!**

**Tiempo estimado**: 4-5 horas para implementación completa
**Complejidad**: Media-Alta (múltiples componentes integrados)
**Prioridad**: Alta (mejora credibilidad de plataforma)

