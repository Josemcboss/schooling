# 🎓 Schooling Backend API

Backend profesional para plataforma educativa construido con Node.js, Express, PostgreSQL, Sequelize, Socket.io y Stripe.

## 📋 Características

- ✅ **Autenticación JWT** con refresh tokens y Bearer token format
- ✅ **Roles de usuario** (Student, Tutor, Admin) con autorización granular
- ✅ **Integración con Stripe** para pagos, suscripciones y reembolsos
- ✅ **Chat en tiempo real** con Socket.io, typing indicators y WebRTC
- ✅ **Validación de datos** con express-validator (30+ validaciones)
- ✅ **Logging avanzado** con Winston (file rotation) y Morgan (HTTP)
- ✅ **Rate limiting** (7 limitadores especializados)
- ✅ **Seguridad con Helmet** (12+ headers de seguridad)
- ✅ **CORS configurable** con orígenes específicos
- ✅ **Manejo profesional de errores** con logging y respuestas consistentes
- ✅ **10 Modelos Sequelize** completos con validaciones y métodos
- ✅ **Sanitización de inputs** para prevenir XSS
- ✅ **Prevención de timing attacks** en autenticación
- ✅ **Estructura modular y escalable**

## 🏗️ Arquitectura

```
backend/
├── src/
│   ├── config/           # Configuraciones (DB, Stripe, CORS, env)
│   ├── controllers/      # Lógica de negocio (auth, users, etc.)
│   ├── middleware/       # Auth, validation, security, rate limiting
│   ├── models/           # 10 modelos Sequelize con relaciones
│   ├── routes/           # Definición de rutas API
│   ├── socket/           # Socket.io para chat y notificaciones
│   └── utils/            # Logger, response handlers
├── logs/                 # Logs de Winston (auto-creado)
├── .env.example          # Template de variables de entorno
├── .gitignore            # Archivos ignorados por Git
├── .sequelizerc          # Configuración Sequelize CLI
├── index.js              # Entry point del servidor
├── package.json          # Dependencias y scripts
├── MODELS.md             # Documentación de modelos
├── MIDDLEWARE.md         # Documentación de middlewares
└── README.md             # Este archivo
```

## 🚀 Instalación

### Prerrequisitos

- **Node.js** >= 16.x ([Descargar](https://nodejs.org/))
- **PostgreSQL** >= 13.x ([Descargar](https://www.postgresql.org/download/))
- **npm** (incluido con Node.js) o **yarn**

### Pasos de Instalación

#### 1. Instalar Dependencias

```powershell
cd backend
npm install
```

Esto instalará todas las dependencias listadas en `package.json` (Express, Sequelize, Stripe, Socket.io, etc.).

#### 2. Configurar Variables de Entorno

Copiar el archivo de ejemplo y editarlo:

```powershell
Copy-Item .env.example .env
notepad .env
```

Configurar las siguientes variables (valores críticos):

```env
# Entorno
NODE_ENV=development
PORT=5000

# Base de Datos PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_NAME=schooling_db
DB_USER=postgres
DB_PASSWORD=tu_password_postgresql

# JWT (Generar con: node -e "console.log(require('crypto').randomBytes(64).toString('hex'))")
JWT_SECRET=tu_jwt_secret_super_seguro_minimo_32_caracteres
JWT_REFRESH_SECRET=otro_secret_diferente_para_refresh_tokens
JWT_EXPIRES_IN=24h
JWT_REFRESH_EXPIRES_IN=7d

# Stripe (obtener en https://dashboard.stripe.com/test/apikeys)
STRIPE_SECRET_KEY=sk_test_51xxxxxxxxxxxxxxxxxxxxxxxxxxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Logging
LOG_LEVEL=debug

# CORS (orígenes permitidos - separar con comas si hay varios)
ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:5500
```

**⚠️ IMPORTANTE:** Nunca commitear el archivo `.env` a Git. Ya está incluido en `.gitignore`.

#### 3. Crear Base de Datos PostgreSQL

Opción 1 - Desde pgAdmin:
1. Abrir pgAdmin
2. Crear nueva base de datos: "schooling_db"

Opción 2 - Desde PowerShell:

```powershell
# Conectar a PostgreSQL
psql -U postgres

# Crear base de datos
CREATE DATABASE schooling_db;

# Verificar
\l

# Salir
\q
```

Si `psql` no es reconocido, agregar PostgreSQL al PATH:
```powershell
$env:PATH += ";C:\Program Files\PostgreSQL\15\bin"
```

#### 4. Inicializar Tablas (Primera vez)

El servidor creará automáticamente las tablas al iniciar (Sequelize sync). Alternativamente, puedes usar migraciones:

```powershell
# Generar migraciones desde modelos (opcional)
npm run migrate:generate

# Ejecutar migraciones
npm run migrate

# Revertir última migración
npm run migrate:undo
```

#### 5. (Opcional) Seed de Datos de Prueba

```powershell
npm run seed
```

## 🏃‍♂️ Ejecución

### Modo Desarrollo (con nodemon - recarga automática)

```powershell
npm run dev
```

### Modo Producción

```powershell
npm start
```

El servidor estará disponible en:
- **API:** `http://localhost:5000`
- **Health Check:** `http://localhost:5000/api/health`

### Scripts Disponibles

```json
{
  "start": "node index.js",              // Producción
  "dev": "nodemon index.js",             // Desarrollo con recarga
  "migrate": "sequelize-cli db:migrate", // Ejecutar migraciones
  "migrate:undo": "sequelize-cli db:migrate:undo", // Revertir migración
  "seed": "sequelize-cli db:seed:all"    // Ejecutar seeders
}
```

## 📁 Estructura Detallada del Proyecto

```
backend/
├── src/
│   ├── config/              # ⚙️ CONFIGURACIONES
│   │   ├── database.js      # Sequelize config (dev/test/prod)
│   │   ├── stripe.js        # Helpers de Stripe
│   │   ├── cors.js          # Orígenes permitidos
│   │   └── environment.js   # Variables de entorno centralizadas
│   │
│   ├── controllers/         # 🎮 CONTROLADORES (lógica de negocio)
│   │   ├── authController.js    # Register, login, refresh token
│   │   └── userController.js    # CRUD usuarios, búsqueda, stats
│   │
│   ├── middleware/          # 🛡️ MIDDLEWARES
│   │   ├── auth.js          # JWT authentication & authorization (5 funciones)
│   │   ├── validator.js     # express-validator (30+ validaciones)
│   │   ├── security.js      # Helmet, sanitización, timing attacks
│   │   ├── rateLimiter.js   # 7 rate limiters especializados
│   │   ├── cors.js          # CORS con orígenes específicos
│   │   └── errorHandler.js  # Manejo global de errores
│   │
│   ├── models/              # 🗄️ MODELOS SEQUELIZE (10 modelos)
│   │   ├── index.js         # Loader automático con relaciones
│   │   ├── User.js          # Usuario base (auth + perfil)
│   │   ├── Student.js       # Perfil de estudiante
│   │   ├── Tutor.js         # Perfil de tutor
│   │   ├── Session.js       # Sesiones de tutoría
│   │   ├── Payment.js       # Pagos con Stripe
│   │   ├── Message.js       # Chat en tiempo real
│   │   ├── Assignment.js    # Tareas académicas
│   │   ├── Rating.js        # Calificaciones de tutores
│   │   ├── Report.js        # Reportes de progreso
│   │   └── Notification.js  # Notificaciones multi-canal
│   │
│   ├── routes/              # 🛣️ RUTAS API
│   │   ├── index.js         # Agregador de rutas
│   │   ├── authRoutes.js    # /api/auth/* (login, register, etc.)
│   │   └── userRoutes.js    # /api/users/* (CRUD, search, stats)
│   │
│   ├── socket/              # 🔌 SOCKET.IO
│   │   └── index.js         # Chat, typing indicators, WebRTC
│   │
│   └── utils/               # 🔧 UTILIDADES
│       ├── logger.js        # Winston logger (file rotation)
│       └── responseHandler.js # Respuestas estandarizadas
│
├── logs/                    # 📝 LOGS (auto-generado)
│   ├── error.log            # Solo errores
│   └── combined.log         # Todos los logs
│
├── uploads/                 # 📁 ARCHIVOS SUBIDOS (crear manualmente)
├── .env.example             # Template de variables de entorno
├── .env                     # Variables de entorno (NO COMMITEAR)
├── index.js              # Entry point
├── package.json
└── README.md
```

## 🔌 API Endpoints

### Autenticación

| Método | Endpoint | Descripción | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Registrar usuario | No |
| POST | `/api/auth/login` | Iniciar sesión | No |
| GET | `/api/auth/profile` | Obtener perfil | Sí |
| PUT | `/api/auth/profile` | Actualizar perfil | Sí |
| POST | `/api/auth/change-password` | Cambiar contraseña | Sí |
| POST | `/api/auth/refresh-token` | Renovar token | No |

### Usuarios

| Método | Endpoint | Descripción | Auth | Rol |
|--------|----------|-------------|------|-----|
| GET | `/api/users` | Listar usuarios | Sí | Admin |
| GET | `/api/users/:id` | Obtener usuario | Sí | Cualquiera |
| GET | `/api/users/tutors` | Listar tutores | No | - |
| PUT | `/api/users/:id` | Actualizar usuario | Sí | Admin |
| DELETE | `/api/users/:id` | Eliminar usuario | Sí | Admin |
| GET | `/api/users/stats` | Estadísticas | Sí | Admin |

### Health Check

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/` | Info del servidor |
| GET | `/api` | Info de la API |
| GET | `/api/health` | Health check |

## 🔐 Autenticación

La API usa JWT (JSON Web Tokens) para autenticación.

### Registro

```bash
POST /api/auth/register
Content-Type: application/json

{
  "email": "usuario@ejemplo.com",
  "password": "Password123",
  "firstName": "Juan",
  "lastName": "Pérez",
  "role": "student"
}
```

### Login

```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "usuario@ejemplo.com",
  "password": "Password123"
}
```

Respuesta:
```json
{
  "success": true,
  "message": "Login exitoso",
  "data": {
    "user": { ... },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### Usar el token

Incluir en el header de las peticiones:

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## 💬 Socket.io (Chat en tiempo real)

### Conectar

```javascript
const socket = io('http://localhost:5000', {
  auth: {
    token: 'tu_jwt_token'
  }
});

socket.on('connected', (data) => {
  console.log('Conectado:', data);
});
```

### Eventos disponibles

- `join:room` - Unirse a una sala
- `leave:room` - Salir de una sala
- `message:send` - Enviar mensaje
- `message:received` - Recibir mensaje
- `typing:start` - Usuario escribiendo
- `typing:stop` - Usuario dejó de escribir
- `call:offer` - Iniciar videollamada
- `call:answer` - Responder videollamada
- `call:ice-candidate` - Candidato ICE WebRTC
- `call:end` - Finalizar llamada

## 💳 Integración con Stripe

El backend incluye helpers para Stripe en `src/config/stripe.js`:

- `createCustomer` - Crear cliente
- `createPaymentIntent` - Intención de pago
- `createCheckoutSession` - Sesión de checkout
- `createSubscription` - Crear suscripción
- `verifyWebhookSignature` - Verificar webhooks

## 🧪 Testing

```powershell
npm test
```

## 📝 Scripts disponibles

```powershell
npm start          # Iniciar en producción
npm run dev        # Iniciar en desarrollo con nodemon
npm test           # Ejecutar tests
npm run migrate    # Ejecutar migraciones
npm run migrate:undo # Revertir última migración
npm run seed       # Ejecutar seeds
```

## 🔧 Configuración adicional

### Crear carpeta de uploads

```powershell
New-Item -ItemType Directory -Path uploads
```

### Crear carpeta de logs (se crea automáticamente)

```powershell
New-Item -ItemType Directory -Path logs
```

## 🛡️ Seguridad

- Helmet para headers HTTP seguros
- Rate limiting para prevenir ataques
- CORS configurado
- Validación de entrada con express-validator
- Passwords hasheados con bcryptjs
- JWT con expiración
- SQL injection protegido por Sequelize

## 📊 Logging

Los logs se guardan en:
- `logs/error.log` - Solo errores
- `logs/combined.log` - Todos los logs

En desarrollo, también se muestran en consola con colores.

## 🚀 Despliegue

### Variables de entorno en producción

Asegúrate de configurar:
- `NODE_ENV=production`
- Credenciales de base de datos
- Secretos JWT seguros
- Claves de Stripe en modo producción
- CORS_ORIGIN con tu dominio

### Recomendaciones

- Usar PM2 para gestión de procesos
- Configurar SSL/TLS
- Usar variables de entorno del host
- Configurar backups de la base de datos
- Monitoreo con herramientas como Sentry

## 📄 Licencia

ISC

## 👨‍💻 Autor

Schooling Team

---

¿Preguntas? Abre un issue o contacta al equipo de desarrollo.
