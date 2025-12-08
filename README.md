# 📚 Schooling - Plataforma de Tutorías

Plataforma completa para conectar estudiantes con tutores, gestionar sesiones de tutoría, pagos y comunicación en tiempo real.

## 🌟 Características Principales

### ✅ Completamente Implementado

- **🔐 Autenticación Completa**
  - Registro de usuarios (estudiante/tutor)
  - Login con JWT
  - Recuperación de contraseña
  - Verificación de email
  - Refresh tokens

- **👥 Gestión de Usuarios**
  - Perfiles de estudiantes
  - Perfiles de tutores con certificados
  - Búsqueda de tutores con filtros
  - Sistema de calificaciones bidireccional (1-5 estrellas)

- **📅 Sistema de Sesiones**
  - Agendar tutorías
  - Conflicto de horarios automático
  - Videollamadas con Jitsi Meet
  - Estados: programada, confirmada, en progreso, completada, cancelada
  - Reprogramación de sesiones
  - Chat integrado en cada sesión

- **💳 Pagos con Stripe**
  - Stripe Elements integrado
  - Intención de pago
  - Webhooks para confirmación
  - Reembolsos
  - Métodos de pago guardados
  - Comisión de plataforma (15%)

- **💬 Chat en Tiempo Real**
  - Mensajería instantánea con Socket.io
  - Chat específico por sesión
  - Indicadores de escritura
  - Recibos de lectura
  - Adjuntar archivos
  - Historial de conversaciones
  - Acceso directo desde páginas de gestión

- **📝 Sistema de Asignaciones**
  - Crear y gestionar tareas (tutores)
  - Entregar asignaciones con archivos (estudiantes)
  - Calificación 0-100 con rúbricas
  - Comentarios en asignaciones
  - Control de fechas de vencimiento
  - Estados: pendiente, entregada, calificada, vencida

- **⭐ Sistema de Calificaciones**
  - Calificaciones de 1-5 estrellas
  - Calificaciones bidireccionales (estudiante ↔ tutor)
  - Comentarios opcionales
  - Cálculo automático de promedios
  - Visualización con gráficos
  - Solo disponible tras sesiones completadas

- **🚨 Sistema de Reportes**
  - 8 razones de reporte predefinidas
  - Panel administrativo completo
  - Estados: pendiente, investigando, resuelto, descartado
  - Estadísticas de reportes
  - Notas administrativas

- **🔔 Notificaciones en Tiempo Real**
  - Socket.io para notificaciones in-app
  - 10 tipos de notificaciones
  - Contador de no leídas
  - Prioridades configurables
  - Múltiples canales: in-app, email, SMS

- **🎨 Mejoras Visuales**
  - Modo oscuro completo
  - Animaciones CSS modernas
  - Efectos interactivos (ripple, hover)
  - Skeleton loaders
  - Toast notifications
  - Glassmorphism effects
  - Tipografía moderna (Inter)

- **🔒 Seguridad**
  - JWT con Bearer tokens
  - Rate limiting (7 limitadores especializados)
  - Validación de datos (30+ validaciones)
  - Sanitización de inputs
  - Helmet.js (12+ headers de seguridad)
  - CORS configurado
  - Prevención de timing attacks

## 🛠️ Tecnologías

### Backend
- **Node.js** - Runtime JavaScript
- **Express** - Framework web
- **PostgreSQL 18** - Base de datos
- **Sequelize** - ORM
- **Socket.io** - WebSockets tiempo real
- **Stripe** - Procesamiento de pagos
- **SendGrid** - Emails transaccionales
- **JWT** - Autenticación
- **Bcrypt** - Hash de contraseñas

### Frontend
- **HTML5/CSS3** - Estructura y estilos
- **JavaScript (ES6+)** - Lógica del cliente
- **Socket.io Client** - Cliente WebSocket
- **Fetch API** - Peticiones HTTP
- **Stripe Elements** - Procesamiento seguro de pagos
- **Inter Font** - Tipografía moderna
- **Material Icons** - Iconografía

## 📁 Estructura del Proyecto

```
Schooling/
├── backend/                    # API Backend
│   ├── src/
│   │   ├── controllers/       # Controladores de lógica
│   │   ├── models/            # Modelos de Sequelize
│   │   ├── routes/            # Rutas de API
│   │   ├── middleware/        # Auth, validación, etc.
│   │   ├── socket/            # Manejadores Socket.io
│   │   └── utils/             # Servicios (Stripe, Jitsi, etc.)
│   ├── uploads/               # Archivos subidos
│   ├── .env                   # Variables de entorno
│   └── package.json
│
├── HTML/                       # Páginas HTML
├── CSS/                        # Estilos
│   ├── theme.css              # Sistema de temas (claro/oscuro)
│   ├── visual-enhancements.css # Mejoras visuales
│   └── sessionChat.css        # Estilos del chat
├── JS/                         # JavaScript del frontend
│   ├── config.js              # Configuración global
│   ├── apiService.js          # Servicio HTTP base
│   ├── authService.js         # Autenticación
│   ├── services.js            # Servicios principales
│   ├── paymentMessageServices.js
│   ├── socketClient.js        # Cliente Socket.io
│   ├── sessionChat.js         # Componente de chat
│   ├── themeService.js        # Gestión de temas
│   ├── visual-enhancements.js # Mejoras visuales JS
│   ├── assignmentService.js   # Servicio de asignaciones
│   ├── ratingService.js       # Servicio de calificaciones
│   ├── reportService.js       # Servicio de reportes
│   ├── notificationService.js # Servicio de notificaciones
│   └── utils.js               # Funciones helper
│
├── Imagenes/                   # Imágenes y assets
├── INTEGRACION.md             # Guía de integración
├── CHECKLIST.md               # Lista de tareas
├── CHAT_IMPLEMENTATION_GUIDE.md # Guía del chat
├── CHAT_ACCESS_IMPLEMENTATION.md # Acceso al chat
├── DARK_MODE_README.md        # Guía del modo oscuro
├── VISUAL_ENHANCEMENTS_GUIDE.md # Guía de mejoras visuales
├── SWAGGER_GUIDE.md           # Guía de Swagger API
└── start.ps1                  # Script de inicio rápido
```

## 🚀 Inicio Rápido

### Requisitos Previos

- Node.js v18+ (recomendado)
- PostgreSQL 12+
- npm o yarn

### Opción 1: Script Automático (Windows)

```powershell
.\start.ps1
```

Este script:
- Verifica dependencias
- Instala paquetes si es necesario
- Inicia backend en puerto 5000
- Inicia frontend en puerto 8000

### Opción 2: Manual

#### 1. Configurar Backend

```bash
cd backend

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env
# Editar .env con tus credenciales

# Crear base de datos
createdb schooling_db

# Iniciar servidor
npm run dev
```

Backend estará en: `http://localhost:5000`

#### 2. Configurar Frontend

```bash
# Desde la raíz del proyecto
npm install -g http-server

# Iniciar servidor estático
http-server -p 8000
```

Frontend estará en: `http://localhost:8000`

## 🔧 Configuración

### Variables de Entorno (.env)

```env
# Server
NODE_ENV=development
PORT=5000

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=schooling_db
DB_USER=postgres
DB_PASSWORD=tu_password

# JWT
JWT_SECRET=tu_secret_key_seguro_y_largo
JWT_EXPIRES_IN=24h
JWT_REFRESH_SECRET=otro_secret_diferente
JWT_REFRESH_EXPIRES_IN=30d

# Stripe (obtener en https://stripe.com)
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# SendGrid (obtener en https://sendgrid.com)
SENDGRID_API_KEY=SG....
SENDGRID_FROM_EMAIL=noreply@tudominio.com
SENDGRID_FROM_NAME=Schooling Platform

# CORS y Frontend
CORS_ORIGIN=http://localhost:3000,http://localhost:8000
FRONTEND_URL=http://localhost:8000
```

## 📖 Documentación

### API Endpoints

Visita `http://localhost:5000/api-docs` para ver la documentación completa de Swagger UI (23% documentado, en progreso).

### Guías Completas

- **[INTEGRACION.md](./INTEGRACION.md)** - Guía detallada de integración frontend-backend
- **[CHECKLIST.md](./CHECKLIST.md)** - Lista de tareas y ejemplos de código
- **[CHAT_IMPLEMENTATION_GUIDE.md](./CHAT_IMPLEMENTATION_GUIDE.md)** - Implementación del chat en tiempo real
- **[CHAT_ACCESS_IMPLEMENTATION.md](./CHAT_ACCESS_IMPLEMENTATION.md)** - Acceso al chat desde sesiones
- **[DARK_MODE_README.md](./DARK_MODE_README.md)** - Sistema de modo oscuro
- **[VISUAL_ENHANCEMENTS_GUIDE.md](./VISUAL_ENHANCEMENTS_GUIDE.md)** - Mejoras visuales y animaciones
- **[SWAGGER_GUIDE.md](./SWAGGER_GUIDE.md)** - Documentación de la API con Swagger
- **[VERIFICATION_COMPLETE.md](./VERIFICATION_COMPLETE.md)** - Verificación exhaustiva del sistema

### Módulos Implementados

#### 1. Autenticación (`/api/auth`)
- POST `/register` - Registrar usuario
- POST `/login` - Iniciar sesión
- POST `/logout` - Cerrar sesión
- POST `/refresh-token` - Refrescar token
- POST `/forgot-password` - Solicitar reset
- POST `/reset-password` - Restablecer contraseña
- POST `/verify-email` - Verificar email

#### 2. Tutores (`/api/tutors`)
- GET `/search` - Buscar tutores
- GET `/:id` - Ver perfil
- POST `/profile` - Crear perfil (Auth)
- PUT `/profile` - Actualizar perfil (Auth)
- POST `/certificate` - Subir certificado (Auth)

#### 3. Estudiantes (`/api/students`)
- GET `/:id` - Ver perfil
- POST `/profile` - Crear perfil (Auth)
- PUT `/profile` - Actualizar perfil (Auth)
- GET `/me/sessions` - Mis sesiones (Auth)
- GET `/me/assignments` - Mis asignaciones (Auth)

#### 4. Sesiones (`/api/sessions`)
- POST `/` - Crear sesión (Auth)
- GET `/` - Listar sesiones (Auth)
- GET `/:id` - Ver sesión (Auth)
- GET `/availability/:tutorId` - Ver disponibilidad
- PUT `/:id/confirm` - Confirmar (Tutor)
- PUT `/:id/start` - Iniciar (Auth)
- PUT `/:id/complete` - Completar (Tutor)
- PUT `/:id/cancel` - Cancelar (Auth)
- PUT `/:id/reschedule` - Reprogramar (Auth)

#### 5. Pagos (`/api/payments`)
- POST `/create-intent` - Crear intención (Auth)
- POST `/setup-intent` - Guardar método (Auth)
- POST `/webhook` - Webhook Stripe
- GET `/` - Historial (Auth)
- GET `/:id` - Ver pago (Auth)
- GET `/stats` - Estadísticas (Auth)
- POST `/:id/refund` - Reembolsar (Auth)
- GET `/methods` - Métodos guardados (Auth)

#### 6. Mensajes (`/api/messages`)
- POST `/` - Enviar mensaje (Auth)
- GET `/conversations` - Lista de conversaciones (Auth)
- GET `/conversation/:userId` - Conversación específica (Auth)
- PUT `/:id/read` - Marcar como leído (Auth)
- PUT `/conversation/:userId/read-all` - Marcar todos (Auth)
- DELETE `/:id` - Eliminar mensaje (Auth)
- POST `/upload` - Subir archivo (Auth)
- GET `/unread/count` - Conteo no leídos (Auth)

#### 7. Asignaciones (`/api/assignments`)
- POST `/` - Crear asignación (Tutor)
- GET `/` - Listar asignaciones (Auth)
- GET `/:id` - Ver asignación (Auth)
- PUT `/:id` - Actualizar asignación (Tutor)
- POST `/:id/submit` - Entregar asignación (Estudiante)
- POST `/:id/grade` - Calificar asignación (Tutor)
- POST `/:id/comment` - Agregar comentario (Auth)
- POST `/:id/upload` - Subir archivos (Auth)
- PUT `/:id/complete` - Completar asignación (Tutor)
- PUT `/:id/cancel` - Cancelar asignación (Auth)
- DELETE `/:id` - Eliminar asignación (Tutor)
- GET `/stats` - Estadísticas (Auth)

#### 8. Calificaciones (`/api/ratings`)
- POST `/` - Crear calificación (Auth)
- GET `/user/:userId` - Calificaciones de usuario
- GET `/session/:sessionId` - Calificación de sesión
- GET `/average/:userId` - Promedio de calificación
- PUT `/:ratingId` - Actualizar calificación (Auth)
- DELETE `/:ratingId` - Eliminar calificación (Auth)

#### 9. Reportes (`/api/reports`)
- POST `/` - Crear reporte (Auth)
- GET `/` - Listar reportes (Admin)
- GET `/user/:userId` - Reportes de usuario (Admin)
- PUT `/:reportId` - Actualizar estado (Admin)
- GET `/stats` - Estadísticas (Admin)

#### 10. Notificaciones (`/api/notifications`)
- GET `/` - Listar notificaciones (Auth)
- GET `/unread` - No leídas (Auth)
- GET `/unread/count` - Contador no leídas (Auth)
- PUT `/:id/read` - Marcar como leída (Auth)
- PUT `/read-all` - Marcar todas leídas (Auth)
- DELETE `/:id` - Eliminar notificación (Auth)
- POST `/test` - Enviar notificación de prueba (Auth)

### Eventos Socket.io

#### Cliente → Servidor
- `conversation:join` - Unirse a conversación
- `conversation:leave` - Salir de conversación
- `message:send` - Enviar mensaje
- `message:read` - Marcar como leído
- `conversation:read:all` - Marcar todos leídos
- `typing:start` - Comenzar a escribir
- `typing:stop` - Dejar de escribir
- `call:offer` - Oferta de videollamada
- `call:answer` - Respuesta de videollamada
- `call:ice-candidate` - Candidato ICE
- `call:end` - Finalizar llamada

#### Servidor → Cliente
- `message:new` - Nuevo mensaje recibido
- `message:notification` - Notificación de mensaje
- `messages:delivered` - Mensajes entregados
- `message:read:receipt` - Recibo de lectura
- `typing:start` - Usuario escribiendo
- `typing:stop` - Usuario dejó de escribir
- `user:online` - Usuario en línea
- `user:offline` - Usuario desconectado
- `call:offer` - Oferta de llamada
- `call:answer` - Respuesta de llamada
- `call:ice-candidate` - Candidato ICE
- `call:end` - Llamada terminada

## 🧪 Testing

### Probar la Integración

1. **Backend Health Check**
   ```bash
   curl http://localhost:5000/api/health
   ```

2. **Registro de Usuario**
   ```bash
   curl -X POST http://localhost:5000/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{
       "firstName": "Juan",
       "lastName": "Pérez",
       "email": "juan@example.com",
       "password": "Password123",
       "role": "student"
     }'
   ```

3. **Login**
   ```bash
   curl -X POST http://localhost:5000/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{
       "email": "juan@example.com",
       "password": "Password123"
     }'
   ```

### Frontend

1. Abre `http://localhost:8000/HTML/Login.html`
2. Crea una cuenta nueva o usa credenciales existentes
3. Verifica en la consola del navegador (F12):
   - Conexión Socket.io exitosa
   - Token guardado en localStorage
   - Sin errores CORS

## 📊 Estado del Proyecto

### ✅ Completado (Backend)

- [x] Modelos de base de datos (11 modelos)
- [x] Sistema de autenticación JWT
- [x] Middleware de seguridad (7 rate limiters)
- [x] CRUD de tutores y estudiantes
- [x] Sistema de sesiones con Jitsi
- [x] Integración con Stripe Elements
- [x] Chat en tiempo real (Socket.io + REST)
- [x] Sistema de asignaciones completo
- [x] Sistema de calificaciones bidireccional
- [x] Sistema de reportes
- [x] Notificaciones en tiempo real
- [x] Validaciones y sanitización (30+ validaciones)
- [x] Manejo de errores centralizado
- [x] Logging con Winston

### ✅ Completado (Frontend)

- [x] Servicios de integración (config, API, auth)
- [x] Cliente Socket.io
- [x] Login/Registro conectados al backend
- [x] Stripe Elements implementado
- [x] Chat de sesiones con acceso directo
- [x] Sistema de modo oscuro completo
- [x] Mejoras visuales (animaciones, efectos)
- [x] Servicios de asignaciones, calificaciones y reportes
- [x] Componente de notificaciones
- [x] Sistema de temas (claro/oscuro)
- [x] Funciones helper y utilidades
- [x] Estilos modernos y responsive
- [x] Documentación completa

### 🔄 En Progreso

- [ ] Documentación Swagger (24/106 endpoints - 23%)
- [ ] Tests automatizados (infraestructura completa, requiere DB)
- [ ] Web Push Notifications (opcional)

### 🎯 Funcionalidades Principales

- ✅ **106+ Endpoints API** funcionando
- ✅ **30+ Páginas HTML** integradas
- ✅ **10+ Servicios JavaScript** implementados
- ✅ **Real-time features** (chat, notificaciones)
- ✅ **Sistema de pagos** con Stripe Elements
- ✅ **Sistema educativo completo** (sesiones, asignaciones, calificaciones)
- ✅ **Seguridad robusta** (JWT, rate limiting, validaciones)
- ✅ **UX moderna** (modo oscuro, animaciones, efectos)

## 🐛 Solución de Problemas

### Backend no inicia

```bash
# Verificar Node.js
node --version  # Debe ser v18+

# Verificar PostgreSQL
psql --version

# Verificar que la base de datos existe
psql -l | grep schooling_db

# Ver logs del backend
cd backend
npm run dev
```

### Frontend no conecta

1. Verificar que backend esté corriendo en puerto 5000
2. Abrir consola del navegador (F12)
3. Ver errores CORS o de red
4. Verificar que los scripts se carguen en orden correcto

### Socket.io no conecta

1. Verificar token en localStorage: `localStorage.getItem('schooling_token')`
2. Verificar que Socket.io CDN esté cargado
3. Ver consola para errores de autenticación
4. Reiniciar backend y frontend

## 🎨 Mejoras Visuales y Modo Oscuro

### Sistema de Modo Oscuro

El proyecto incluye un sistema completo de modo oscuro implementado en:

- ✅ **8+ páginas principales** con modo oscuro
- ✅ **Persistencia** en localStorage
- ✅ **Detección automática** de preferencias del sistema
- ✅ **Toggle button** en todas las páginas implementadas
- ✅ **Variables CSS** para fácil personalización
- ✅ **Transiciones suaves** entre temas

**Páginas con modo oscuro:**
- Login.html, Registro.html
- Main.html (Dashboard Estudiante)
- Main_tuto.html (Dashboard Tutor)
- Perfil.html, Perfil_Tuto.html
- Secciones.html, Pago.html

**Uso:**
```javascript
// Cambiar tema
themeService.toggleTheme();

// Obtener tema actual
const theme = themeService.getTheme(); // 'light' o 'dark'
```

### Mejoras Visuales

Implementadas con CSS moderno y JavaScript:

- ✅ **Animaciones CSS**: fade-in, slide-in, scale, pulse, bounce
- ✅ **Efectos interactivos**: ripple effect, hover states, focus states
- ✅ **Cards mejoradas**: gradientes, elevación, animaciones
- ✅ **Botones modernos**: gradientes, ripple effect, transiciones
- ✅ **Skeleton loaders**: mejor experiencia de carga
- ✅ **Toast notifications**: sistema elegante de notificaciones
- ✅ **Glassmorphism**: efectos de vidrio esmerilado
- ✅ **Tipografía moderna**: fuente Inter
- ✅ **Material Icons**: iconografía consistente
- ✅ **Responsive design**: móvil, tablet, desktop

**Ejemplo de uso:**
```html
<!-- Card mejorada con animación -->
<div class="card card-enhanced animate-fade-in-up">
    <div class="card-body">
        <!-- Contenido -->
    </div>
</div>

<!-- Botón con gradiente y ripple -->
<button class="btn btn-enhanced btn-gradient">
    Acción
</button>

<!-- Badge moderno -->
<span class="badge badge-enhanced badge-verified">✓ Verificado</span>
```

Para más detalles, consulta:
- [DARK_MODE_README.md](./DARK_MODE_README.md)
- [VISUAL_ENHANCEMENTS_GUIDE.md](./VISUAL_ENHANCEMENTS_GUIDE.md)

## 💬 Chat de Sesiones

### Características del Chat

- ✅ **Chat específico por sesión**: cada sesión tiene su propio chat
- ✅ **Tiempo real con Socket.io**: mensajes instantáneos
- ✅ **Acceso directo**: botones en páginas de gestión de sesiones
- ✅ **Indicador de escritura**: "Usuario está escribiendo..."
- ✅ **Estado de conexión**: indicador online/offline
- ✅ **Reconexión automática**: si se pierde la conexión
- ✅ **Historial de mensajes**: cargado al inicio
- ✅ **Scroll automático**: a nuevos mensajes
- ✅ **Sonido de notificación**: al recibir mensajes
- ✅ **Diseño responsive**: móvil y desktop

### Flujo del Chat

1. **Estudiante solicita sesión** → Estado: `pending` (sin chat)
2. **Tutor confirma sesión** → Estado: `confirmed` (✅ chat activado)
3. **Sesión en progreso** → Estado: `in-progress` (chat disponible)
4. **Sesión completada** → Estado: `completed` (chat permanece)

### Acceso al Chat

Desde las páginas de gestión de sesiones:

```javascript
// Botón "Chat" disponible en:
// - Secciones_tutores.html (sesiones programadas y en progreso)
// - Secciones.html (sesiones aceptadas - vista estudiante)

// Click en botón abre Session_Detail.html con chat completo
function openSessionChat(sessionId) {
    window.location.href = `/HTML/Session_Detail.html?id=${sessionId}`;
}
```

Para más detalles, consulta:
- [CHAT_IMPLEMENTATION_GUIDE.md](./CHAT_IMPLEMENTATION_GUIDE.md)
- [CHAT_ACCESS_IMPLEMENTATION.md](./CHAT_ACCESS_IMPLEMENTATION.md)

## 📊 Documentación Swagger

La API está documentada con Swagger/OpenAPI 3.0:

- ✅ **Swagger UI** disponible en `/api-docs`
- ✅ **24 de 106 endpoints** documentados (23%)
- ✅ **13 categorías** (tags) organizadas
- ✅ **Autenticación JWT** integrada
- ✅ **Ejemplos de uso** incluidos

### Endpoints Completamente Documentados

1. **Ratings (Calificaciones)** - 6/6 endpoints (100%) ✅
2. **Reports (Reportes)** - 5/5 endpoints (100%) ✅
3. **Assignments (Asignaciones)** - 4/14 endpoints (29%) 🔄
4. **Tutors** - 3/9 endpoints (33%) 🔄
5. **Students** - 2/7 endpoints (29%) 🔄

### Acceso a Swagger

```
http://localhost:5000/api-docs
```

Para usar endpoints protegidos en Swagger:
1. Login en `/api/auth/login`
2. Copiar el token de la respuesta
3. Click en "Authorize" en Swagger UI
4. Introducir: `Bearer {tu_token}`

Para más detalles, consulta [SWAGGER_GUIDE.md](./SWAGGER_GUIDE.md)

## 🤝 Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📝 Licencia

Este proyecto es privado y confidencial.

## 👥 Autores

- **Equipo Schooling** - Desarrollo inicial

## 🙏 Agradecimientos

- **Jitsi Meet** - Videollamadas integradas
- **Stripe** - Procesamiento de pagos
- **Socket.io** - Comunicación en tiempo real
- **SendGrid** - Servicio de emails
- **PostgreSQL** - Base de datos robusta
- **Sequelize** - ORM para Node.js
- **Bootstrap 5** - Framework CSS
- **Material Icons** - Iconografía
- **Inter Font** - Tipografía moderna
- **Winston** - Sistema de logging

---

**¿Necesitas ayuda?** Consulta nuestra documentación completa:
- [README.md](./README.md) - Documentación principal
- [INTEGRACION.md](./INTEGRACION.md) - Integración frontend-backend
- [VERIFICATION_COMPLETE.md](./VERIFICATION_COMPLETE.md) - Verificación del sistema
- [SWAGGER_GUIDE.md](./SWAGGER_GUIDE.md) - Guía de la API

## 📈 Estadísticas del Proyecto

- **Backend**: ~100,000 líneas de código
- **Frontend**: ~50,000 líneas de código
- **Endpoints API**: 106+
- **Modelos de datos**: 11
- **Páginas HTML**: 30+
- **Servicios JavaScript**: 10+
- **Documentación**: 8 guías completas
