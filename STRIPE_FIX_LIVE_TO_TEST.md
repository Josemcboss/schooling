# ⚠️ CORRECCIÓN IMPORTANTE: Tu Stripe está en LIVE mode

## 🚨 Problema detectado

En tu archivo `.env`:

```properties
STRIPE_PUBLISHABLE_KEY=pk_live_51SAnEiFNChMsveQ7esuImzVaO8u0ne9SmMBPX400XCWua4QHmqBkOkeHeoQpG0DHSXAVnVMjNXjW1wnZ3NsSxJ41006IELGh43
                       └─ pk_LIVE_ = PRODUCCIÓN ⚠️
```

**El problema:**
- `pk_live_` es para PRODUCCIÓN
- Está cobrando dinero REAL
- No queremos eso en desarrollo

---

## ✅ Solución: Cambiar a TEST mode

### PASO 1: Ve a Stripe Dashboard
```
https://dashboard.stripe.com/developers/apikeys
```

### PASO 2: Arriba a la izquierda, cambia de **"Live mode"** a **"Test mode"**
```
┌──────────────────────┐
│ Live mode    ❌      │  ← Haz clic aquí
│ Test mode    ✓       │  ← Deberá estar activado
└──────────────────────┘
```

### PASO 3: Verás las claves en TEST mode
```
Test Secret Key:
sk_test_51SAnEiFNChMsveQ...

Test Publishable Key:
pk_test_51SAnEiFNChMsveQ...
```

### PASO 4: Copia ambas claves TEST
```
sk_test_... (copia esto)
pk_test_... (copia esto)
```

---

## 📝 Cómo actualizar tu .env

**Archivo: `backend/.env`**

Busca esta sección:
```properties
# Stripe Configuration
STRIPE_SECRET_KEY=
STRIPE_PUBLISHABLE_KEY=pk_live_51SAnEiFNChMsveQ7esuImzVaO8u0ne9SmMBPX400XCWua4QHmqBkOkeHeoQpG0DHSXAVnVMjNXjW1wnZ3NsSxJ41006IELGh43
STRIPE_WEBHOOK_SECRET=sk_test_51SNM1tDDns02Rfls8oVNArKOq3u4xOWcGEJMVpO4pjfiMTdY45NOqdsfqrAqvNIyE2PktdpBg954SU4QNcToEH1I00fWrhLTMu
```

Y cámbiala por:
```properties
# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
STRIPE_PUBLISHABLE_KEY=pk_test_XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
STRIPE_WEBHOOK_SECRET=sk_test_XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
```

---

## 🔄 Paso a paso para obtener tus claves TEST

1. **Abre**: https://dashboard.stripe.com/developers/apikeys
2. **Cambia a**: Test mode ✓
3. **Verás**:
   ```
   Publishable key
   pk_test_51SAnEiFNChMsveQ7vdXK8T27T0jCcHTAZ7EZJVLoBdVbnQWdh5MSyx1n3Txg8uZ9laAVoalxhQnwOUmPoAtpsuJ200HLaL4BWR
   
   Secret key
   sk_test_51SAnEiFNChMsveQ7Q33r7R1Iza8zMtWB7P59LenIt2taaeSoyxoRFNSC0O06FrUwUwQIy9yN0CW2Xi1wnwfdz8kG00zUWLAuyJ
   ```
4. **Copia ambas** (la Secret key tienes que darle "Reveal")
5. **Pega en .env**

---

## 📋 Verificación: Cómo saber qué modo usas

| Modo | Clave comienza con | Usa dinero real | Estado |
|------|-------------------|-----------------|--------|
| **Test** | `pk_test_` | ❌ NO | ✅ Desarrollo |
| **Live** | `pk_live_` | ✅ SÍ | ⚠️ Producción |

**Ahora tienes**: `pk_live_` → Cambiar a `pk_test_`

---

## 🎯 Lo que necesito de ti:

Cuando hayas hecho los pasos, comparte:

```
✅ STRIPE_SECRET_KEY=sk_test_XXXXX...
✅ STRIPE_PUBLISHABLE_KEY=pk_test_XXXXX...
```

(Solo la primera parte, las Xs son para no mostrar la clave completa)

Ej:
```
STRIPE_SECRET_KEY=sk_test_51SAnEiFNChMsveQ7Q33r...
STRIPE_PUBLISHABLE_KEY=pk_test_51SAnEiFNChMsveQ7vdXK8T27...
```

---

## 💳 Tarjetas de prueba (Test mode)

Una vez en Test mode, usa estas tarjetas:

**Pago exitoso:**
```
Número: 4242 4242 4242 4242
Expiración: 12/25
CVC: 123
```

**Pago rechazado:**
```
Número: 4000 0000 0000 0002
Expiración: 12/25
CVC: 123
```

---

## ✅ Resumen: Qué debes hacer ahora

1. ✓ Ir a: https://dashboard.stripe.com/developers/apikeys
2. ✓ Cambiar a: **Test mode**
3. ✓ Copiar: `sk_test_...`
4. ✓ Copiar: `pk_test_...`
5. ✓ Actualizar: El archivo `.env`
6. ✓ Reiniciar: El backend
7. ✓ Confirmar: Compartir las nuevas claves

**Una vez hecho esto, Task 4 quedará 100% funcional.**
