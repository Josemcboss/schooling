# 🔐 GUÍA: Cómo crear las claves de Stripe correctamente

## 📍 Paso 1: Elegir la opción correcta

En la ventana que ves, tienes 2 opciones:

### ✅ OPCIÓN RECOMENDADA: "Integrar with Stripe"
**Esta es la que DEBES elegir** ✓

```
☑️ Integrate with Stripe
   └─ Paste your API keys below to connect your Stripe account
```

**Por qué:**
- Es la opción para una aplicación web que construyes
- Necesitas las claves de API para tu backend
- Esto es exactamente lo que necesitamos para Schooling

---

### ❌ OPCIÓN NO RECOMENDADA: "Proporcionar esta clave a otro sitio web"
**NO elijas esta opción** ✗

```
⭕ Proporcionar esta clave a otro sitio web
   └─ Una aplicación, plugin o agencia web de terceros necesita tu clave de API
```

**Por qué:**
- Es para compartir claves con terceros
- No es tu caso

---

## 🔑 Paso 2: Qué claves necesitas

Después de elegir **"Integrate with Stripe"**, debes completar:

### 1️⃣ **Publishable key** (Clave Publicable)
```
Campo: Publishable key
Comienza con: pk_test_...
Uso: Frontend (JavaScript)
Visibilidad: ✅ Puede ser pública
```

### 2️⃣ **Secret key** (Clave Secreta)
```
Campo: Secret key
Comienza con: sk_test_...
Uso: Backend (Node.js, servidores)
Visibilidad: ⛔ NUNCA la compartas públicamente
```

---

## 📋 Dónde encontrar tus claves en Stripe Dashboard

1. Inicia sesión en **Stripe Dashboard**: https://dashboard.stripe.com
2. Ve a: **Developers** → **API keys**
3. Cambia a modo **Test** (arriba a la izquierda)
4. Verás dos claves:
   - **Publishable key**: pk_test_...
   - **Secret key**: sk_test_... (click en "Reveal")

---

## 📝 Dónde guardar las claves en nuestro proyecto

### Backend (.env)
```properties
# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_XXXXXXXXXXXX...
STRIPE_PUBLISHABLE_KEY=pk_test_XXXXXXXXXXXX...
```

### Frontend (config.js)
```javascript
// Solo la PUBLISHABLE key en el frontend
STRIPE_PUBLISHABLE_KEY: 'pk_test_XXXXXXXXXXXX...'
```

⚠️ **NUNCA pongas la SECRET key en el frontend**

---

## 🎯 Paso a paso en Stripe para crear las claves

1. **Abre Stripe Dashboard**: https://dashboard.stripe.com
2. **Haz clic en tu nombre** → **Account settings**
3. **Ve a Developers** (en el menú lateral)
4. **Haz clic en API keys**
5. **Verifica estar en modo "Test"**
6. Verás:
   - `pk_test_...` = Publishable (copiar)
   - `sk_test_...` = Secret (copiar, es privada)

---

## ✅ Confirmación: Opciones correctas en el modal

```
Cuando veas el modal "Crea una clave restricted"

┌─────────────────────────────────────────────┐
│  ¿Cómo utilizarás esta clave de API?        │
├─────────────────────────────────────────────┤
│                                             │
│  ✅ ELEGIR ESTA:                            │
│  ☑️ Integrate with Stripe                  │
│     Paste your API keys below to connect   │
│                                             │
│  Publishable key: [pk_test_...]            │
│  Secret key:      [sk_test_...]            │
│                                             │
│  ❌ NO ELEGIR ESTA:                         │
│  ⭕ Proporcionar esta clave a otro sitio web│
│     Una aplicación, plugin o agencia...    │
│                                             │
└─────────────────────────────────────────────┘
```

---

## 🔄 Después de crear las claves

1. **Copia la Publishable key**: `pk_test_...`
2. **Copia la Secret key**: `sk_test_...`
3. **Pega ambas en el archivo `.env`** del backend:
   ```
   STRIPE_SECRET_KEY=sk_test_XXXX...
   STRIPE_PUBLISHABLE_KEY=pk_test_XXXX...
   ```
4. **Reinicia el backend**
5. **Las páginas Pago.html y Pago_tutor.html funcionarán**

---

## ⚠️ IMPORTANTE: Modos de Stripe

- **Test Mode** (Desarrollo): Usa `sk_test_` y `pk_test_`
  - Para testing, no cobra dinero real
  - Usa tarjetas de prueba
  
- **Live Mode** (Producción): Usa `sk_live_` y `pk_live_`
  - Cobra dinero real
  - ⛔ Solo cuando lances a producción

**Ahora mismo DEBE estar en Test Mode** ✓

---

## 📞 Tarjetas de prueba Stripe

Para testing usa estas tarjetas (no cobran):
```
Número: 4242 4242 4242 4242
Expiración: 12/25
CVC: 123
```

---

## 🎬 Resumen final

**ACCIÓN: En el modal de Stripe que ves:**
1. **Haz clic en:** ☑️ "Integrate with Stripe"
2. **Completa los campos:**
   - Publishable key: `pk_test_...`
   - Secret key: `sk_test_...`
3. **Haz clic en:** "Continuar" →
4. **Copia ambas claves**
5. **Pégalas en** `.env` del backend
6. **Reinicia backend**
7. ✅ **¡Listo!**

---

**¿Ya tienes tus claves de Stripe? Comparte la Publishable key (pk_test_) y te ayudaré a configurarlo todo**
