# 🎯 RESPUESTA RÁPIDA: Qué elegir en Stripe

## En el modal que ves:

```
┌──────────────────────────────────────────────────────┐
│        Crea una clave restricted                     │
├──────────────────────────────────────────────────────┤
│                                                      │
│  ¿Cómo utilizarás esta clave de API?                │
│                                                      │
│  ✅ ELIGE ESTA OPCIÓN:                              │
│  ┌────────────────────────────────────────────────┐ │
│  │ ☑️  Integrate with Stripe                      │ │
│  │     Paste your API keys below to connect       │ │
│  │     your Stripe account                        │ │
│  │                                                 │ │
│  │  Publishable key  [___________________]        │ │
│  │  Secret key       [___________________]        │ │
│  └────────────────────────────────────────────────┘ │
│                                                      │
│  ❌ NO ELIJAS ESTA:                                 │
│  ┌────────────────────────────────────────────────┐ │
│  │ ⭕ Proporcionar esta clave a otro sitio web    │ │
│  │    Una aplicación, plugin o agencia web de    │ │
│  │    terceros necesita tu clave de API          │ │
│  └────────────────────────────────────────────────┘ │
│                                                      │
│                    [Cancelar]  [Continuar →]        │
└──────────────────────────────────────────────────────┘
```

---

## ✅ PASO A PASO:

### 1. Haz clic en el radio button de: **"Integrate with Stripe"**
```
☑️ Integrate with Stripe  ← MARCA ESTA
```

### 2. En Stripe Dashboard, ve a: **Developers → API keys**
```
Link: https://dashboard.stripe.com/developers/apikeys
```

### 3. Asegúrate de estar en **Test mode** (no Live)
```
Test mode ✓  (arriba a la izquierda del dashboard)
```

### 4. Copia tus dos claves:

**PUBLISHABLE KEY** (pública, para el frontend):
```
pk_test_51SAnEiFNChMsveQ7vdXK8T27T0jCcHTAZ7EZJVLoBdVbnQWdh5MSyx1n3Txg8uZ9laAVoalxhQnwOUmPoAtpsuJ200HLaL4BWR
└─ Puede estar en tu frontend sin problemas
```

**SECRET KEY** (secreta, SOLO backend):
```
sk_test_51SAnEiFNChMsveQ7Q33r7R1Iza8zMtWB7P59LenIt2taaeSoyxoRFNSC0O06FrUwUwQIy9yN0CW2Xi1wnwfdz8kG00zUWLAuyJ
└─ ⚠️ NUNCA la compartas ni metas en GitHub
```

### 5. Pega las claves en el modal de Stripe:
```
Publishable key: [pk_test_51SAnEiFNChMsveQ...]
Secret key:      [sk_test_51SAnEiFNChMsveQ...]
```

### 6. Haz clic en **"Continuar →"**

---

## 📝 Luego en nuestro proyecto:

**Archivo: `.env` (Backend)**
```
STRIPE_SECRET_KEY=sk_test_51SAnEiFNChMsveQ7Q33r7R1Iza8zMtWB7P59LenIt2taaeSoyxoRFNSC0O06FrUwUwQIy9yN0CW2Xi1wnwfdz8kG00zUWLAuyJ
STRIPE_PUBLISHABLE_KEY=pk_test_51SAnEiFNChMsveQ7vdXK8T27T0jCcHTAZ7EZJVLoBdVbnQWdh5MSyx1n3Txg8uZ9laAVoalxhQnwOUmPoAtpsuJ200HLaL4BWR
```

---

## 🎓 Por qué "Integrate with Stripe"

- ✅ Es para aplicaciones web que TÚ controlas
- ✅ Necesitas ambas claves (publishable + secret)
- ✅ Es exactamente para lo que estamos haciendo
- ✅ Te permite crear Payment Links

---

**¿LISTO? Comienza con el paso 1: Haz clic en "Integrate with Stripe" ✓**
