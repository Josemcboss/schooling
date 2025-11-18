# 🧪 GUÍA DE TESTING - CAMBIOS DE SEGURIDAD

## ✅ Testing de Cambios Implementados

Realiza estos tests para verificar que todo funciona correctamente.

---

## TEST 1: 🔐 JWT Secrets (Backend)

**Objetivo:** Verificar que los secrets no son débiles

### Paso 1: Verificar environment.js
```bash
cd backend
cat src/config/environment.js | grep "JWT_SECRET"
```

**Resultado esperado:**
```
DEBE TENER: crypto.randomBytes(), validateSecrets()
NO DEBE TENER: 'your_jwt_secret_key', 'your_refresh_secret'
```

### Paso 2: Verificar .env
```bash
cat .env | grep JWT
```

**Resultado esperado:**
```
❌ NO DEBE ESTAR VACIO
❌ NO DEBE TENER VALORES POR DEFECTO
✅ DEBE TENER VALORES ALEATORIOS (64 caracteres hexadecimales)
```

### Paso 3: Generar Secretos (Si no existen)

**Windows:**
```powershell
cd backend
.\generate-secrets.ps1
```

**Linux/Mac:**
```bash
cd backend
bash generate-secrets.sh
```

**Resultado esperado:**
```
🔐 Generando secretos seguros para JWT...
JWT_SECRET=a7f2b9c8d4e1f6a3b8c9d2e1f4a5b6c7d8e1f2a3b4c5d6e7f8a9b0c1d2e3f4
JWT_REFRESH_SECRET=b8g3c9d5e2f7a4b9c0d3e2f5a6b7c8d9e0f1a2b3c4d5e6f7g8a9b0c1d2e3f4
```

---

## TEST 2: 🌐 CORS Seguro (Solicitud desde origen no permitido)

**Objetivo:** Verificar que CORS rechaza orígenes no autorizados

### Paso 1: Iniciar servidor
```bash
cd backend
npm start
```

**Debe mostrar:**
```
Server running on http://localhost:5000
```

### Paso 2: Test desde navegador del cliente

**Abrir DevTools (F12) en cualquier sitio y ejecutar:**

```javascript
// Test CORS - Debe devolver error
fetch('http://localhost:5000/api/sessions', {
  method: 'GET',
  headers: {
    'Authorization': 'Bearer test-token',
    'Content-Type': 'application/json'
  }
})
.then(r => r.json())
.catch(e => console.log('CORS Error (esperado):', e.message));
```

**Resultado esperado en Console:**
```
CORS Error (esperado): Failed to fetch
```

### Paso 3: Test desde localhost permitido

```javascript
// Este debe funcionar (si estás en localhost:8000)
fetch('http://localhost:5000/api/sessions', {
  method: 'GET',
  headers: {
    'Authorization': 'Bearer test-token',
    'Content-Type': 'application/json'
  }
})
.then(r => r.json())
.then(d => console.log('OK - Respuesta:', d))
.catch(e => console.log('Error:', e));
```

**Resultado esperado:**
```
OK - Respuesta: {"success": false, "message": "Token inválido"}
```

---

## TEST 3: 🛡️ XSS Prevention (Frontend)

**Objetivo:** Verificar que el XSS es prevenido en Secciones_tutores.html

### Paso 1: Abrir DevTools (F12)

**En la pestaña Console, ejecutar:**

```javascript
// Test XSS - Debe escapar, no ejecutar
const testData = {
  subject: '<img src=x onerror="alert(\'XSS Attack\')">', 
  student: { 
    user: {
      firstName: '<script>alert("XSS")</script>',
      lastName: 'Test'
    }
  }
};

console.log('Original subject:', testData.subject);
console.log('Escaped subject:', escapeHtml(testData.subject));
```

**Resultado esperado:**
```
Original subject: <img src=x onerror="alert('XSS Attack')">
Escaped subject: &lt;img src=x onerror=&quot;alert(&#039;XSS Attack&#039;)&quot;&gt;

⚠️ NO DEBE SALIR UN POPUP DE ALERT
✅ DEBE MOSTRAR TEXTO ESCAPADO EN LA CONSOLA
```

### Paso 2: Verificar que sanitize.js está cargado

```javascript
// En Console:
typeof escapeHtml
```

**Resultado esperado:**
```
"function"
```

### Paso 3: Test de URL Sanitization

```javascript
// Probar URLs maliciosas
console.log('Test 1:', sanitizeUrl('javascript:alert("XSS")'));
console.log('Test 2:', sanitizeUrl('data:text/html,<script>alert("XSS")</script>'));
console.log('Test 3:', sanitizeUrl('https://example.com'));
console.log('Test 4:', sanitizeUrl('/api/sessions'));
```

**Resultado esperado:**
```
Test 1: ""                           // ✅ Rechazada
Test 2: ""                           // ✅ Rechazada
Test 3: "https://example.com"        // ✅ Permitida
Test 4: "/api/sessions"              // ✅ Permitida
```

---

## TEST 4: 📊 Token Expiration (Backend/Auth)

**Objetivo:** Verificar que los tokens expiran correctamente

### Paso 1: Login normal

```bash
# Terminal con curl o usar Postman
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"tutor@test.com","password":"Password123"}'
```

**Resultado esperado:**
```json
{
  "success": true,
  "message": "Login exitoso",
  "data": {
    "accessToken": "eyJhbGc...",
    "refreshToken": "eyJhbGc...",
    "expiresIn": "1h"  // ← Debe ser 1 hora
  }
}
```

### Paso 2: Verificar payload del token

```bash
# Copiar el accessToken del resultado anterior
# Ir a https://jwt.io
# Pegar el token en el decoder
# Debe mostrar:
```

**Resultado esperado en jwt.io:**
```json
{
  "userId": "...",
  "email": "...",
  "role": "tutor",
  "iat": 1698681600,
  "exp": 1698685200  // ← 1 hora después de iat
}
```

### Paso 3: Probar con token expirado

```bash
# Esperar 1 hora O crear un token con tiempo pasado
# Intentar usar token expirado
curl -H "Authorization: Bearer <expired-token>" \
  http://localhost:5000/api/sessions
```

**Resultado esperado:**
```json
{
  "success": false,
  "message": "Token expirado. Por favor inicia sesión nuevamente"
}
```

---

## TEST 5: ✅ Application Testing (Flujo completo)

**Objetivo:** Verificar que la aplicación funciona sin errores

### Paso 1: Iniciar servicios

**Terminal 1 - Backend:**
```bash
cd backend
npm install
npm start
```

**Terminal 2 - Frontend:**
```bash
cd ..  # Volver a carpeta raíz
npx http-server -p 8000 --cors
```

### Paso 2: Abrir en navegador

```
http://localhost:8000/HTML/Login.html
```

**Verificar:**
- ✅ Página carga sin errores en console
- ✅ No hay warnings de CORS
- ✅ Formulario de login visible

### Paso 3: Hacer login

1. Ingresar email: `tutor@test.com`
2. Ingresar password: `Password123`
3. Click "Iniciar Sesión"

**Verificar:**
- ✅ Login exitoso
- ✅ Redirecciona a dashboard
- ✅ Token guardado en localStorage
- ✅ No hay errores en console

### Paso 4: Abrir Secciones de Tutorías

```
http://localhost:8000/HTML/Secciones_tutores.html
```

**Verificar:**
- ✅ Página carga sin errores
- ✅ Sesiones se muestran correctamente
- ✅ Nombres de estudiantes aparecen (sin HTML)
- ✅ Botones funcionan
- ✅ No hay alerts de XSS

### Paso 5: Test de seguridad en Console (F12)

```javascript
// Verificar que tenemos acceso a funciones seguras
console.log('✅ escapeHtml:', typeof escapeHtml === 'function');
console.log('✅ sanitizeUrl:', typeof sanitizeUrl === 'function');
console.log('✅ getSafeImageUrl:', typeof getSafeImageUrl === 'function');
console.log('✅ escapeAttr:', typeof escapeAttr === 'function');

// Debería mostrar todo como "✅ ... : true"
```

---

## TEST 6: 🔍 DevTools Inspection

**Objetivo:** Verificar que no hay vulnerabilidades visibles

### Paso 1: Abrir DevTools (F12)

### Paso 2: Verificar Network tab

1. Hacer un request a `/api/sessions`
2. Revisar headers:

**Verificar:**
- ✅ `Authorization: Bearer <token>`
- ✅ CORS headers presentes
- ✅ Content-Type correcto

### Paso 3: Verificar Storage tab

1. Ir a **Application** → **Local Storage** → `http://localhost:8000`
2. Buscar claves que empiezan con "token" o "auth"

**Verificar:**
- ✅ Token está almacenado (temporalmente)
- ✅ No contiene información sensible

### Paso 4: Verificar Console

Debe estar limpia (sin errores):

```
❌ NO DEBE HABER: 
- CORS errors
- JWT errors  
- XML Errors
- 404s en recursos

✅ PUEDE HABER:
- Warnings normales
- Console.logs de debug
```

---

## 📋 CHECKLIST DE TESTING

- [ ] TEST 1: Secrets no débiles
- [ ] TEST 2: CORS rechaza orígenes externos
- [ ] TEST 3: XSS prevenido (escapeHtml funciona)
- [ ] TEST 4: Tokens expiran en 1h
- [ ] TEST 5: App completa funciona
- [ ] TEST 6: DevTools limpio

---

## 🐛 Si Algo Falla

### Error: "CORS blocked"
```
❌ CORS origins no configurados correctamente
✅ Solución: Revisar ALLOWED_ORIGINS en cors.js
```

### Error: "Token inválido"
```
❌ JWT secrets no están en .env
✅ Solución: Generar con generate-secrets.ps1
```

### Error: "XSS ejecutado"
```
❌ sanitize.js no está cargado
✅ Solución: Verificar que <script src="/JS/sanitize.js"></script> existe
```

### Error: "Token no expira"
```
❌ environment.js no aplicó cambios
✅ Solución: Reiniciar servidor
```

---

## 📞 Soporte

Si algo no funciona:
1. Reinicia backend: `npm start`
2. Recarga página en navegador: `Ctrl+Shift+R` (cache limpio)
3. Verifica console (F12) para errores
4. Consulta CAMBIOS_APLICADOS.md

---

**Testing completado:** 29/10/2025  
**Status:** LISTO PARA TESTING  
✅ Todos los cambios implementados y listos
