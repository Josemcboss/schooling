# Schooling Platform - Setup & Inicio Rápido

## 🚀 Inicio Rápido (5 minutos)

### Paso 1: Instalar Dependencias

```bash
# Backend
cd backend
npm install

# Frontend (si es necesario)
cd ..
npm install
```

### Paso 2: Configurar Variables de Entorno

```bash
cd backend
cp .env.example .env

# Editar .env con valores reales:
# - DATABASE_URL (PostgreSQL o SQLite)
# - JWT_SECRET (aleatorio)
# - STRIPE_API_KEY
# - SendGrid API Key (email)
```

### Paso 3: Base de Datos

```bash
cd backend

# Crear base de datos
npm run migrate

# (Opcional) Cargar datos de ejemplo
npm run seed
```

### Paso 4: Iniciar Servidores

```bash
# Terminal 1: Backend (puerto 5000)
cd backend
npm run dev

# Terminal 2: Frontend (puerto 8000)
cd ..
npm run frontend
```

### Paso 5: Acceder a la Aplicación

```
Frontend:   http://localhost:8000
Backend:    http://localhost:5000
API Docs:   http://localhost:5000/api-docs
```

---

## 📋 Credenciales de Prueba

### Tutor de Ejemplo
```
Email:    arturotoribio@test.com
Password: (setup en base de datos)
Role:     tutor
```

### Estudiante de Ejemplo
```
Email:    student@test.com
Password: (setup en base de datos)
Role:     student
```

---

## 🧪 Ejecutar Tests

```bash
cd backend

# Todos los tests
npm test

# Solo unitarios
npm run test:unit

# Solo integración
npm run test:integration

# Modo watch (desarrollo)
npm run test:watch

# Generar reporte de cobertura
npm run test:coverage
```

---

## 📚 Documentación

### API Documentation
```
Swagger UI: http://localhost:5000/api-docs
OpenAPI Spec: http://localhost:5000/api-docs/swagger.json
```

### Guides
```
Testing:       backend/TESTING_AND_DOCUMENTATION_GUIDE.md
Tutor Fix:     backend/FIX_TUTOR_PROFILE_404.md
API Reference: docs/API_REFERENCE.md
Socket.io:     docs/SOCKET_IO_GUIDE.md
```

---

## 🐛 Solución de Problemas

### Error: "Perfil de tutor no encontrado"
```bash
# Solución automática:
curl -X GET http://localhost:5000/api/sessions/tutor \
  -H "Authorization: Bearer [token]"

# O ejecutar script:
node backend/src/scripts/init-tutor-profiles.js
```

### Error: "Cannot find module..."
```bash
# Reinstalar dependencias
cd backend
rm -rf node_modules package-lock.json
npm install
```

### Base de datos no existe
```bash
cd backend
npm run migrate
npm run seed
```

---

## 🔑 Comandos Útiles

### Desarrollo
```bash
npm run dev              # Backend con nodemon
npm run frontend         # Frontend server
npm run test:watch     # Tests en watch mode
```

### Base de Datos
```bash
npm run migrate         # Correr migrations
npm run migrate:undo    # Deshacer última migration
npm run seed            # Cargar datos de ejemplo
```

### Testing
```bash
npm test                # Full test suite
npm run test:coverage   # Coverage report
npm run test:debug      # Debug mode
```

### Documentación
```bash
npm run docs            # Generar Swagger docs
```

---

## 📁 Estructura del Proyecto

```
Schooling/
├── backend/
│   ├── src/
│   │   ├── controllers/   → Lógica de negocio
│   │   ├── routes/        → Endpoints
│   │   ├── models/        → Sequelize models
│   │   ├── socket/        → Socket.io handlers
│   │   └── config/        → Configuración
│   ├── __tests__/         → Tests
│   ├── jest.config.js     → Jest config
│   └── package.json       → Dependencies
│
├── HTML/                  → Frontend pages
├── CSS/                   → Estilos
├── JS/                    → Frontend JS
└── Imagenes/              → Assets
```

---

## 🔐 Seguridad

```
✅ JWT Authentication (24h expiration)
✅ Password Hashing (bcryptjs)
✅ CORS Protection
✅ Rate Limiting (5-15 requests/min)
✅ Input Validation
✅ Role-Based Access Control
```

---

## 💾 Respaldo de Base de Datos

### PostgreSQL
```bash
# Respaldo
pg_dump -U user schooling > backup.sql

# Restaurar
psql -U user schooling < backup.sql
```

### SQLite
```bash
# Respaldo
cp backend/schooling.db backup.db

# Restaurar
cp backup.db backend/schooling.db
```

---

## 📊 Monitoreo

### Logs del Servidor
```bash
tail -f backend/logs/app.log        # App logs
tail -f backend/logs/error.log      # Error logs
```

### Health Check
```bash
curl http://localhost:5000/api/health
```

---

## 🚀 Despliegue

### Producción
```bash
# Build
npm install --production

# Start
NODE_ENV=production npm start

# Reverse proxy (nginx)
# Ver docs/deployment-guide.md
```

---

## 📞 Soporte

### Documentación Completa
- [FINAL_SUMMARY.md](./FINAL_SUMMARY.md) - Resumen completo
- [backend/TESTING_AND_DOCUMENTATION_GUIDE.md](./backend/TESTING_AND_DOCUMENTATION_GUIDE.md) - Testing
- [backend/FIX_TUTOR_PROFILE_404.md](./backend/FIX_TUTOR_PROFILE_404.md) - Fixes

### API
```
Swagger UI: http://localhost:5000/api-docs
Base URL: http://localhost:5000/api
```

---

## ✅ Verificación de Setup

```bash
# Verificar que todo esté funcionando
✓ npm install completado
✓ .env configurado
✓ Base de datos migrada
✓ Backend corriendo en :5000
✓ Frontend corriendo en :8000
✓ Tests pasando (npm test)
✓ API Docs en /api-docs
```

---

## 🎓 Recursos

- Node.js: https://nodejs.org
- Express: https://expressjs.com
- Sequelize: https://sequelize.org
- Socket.io: https://socket.io
- Jest: https://jestjs.io
- Swagger: https://swagger.io

---

**¡Listo! Comienza a desarrollar.** 🚀

Para más información, consulta la documentación completa en `FINAL_SUMMARY.md`
