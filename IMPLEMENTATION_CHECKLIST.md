# ✅ CHECKLIST DE IMPLEMENTACIÓN - PRIORIDADES

## 🚨 CRÍTICO - IMPLEMENTAR HOY (Semana 1)

### Seguridad de Autenticación
- [ ] **CORS:** Reemplazar whitelist de orígenes en `backend/src/middleware/cors.js`
  - Tiempo: 30 min
  - Cambio: lines 9-10 en cors.js

- [ ] **JWT Secrets:** Remover hardcodeados en `environment.js`
  - Tiempo: 1 hora
  - Cambio: Validación de secretos con throw en producción

- [ ] **Refresh Token:** Agregar validación de usuario activo
  - Tiempo: 1.5 horas
  - Cambio: authController.js refreshToken() method
  - Pruebas necesarias: 3 casos

- [ ] **XSS Prevention:** Sanitizar output en Secciones_tutores.html
  - Tiempo: 2 horas
  - Cambio: Reemplazar template strings con textContent
  - Archivos: HTML/Secciones_tutores.html, HTML/Secciones.html

### Autorización (IDOR)
- [ ] **Session Ownership:** Verificar tutorId === req.user.id en confirmSession
  - Tiempo: 45 min
  - Cambio: sessionController.js confirmSession() method
  - Pruebas: 2 casos (propietario vs otro)

- [ ] **Student Sessions Filter:** Only retrieve own sessions
  - Tiempo: 45 min
  - Cambio: getStudentSessions() add where: { studentId: student.id }
  - Cambio: getTutorSessions() add where: { tutorId: tutor.id }

### Validación de Lógica
- [ ] **Session Status Check:** No confirmar sesión si no está en 'scheduled'
  - Tiempo: 30 min
  - Cambio: confirmSession() add status validation

---

## 🟠 ALTA - Implementar en los próximos 7 días

- [ ] **Email Validation:** Validación robusta en validator.js
  - Tiempo: 2 horas
  - Cambio: registerValidation add MX records check

- [ ] **Rate Limiting:** Agregar a endpoints críticos
  - Tiempo: 1.5 horas
  - Cambio: sessionRoutes.js, userRoutes.js
  - Necesita: Redis config (opcional)

- [ ] **Input Sanitization:** Crear utils.escapeHtml()
  - Tiempo: 1 hora
  - Cambio: JS/utils.js agregar función

- [ ] **httpOnly Cookies:** Reemplazar localStorage por cookies seguras
  - Tiempo: 3 horas (requiere cambios backend + frontend)
  - Cambio: Backend login() response.cookie()
  - Cambio: Frontend envío automático del navegador

---

## 🟡 MEDIA - Implementar en 2 semanas

- [ ] **Validación Backend:** Crear validators para todas rutas
  - Tiempo: 4 horas
  - Archivos: sessionRoutes.js, userRoutes.js, tutoringRoutes.js

- [ ] **Logging:** Mejorar logs en apiService.js
  - Tiempo: 2 horas
  - Cambio: Agregar errorInfo detallado

- [ ] **API Versioning:** Cambiar rutas a /v1/
  - Tiempo: 1.5 horas
  - Cambio: backend/src/routes/index.js
  - Cambio: JS/config.js API_BASE_URL

- [ ] **Verificación de Rol:** Frontend - Order correcto
  - Tiempo: 1.5 horas
  - Archivos: HTML/*.html (todas las páginas protegidas)

- [ ] **Archivos .env.example:** Crear template
  - Tiempo: 30 min
  - Crear: .env.example

---

## 📋 FASE POR FASE

### FASE 1: DÍAS 1-2 (CRÍTICO)
```
Duración total: 8-10 horas

1. CORS whitelist                    [30 min]
2. JWT secrets validation            [1 hora]
3. XSS sanitization                  [2 horas]
4. Session ownership check (IDOR)    [1 hora]
5. Student/Tutor sessions filter     [1 hora]
6. Session status validation         [30 min]
7. Testing                           [1.5 horas]
8. Deployment test                   [1 hora]
```

### FASE 2: DÍAS 3-7 (ALTA)
```
Duración total: 7-9 horas

1. Email validation MX records       [2 horas]
2. Rate limiting setup               [1.5 horas]
3. Escape HTML util                  [1 hora]
4. httpOnly cookies                  [3 horas]
5. Testing                           [1-2 horas]
```

### FASE 3: SEMANA 2 (MEDIA)
```
Duración total: 10-12 horas

1. Backend validators                [4 horas]
2. Logging improvements              [2 horas]
3. API versioning                    [1.5 horas]
4. Frontend role verification        [1.5 horas]
5. Documentation                     [1 hora]
```

---

## 🧪 TESTING PARA CADA CAMBIO

### Test #1: CORS
```javascript
// ❌ Debería fallar
fetch('http://localhost:5000/api/sessions', {
  headers: { 'Origin': 'https://evil.com' }
}); // 400 CORS error

// ✅ Debería funcionar
fetch('http://localhost:5000/api/sessions', {
  headers: { 'Origin': 'http://localhost:8000' }
}); // 200 OK
```

### Test #2: IDOR Sessions
```bash
# Token de Tutor A
TUTOR_A_TOKEN="eyJhbGc..."

# Crear sesión para Tutor A
curl -X POST http://localhost:5000/api/sessions/123/confirm \
  -H "Authorization: Bearer $TUTOR_A_TOKEN"
# 200 OK ✅

# Intentar confirmar con Token de Tutor B
TUTOR_B_TOKEN="eyJhbGc..."
curl -X POST http://localhost:5000/api/sessions/123/confirm \
  -H "Authorization: Bearer $TUTOR_B_TOKEN"
# 403 Forbidden ✅
```

### Test #3: XSS
```javascript
// ❌ Debería no ejecutar
const malicious = "<img src=x onerror='alert(1)'>";
document.getElementById('output').innerHTML = malicious;
// ⚠️ Alert ejecutado - VULNERABLE

// ✅ Debería estar seguro
document.getElementById('output').textContent = malicious;
// ✅ Se muestra como texto, no se ejecuta
```

### Test #4: Status Validation
```bash
# Crear sesión (status='scheduled')
curl -X POST http://localhost:5000/api/sessions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"tutorId":1, "studentId":2, ...}'
# 201 Created, status='scheduled' ✅

# Confirmar
curl -X PUT http://localhost:5000/api/sessions/1/confirm \
  -H "Authorization: Bearer $TOKEN"
# 200 OK, status='confirmed' ✅

# Intentar confirmar nuevamente
curl -X PUT http://localhost:5000/api/sessions/1/confirm \
  -H "Authorization: Bearer $TOKEN"
# 400 Bad Request - "No se puede confirmar sesión en estado confirmed" ✅
```

---

## 📊 IMPACTO DE CAMBIOS

| Cambio | Impacto | Esfuerzo | Riesgo |
|--------|--------|----------|--------|
| CORS Whitelist | Alto - Previene CSRF | Bajo | Bajo |
| JWT Secrets | Crítico | Bajo | Bajo |
| XSS Sanitization | Alto | Medio | Bajo |
| IDOR Fix | Crítico | Bajo | Bajo |
| Session Filter | Crítico | Bajo | Bajo |
| Email Validation | Medio | Medio | Bajo |
| Rate Limiting | Medio | Medio | Bajo |
| httpOnly Cookies | Muy Alto | Alto | Medio |
| API Versioning | Medio | Bajo | Bajo |

---

## 🔄 GIT WORKFLOW

```bash
# Crear rama de seguridad
git checkout -b security/critical-fixes

# Hacer cambios
# ... editar archivos ...

# Commit por cambio
git add backend/src/middleware/cors.js
git commit -m "fix: restrict CORS to whitelist"

git add backend/src/config/environment.js
git commit -m "fix: validate JWT secrets in production"

# ... más commits ...

# Crear pull request
git push origin security/critical-fixes

# En GitHub:
# 1. Crear PR
# 2. Agregar descripción de cambios
# 3. Link a issues/bugs
# 4. Pedir 2 approvals
# 5. Merge con squash
```

---

## 📝 ANTES DE DEPLOY A PRODUCCIÓN

- [ ] Todas las variables de .env configuradas
- [ ] JWT secrets generados con `openssl rand -hex 32`
- [ ] CORS_ORIGIN apuntando a dominio correcto
- [ ] Base de datos migrada
- [ ] Certificados SSL instalados
- [ ] Redis configurado (si se usa rate limiting)
- [ ] Email service configurado (SendGrid/AWS SES)
- [ ] Stripe keys en modo live
- [ ] NODE_ENV=production
- [ ] Logs configurados (Winston)
- [ ] Backups configurados
- [ ] CDN/Cloudflare configurado
- [ ] WAF (Web Application Firewall) habilitado
- [ ] Rate limiting en nginx/CloudFlare
- [ ] Monitoreo de errores (Sentry)

---

## 🆘 EN CASO DE EMERGENCIA

Si encuentras una vulnerabilidad crítica en producción:

1. **Inmediato:** Tomar el servicio offline o limitar acceso
2. **Primero:** Notificar a usuarios afectados
3. **Segundo:** Parchar vulnerabilidad localmente
4. **Tercero:** Testear en staging
5. **Cuarto:** Deploy a producción
6. **Quinto:** Monitorear logs
7. **Sexto:** Post-mortem y actualizar políticas

---

## 📞 RECURSOS Y REFERENCIAS

- OWASP Top 10: https://owasp.org/www-project-top-ten/
- JWT Best Practices: https://tools.ietf.org/html/rfc8725
- Express Security Best Practices: https://expressjs.com/en/advanced/best-practice-security.html
- Node.js Security Checklist: https://nodejs.org/en/docs/guides/nodejs-security/
- CWE Top 25: https://cwe.mitre.org/top25/

---

**Última actualización:** 29 de Octubre, 2025  
**Próxima revisión:** 15 de Noviembre, 2025
