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
  - Sistema de calificaciones

- **📅 Sistema de Sesiones**
  - Agendar tutorías
  - Conflicto de horarios automático
  - Videollamadas con Jitsi Meet
  - Estados: programada, confirmada, en progreso, completada, cancelada
  - Reprogramación de sesiones

- **💳 Pagos con Stripe**
  - Intención de pago
  - Webhooks para confirmación
  - Reembolsos
  - Métodos de pago guardados
  - Comisión de plataforma (15%)

- **💬 Chat en Tiempo Real**
  - Mensajería instantánea con Socket.io
  - Indicadores de escritura
  - Recibos de lectura
  - Adjuntar archivos
  - Historial de conversaciones

- **🔒 Seguridad**
  - JWT con Bearer tokens
  - Rate limiting
  - Validación de datos
  - Sanitización de inputs
  - Helmet.js
  - CORS configurado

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
├── JS/                         # JavaScript del frontend
│   ├── config.js              # Configuración global
│   ├── apiService.js          # Servicio HTTP base
│   ├── authService.js         # Autenticación
│   ├── services.js            # Servicios principales
│   ├── paymentMessageServices.js
│   ├── socketClient.js        # Cliente Socket.io
│   └── utils.js               # Funciones helper
│
├── Imagenes/                   # Imágenes y assets
├── INTEGRACION.md             # Guía de integración
├── CHECKLIST.md               # Lista de tareas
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

Visita `http://localhost:5000/api` para ver la documentación completa de la API.

### Guías

- **[INTEGRACION.md](./INTEGRACION.md)** - Guía detallada de integración frontend-backend
- **[CHECKLIST.md](./CHECKLIST.md)** - Lista de tareas y ejemplos de código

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

- [x] Modelos de base de datos (10 modelos)
- [x] Sistema de autenticación JWT
- [x] Middleware de seguridad
- [x] CRUD de tutores y estudiantes
- [x] Sistema de sesiones con Jitsi
- [x] Integración con Stripe
- [x] Chat en tiempo real (Socket.io + REST)
- [x] Validaciones y sanitización
- [x] Manejo de errores centralizado
- [x] Logging con Winston

### ✅ Completado (Frontend)

- [x] Servicios de integración (config, API, auth)
- [x] Cliente Socket.io
- [x] Login/Registro conectados al backend
- [x] Funciones helper y utilidades
- [x] Estilos para mensajes y notificaciones
- [x] Documentación completa

### 🔄 Pendiente

- [ ] Actualizar páginas HTML restantes
- [ ] Implementar Stripe Elements
- [ ] Sistema de asignaciones
- [ ] Sistema de calificaciones
- [ ] Sistema de reportes
- [ ] Notificaciones push
- [ ] Tests automatizados
- [ ] Documentación Swagger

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

- Jitsi Meet por videollamadas
- Stripe por procesamiento de pagos
- Socket.io por comunicación en tiempo real
- SendGrid por emails

---

**¿Necesitas ayuda?** Lee [INTEGRACION.md](./INTEGRACION.md) para guía detallada.
