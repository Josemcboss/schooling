# 📊 Modelos de Base de Datos - Schooling Platform

Documentación completa de todos los modelos Sequelize con sus relaciones, validaciones y métodos.

---

## 🗂️ Índice de Modelos

1. [User](#user) - Usuario base del sistema
2. [Student](#student) - Perfil de estudiante
3. [Tutor](#tutor) - Perfil de tutor
4. [Session](#session) - Sesiones de tutoría
5. [Payment](#payment) - Pagos y transacciones
6. [Message](#message) - Sistema de mensajería
7. [Assignment](#assignment) - Tareas y asignaciones
8. [Rating](#rating) - Calificaciones y reseñas
9. [Report](#report) - Reportes académicos
10. [Notification](#notification) - Notificaciones del sistema

---

## User

**Tabla:** `users`

Usuario base del sistema. Contiene información de autenticación y perfil básico.

### Campos Principales

| Campo | Tipo | Descripción | Validaciones |
|-------|------|-------------|--------------|
| id | UUID | Identificador único | PK, auto-generado |
| email | STRING(255) | Email del usuario | Único, formato email |
| password | STRING(255) | Hash de contraseña | Mínimo 6 caracteres |
| firstName | STRING(100) | Nombre | 2-100 caracteres |
| lastName | STRING(100) | Apellido | 2-100 caracteres |
| role | ENUM | Rol del usuario | student, tutor, admin |
| avatar | STRING(500) | URL del avatar | URL válida |
| phoneNumber | STRING(20) | Teléfono | Formato internacional |
| isActive | BOOLEAN | Usuario activo | Default: true |
| isEmailVerified | BOOLEAN | Email verificado | Default: false |
| stripeCustomerId | STRING(100) | ID de Stripe | - |
| lastLoginAt | DATE | Último login | - |

### Relaciones

- **hasOne** Student (1:1)
- **hasOne** Tutor (1:1)
- **hasMany** Notifications (1:N)
- **hasMany** Messages (1:N como sender)
- **hasMany** Reports (1:N como tutor creador)

### Métodos de Instancia

```javascript
user.toJSON() // Retorna objeto sin campos sensibles
user.getFullName() // Retorna nombre completo
```

---

## Student

**Tabla:** `students`

Perfil extendido para estudiantes con información académica.

### Campos Principales

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | UUID | PK |
| userId | UUID | FK a users |
| institution | STRING(200) | Institución educativa |
| grade | STRING(50) | Grado/nivel académico |
| bio | TEXT | Biografía (max 1000) |
| interests | ARRAY(STRING) | Áreas de interés |
| learningStyle | ENUM | Estilo de aprendizaje |
| timezone | STRING(50) | Zona horaria |
| isActive | BOOLEAN | Activo |

### Relaciones

- **belongsTo** User (N:1)
- **hasMany** Sessions (1:N)
- **hasMany** Assignments (1:N)
- **hasMany** Reports (1:N)
- **hasMany** Ratings (1:N)

---

## Tutor

**Tabla:** `tutors`

Perfil extendido para tutores con experiencia, especialidades y tarifas.

### Campos Principales

| Campo | Tipo | Descripción | Default |
|-------|------|-------------|---------|
| id | UUID | PK | - |
| userId | UUID | FK a users | - |
| bio | TEXT | Biografía (max 2000) | - |
| specialties | ARRAY(STRING) | Materias especializadas | [] |
| education | JSONB | Educación [{degree, institution, year}] | [] |
| certifications | JSONB | Certificaciones | [] |
| experience | TEXT | Experiencia profesional | - |
| yearsOfExperience | INTEGER | Años de experiencia | 0-100 |
| hourlyRate | DECIMAL(10,2) | Tarifa por hora | 0.00 |
| currency | STRING(3) | Moneda | USD |
| languages | ARRAY(STRING) | Idiomas | ['Spanish'] |
| availability | JSONB | Disponibilidad semanal | {} |
| timezone | STRING(50) | Zona horaria | UTC |
| rating | DECIMAL(3,2) | Calificación promedio | 0.00-5.00 |
| totalRatings | INTEGER | Total calificaciones | 0 |
| totalSessions | INTEGER | Total sesiones | 0 |
| isVerified | BOOLEAN | Verificado | false |
| isActive | BOOLEAN | Activo | true |
| isAvailableNow | BOOLEAN | Disponible ahora | false |

### Relaciones

- **belongsTo** User (N:1)
- **hasMany** Sessions (1:N)
- **hasMany** Assignments (1:N)
- **hasMany** Ratings (1:N)

### Métodos de Instancia

```javascript
await tutor.updateRating(newRating) // Actualiza rating promedio
await tutor.incrementSessions() // Incrementa contador de sesiones
```

---

## Session

**Tabla:** `sessions`

Sesiones de tutoría programadas o completadas.

### Campos Principales

| Campo | Tipo | Descripción | Validaciones |
|-------|------|-------------|--------------|
| id | UUID | PK | - |
| studentId | UUID | FK a students | Requerido |
| tutorId | UUID | FK a tutors | Requerido |
| title | STRING(200) | Título | 3-200 caracteres |
| description | TEXT | Descripción | Max 2000 |
| subject | STRING(100) | Materia | Requerido |
| scheduledStartTime | DATE | Inicio programado | Fecha futura |
| scheduledEndTime | DATE | Fin programado | Después de inicio |
| actualStartTime | DATE | Inicio real | - |
| actualEndTime | DATE | Fin real | - |
| duration | INTEGER | Duración (minutos) | 15-480 min |
| modality | ENUM | Modalidad | online, in-person, hybrid |
| platform | STRING(50) | Plataforma online | - |
| meetingUrl | STRING(500) | URL de reunión | URL válida |
| meetingId | STRING(100) | ID de reunión | - |
| meetingPassword | STRING(100) | Contraseña | - |
| location | STRING(300) | Ubicación física | - |
| status | ENUM | Estado | ver estados abajo |
| price | DECIMAL(10,2) | Precio | >= 0 |
| currency | STRING(3) | Moneda | USD |
| isPaid | BOOLEAN | Pagado | false |
| recordingUrl | STRING(500) | URL grabación | - |
| materials | JSONB | Materiales | [] |

### Estados Posibles

- `scheduled` - Programada
- `confirmed` - Confirmada
- `in-progress` - En progreso
- `completed` - Completada
- `cancelled` - Cancelada
- `no-show` - No asistió
- `rescheduled` - Reprogramada

### Relaciones

- **belongsTo** Student (N:1)
- **belongsTo** Tutor (N:1)
- **hasOne** Payment (1:1)
- **hasMany** Messages (1:N)
- **hasMany** Assignments (1:N)
- **hasOne** Rating (1:1)
- **hasOne** Report (1:1)

### Métodos de Instancia

```javascript
session.canBeCancelled() // Verifica si puede cancelarse (24h antes)
session.getDurationInHours() // Duración en horas
session.getActualDuration() // Duración real en minutos
```

---

## Payment

**Tabla:** `payments`

Pagos y transacciones de Stripe.

### Campos Principales

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | UUID | PK |
| sessionId | UUID | FK a sessions |
| studentId | UUID | FK a students |
| tutorId | UUID | FK a tutors |
| amount | DECIMAL(10,2) | Monto total |
| currency | STRING(3) | Moneda |
| platformFee | DECIMAL(10,2) | Comisión plataforma |
| tutorEarnings | DECIMAL(10,2) | Ganancias tutor |
| status | ENUM | Estado del pago |
| paymentMethod | ENUM | Método de pago |
| stripePaymentIntentId | STRING(100) | ID Stripe |
| stripeChargeId | STRING(100) | ID Cargo Stripe |
| stripeCustomerId | STRING(100) | ID Cliente Stripe |
| paidAt | DATE | Fecha de pago |
| refundedAt | DATE | Fecha de reembolso |
| refundAmount | DECIMAL(10,2) | Monto reembolsado |
| receiptUrl | STRING(500) | URL del recibo |

### Estados de Pago

- `pending` - Pendiente
- `processing` - Procesando
- `succeeded` - Exitoso
- `failed` - Fallido
- `cancelled` - Cancelado
- `refunded` - Reembolsado
- `partially_refunded` - Parcialmente reembolsado

### Relaciones

- **belongsTo** Session (N:1)
- **belongsTo** Student (N:1)
- **belongsTo** Tutor (N:1)

### Métodos de Instancia

```javascript
payment.canBeRefunded() // Verifica si puede reembolsarse
payment.calculatePlatformFee(15) // Calcula comisión (15%)
await payment.markAsPaid() // Marca como pagado
await payment.markAsFailed(reason) // Marca como fallido
await payment.processRefund(amount, reason) // Procesa reembolso
```

---

## Message

**Tabla:** `messages`

Sistema de mensajería en tiempo real.

### Campos Principales

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | UUID | PK |
| senderId | UUID | FK a users (emisor) |
| receiverId | UUID | FK a users (receptor) |
| sessionId | UUID | FK a sessions (chat grupal) |
| content | TEXT | Contenido (1-5000) |
| messageType | ENUM | Tipo de mensaje |
| attachments | JSONB | Archivos adjuntos |
| metadata | JSONB | Metadata adicional |
| isRead | BOOLEAN | Leído |
| readAt | DATE | Fecha de lectura |
| isEdited | BOOLEAN | Editado |
| editedAt | DATE | Fecha de edición |
| isDeleted | BOOLEAN | Eliminado (soft) |

### Tipos de Mensaje

- `text` - Texto
- `image` - Imagen
- `file` - Archivo
- `video` - Video
- `audio` - Audio
- `link` - Enlace
- `system` - Sistema

### Relaciones

- **belongsTo** User (N:1 como sender)
- **belongsTo** User (N:1 como receiver)
- **belongsTo** Session (N:1)

### Métodos de Instancia

```javascript
await message.markAsRead() // Marca como leído
await message.softDelete() // Eliminación suave
await message.edit(newContent) // Edita contenido
```

---

## Assignment

**Tabla:** `assignments`

Tareas y asignaciones académicas.

### Campos Principales

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | UUID | PK |
| tutorId | UUID | FK a tutors |
| studentId | UUID | FK a students |
| sessionId | UUID | FK a sessions (opcional) |
| title | STRING(200) | Título (3-200) |
| description | TEXT | Descripción |
| subject | STRING(100) | Materia |
| instructions | TEXT | Instrucciones |
| attachments | JSONB | Archivos del tutor |
| dueDate | DATE | Fecha límite |
| status | ENUM | Estado |
| priority | ENUM | Prioridad |
| submittedAt | DATE | Fecha de entrega |
| submissionContent | TEXT | Respuesta estudiante |
| submissionAttachments | JSONB | Archivos estudiante |
| grade | DECIMAL(5,2) | Calificación (0-100) |
| maxGrade | DECIMAL(5,2) | Calificación máxima |
| feedback | TEXT | Retroalimentación |
| reviewedAt | DATE | Fecha de revisión |
| isLate | BOOLEAN | Entregado tarde |

### Estados

- `assigned` - Asignada
- `in-progress` - En progreso
- `submitted` - Entregada
- `reviewed` - Revisada
- `completed` - Completada
- `overdue` - Vencida

### Prioridades

- `low` - Baja
- `medium` - Media
- `high` - Alta
- `urgent` - Urgente

### Relaciones

- **belongsTo** Tutor (N:1)
- **belongsTo** Student (N:1)
- **belongsTo** Session (N:1)

### Métodos de Instancia

```javascript
await assignment.submit(content, attachments) // Entregar tarea
await assignment.review(grade, feedback) // Revisar tarea
await assignment.complete() // Marcar como completada
await assignment.checkOverdue() // Verificar si está vencida
assignment.getGradePercentage() // Obtener porcentaje de calificación
```

---

## Rating

**Tabla:** `ratings`

Calificaciones y reseñas de tutores.

### Campos Principales

| Campo | Tipo | Descripción | Rango |
|-------|------|-------------|-------|
| id | UUID | PK | - |
| sessionId | UUID | FK a sessions (único) | - |
| studentId | UUID | FK a students | - |
| tutorId | UUID | FK a tutors | - |
| rating | DECIMAL(3,2) | Calificación general | 0.00-5.00 |
| communicationRating | DECIMAL(3,2) | Comunicación | 0.00-5.00 |
| knowledgeRating | DECIMAL(3,2) | Conocimiento | 0.00-5.00 |
| punctualityRating | DECIMAL(3,2) | Puntualidad | 0.00-5.00 |
| clarityRating | DECIMAL(3,2) | Claridad | 0.00-5.00 |
| comment | TEXT | Comentario (max 2000) | - |
| tags | ARRAY(STRING) | Etiquetas descriptivas | - |
| isPublic | BOOLEAN | Visible públicamente | true |
| wouldRecommend | BOOLEAN | Recomendaría | - |
| tutorResponse | TEXT | Respuesta del tutor | - |
| tutorResponseAt | DATE | Fecha de respuesta | - |
| isFlagged | BOOLEAN | Marcado para revisión | false |
| isApproved | BOOLEAN | Aprobado | true |

### Relaciones

- **belongsTo** Session (N:1)
- **belongsTo** Student (N:1)
- **belongsTo** Tutor (N:1)

### Métodos de Instancia

```javascript
await rating.addTutorResponse(response) // Agregar respuesta del tutor
await rating.flag(reason) // Marcar para revisión
await rating.approve() // Aprobar calificación
rating.getAverageDetailedRating() // Promedio de calificaciones detalladas
```

---

## Report

**Tabla:** `reports`

Reportes académicos de progreso del estudiante.

### Campos Principales

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | UUID | PK |
| sessionId | UUID | FK a sessions |
| studentId | UUID | FK a students |
| tutorId | UUID | FK a users (tutor) |
| title | STRING(200) | Título |
| subject | STRING(100) | Materia |
| type | ENUM | Tipo de reporte |
| summary | TEXT | Resumen (10-5000) |
| topicsCovered | ARRAY(STRING) | Temas cubiertos |
| strengths | TEXT | Fortalezas |
| areasForImprovement | TEXT | Áreas a mejorar |
| recommendations | TEXT | Recomendaciones |
| nextSteps | TEXT | Próximos pasos |
| comprehensionLevel | ENUM | Nivel de comprensión |
| participationLevel | ENUM | Nivel de participación |
| homeworkCompletion | ENUM | Completitud de tareas |
| overallProgress | ENUM | Progreso general |
| performanceScore | DECIMAL(5,2) | Puntuación (0-100) |
| attachments | JSONB | Archivos adjuntos |
| goals | JSONB | Objetivos [{description, achieved}] |
| isSharedWithStudent | BOOLEAN | Compartido con estudiante |
| viewedByStudentAt | DATE | Fecha de visualización |

### Tipos de Reporte

- `progress` - Progreso
- `performance` - Desempeño
- `behavioral` - Comportamiento
- `attendance` - Asistencia
- `final` - Final
- `other` - Otro

### Niveles

- `excellent` - Excelente
- `good` - Bueno
- `fair/satisfactory` - Regular/Satisfactorio
- `needs-improvement` - Necesita mejora
- `poor/concerning` - Pobre/Preocupante

### Relaciones

- **belongsTo** Session (N:1)
- **belongsTo** Student (N:1)
- **belongsTo** User (N:1 tutor)

### Métodos de Instancia

```javascript
await report.shareWithStudent() // Compartir con estudiante
await report.markAsViewed() // Marcar como visto
await report.addGoal(description) // Agregar objetivo
await report.markGoalAchieved(index) // Marcar objetivo logrado
```

---

## Notification

**Tabla:** `notifications`

Sistema de notificaciones multi-canal.

### Campos Principales

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | UUID | PK |
| userId | UUID | FK a users |
| type | ENUM | Tipo de notificación |
| title | STRING(200) | Título (1-200) |
| message | TEXT | Mensaje (1-1000) |
| priority | ENUM | Prioridad |
| relatedEntityType | STRING(50) | Tipo de entidad relacionada |
| relatedEntityId | UUID | ID de entidad relacionada |
| actionUrl | STRING(500) | URL de acción |
| actionLabel | STRING(100) | Texto del botón |
| metadata | JSONB | Metadata adicional |
| isRead | BOOLEAN | Leído |
| readAt | DATE | Fecha de lectura |
| isArchived | BOOLEAN | Archivado |
| deliveryChannels | ARRAY(STRING) | Canales de entrega |
| isSent | BOOLEAN | Enviado |
| sentAt | DATE | Fecha de envío |
| scheduledFor | DATE | Programado para |
| expiresAt | DATE | Fecha de expiración |

### Tipos de Notificación

- `session` - Sesión
- `payment` - Pago
- `message` - Mensaje
- `assignment` - Asignación
- `rating` - Calificación
- `report` - Reporte
- `reminder` - Recordatorio
- `system` - Sistema
- `promotion` - Promoción
- `alert` - Alerta

### Prioridades

- `low` - Baja
- `normal` - Normal
- `high` - Alta
- `urgent` - Urgente

### Canales de Entrega

- `in-app` - En la aplicación
- `email` - Correo electrónico
- `sms` - SMS
- `push` - Notificación push

### Relaciones

- **belongsTo** User (N:1)

### Métodos de Instancia

```javascript
await notification.markAsRead() // Marcar como leído
await notification.archive() // Archivar
await notification.send() // Marcar como enviado
notification.isExpired() // Verificar si expiró
notification.shouldBeSent() // Verificar si debe enviarse
```

### Métodos Estáticos

```javascript
await Notification.createSessionNotification(userId, sessionData)
await Notification.createPaymentNotification(userId, paymentData)
await Notification.createMessageNotification(userId, messageData)
```

---

## 🔗 Diagrama de Relaciones

```
User (1:1) ← → Student
     (1:1) ← → Tutor
     (1:N) → Notifications
     (1:N) → Messages (sender)
     (1:N) → Reports (tutor creator)

Student (1:N) → Sessions
        (1:N) → Assignments
        (1:N) → Reports
        (1:N) → Ratings
        (N:1) → Payments

Tutor (1:N) → Sessions
      (1:N) → Assignments
      (1:N) → Ratings
      (N:1) → Payments

Session (1:1) → Payment
        (1:N) → Messages
        (1:N) → Assignments
        (1:1) → Rating
        (1:1) → Report
        (N:1) → Student
        (N:1) → Tutor

Assignment (N:1) → Student
           (N:1) → Tutor
           (N:1) → Session

Rating (N:1) → Session
       (N:1) → Student
       (N:1) → Tutor

Report (N:1) → Session
       (N:1) → Student
       (N:1) → User (tutor)

Message (N:1) → User (sender)
        (N:1) → User (receiver)
        (N:1) → Session

Payment (N:1) → Session
        (N:1) → Student
        (N:1) → Tutor

Notification (N:1) → User
```

---

## 🚀 Uso de los Modelos

### Importar Modelos

```javascript
// Opción 1: Importar todos
const db = require('./src/models');
const { User, Student, Tutor, Session } = db;

// Opción 2: Importar individual
const { User, Student, Session } = require('./src/models');
```

### Crear Registros

```javascript
// Crear usuario y estudiante
const user = await User.create({
  email: 'student@example.com',
  password: hashedPassword,
  firstName: 'Juan',
  lastName: 'Pérez',
  role: 'student'
});

const student = await Student.create({
  userId: user.id,
  institution: 'Universidad XYZ',
  grade: '3er Año',
  interests: ['Matemáticas', 'Física']
});
```

### Consultas con Relaciones

```javascript
// Obtener estudiante con usuario
const student = await Student.findByPk(id, {
  include: [{
    model: User,
    as: 'user',
    attributes: { exclude: ['password'] }
  }]
});

// Obtener sesiones de un estudiante con tutor
const sessions = await Session.findAll({
  where: { studentId: id },
  include: [
    {
      model: Tutor,
      as: 'tutor',
      include: [{
        model: User,
        as: 'user'
      }]
    },
    { model: Payment, as: 'payment' },
    { model: Rating, as: 'rating' }
  ]
});
```

### Transacciones

```javascript
const t = await db.sequelize.transaction();

try {
  const session = await Session.create(sessionData, { transaction: t });
  const payment = await Payment.create(paymentData, { transaction: t });
  
  await t.commit();
} catch (error) {
  await t.rollback();
  throw error;
}
```

---

## 📝 Notas Importantes

1. **UUIDs**: Todos los modelos usan UUID v4 como clave primaria
2. **Timestamps**: Todos los modelos tienen `createdAt` y `updatedAt` automáticos
3. **Soft Delete**: El modelo `Message` tiene paranoid mode activado
4. **Validaciones**: Todos los campos tienen validaciones apropiadas
5. **Índices**: Índices creados en campos frecuentemente consultados
6. **JSONB**: Se usa JSONB para datos flexibles (PostgreSQL)
7. **ENUM**: Se usan ENUMs para campos con valores predefinidos
8. **Cascada**: Configuración apropiada de `onDelete` en todas las relaciones

---

## 🔧 Inicialización

```javascript
const db = require('./src/models');

// Verificar conexión
await db.testConnection();

// Crear extensiones PostgreSQL
await db.createExtensions();

// Sincronizar modelos (desarrollo)
await db.sync({ alter: true });

// O usar inicialización completa
await db.initialize({ alter: true });
```

---

**Última actualización**: 2025-10-27
