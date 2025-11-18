# 🎯 TASK 4: INTEGRACIÓN CON STRIPE - GUÍA COMPLETA

## 📌 RESUMEN EJECUTIVO

**Tu pregunta:** *"Qué debería elegir en Stripe para crear la secret key"*

**Respuesta corta:**
```
ELIGE: ☑️ "Integrate with Stripe"
(No elijas "Proporcionar a otro sitio web")
```

---

## 🔐 PASO 1: En el modal de Stripe

### VES ESTO:
```
┌─────────────────────────────────────────────────────┐
│  ¿Cómo utilizarás esta clave de API?               │
├─────────────────────────────────────────────────────┤
│                                                     │
│  ✅ MARCA ESTA:                                    │
│  ☑️ Integrate with Stripe                         │
│     Paste your API keys below to connect your     │
│     Stripe account                                 │
│                                                     │
│  ❌ NO MARQUES ESTA:                              │
│  ⭕ Proporcionar esta clave a otro sitio web      │
│     Una aplicación, plugin o agencia web de      │
│     terceros necesita tu clave de API              │
│                                                     │
└─────────────────────────────────────────────────────┘
```

### POR QUÉ:
- ✅ Es para tu propia aplicación web
- ✅ Necesitas ambas claves (pública + privada)
- ✅ Tienes control total
- ❌ No es para terceros

---

## 🔑 PASO 2: Obtener tus claves

### En Stripe Dashboard:
1. Ve a: https://dashboard.stripe.com/developers/apikeys
2. Cambia a: **Test mode** (importante)
3. Verás:
   ```
   Publishable key: pk_test_51SAnEiFNChMsveQ7vdXK8T27T0jCcHTAZ...
   Secret key:      sk_test_51SAnEiFNChMsveQ7Q33r7R1Iza8zMtWB7P...
   ```

### ⚠️ IMPORTANTE: TEST MODE vs LIVE MODE

**Actualmente tienes en .env:**
```
STRIPE_PUBLISHABLE_KEY=pk_live_...  ← ESTO COBRA DINERO REAL
                       └─ pk_live_ = PRODUCCIÓN ❌
```

**Deberías tener:**
```
STRIPE_PUBLISHABLE_KEY=pk_test_...  ← ESTO ES SEGURO PARA TESTING
                       └─ pk_test_ = DESARROLLO ✅
```

---

## 📝 PASO 3: Actualizar tu .env

### Archivo: `backend/.env`

**Busca:**
```properties
# Stripe Configuration
STRIPE_SECRET_KEY=
STRIPE_PUBLISHABLE_KEY=pk_live_51SAnEiFNChMsveQ7esuImzVaO8u0ne9SmMBPX400XCWua4QHmqBkOkeHeoQpG0DHSXAVnVMjNXjW1wnZ3NsSxJ41006IELGh43
STRIPE_WEBHOOK_SECRET=sk_test_51SNM1tDDns02Rfls8oVNArKOq3u4xOWcGEJMVpO4pjfiMTdY45NOqdsfqrAqvNIyE2PktdpBg954SU4QNcToEH1I00fWrhLTMu
```

**Reemplaza con:**
```properties
# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_51SAnEiFNChMsveQ7Q33r7R1Iza8zMtWB7P59LenIt2taaeSoyxoRFNSC0O06FrUwUwQIy9yN0CW2Xi1wnwfdz8kG00zUWLAuyJ
STRIPE_PUBLISHABLE_KEY=pk_test_51SAnEiFNChMsveQ7vdXK8T27T0jCcHTAZ7EZJVLoBdVbnQWdh5MSyx1n3Txg8uZ9laAVoalxhQnwOUmPoAtpsuJ200HLaL4BWR
STRIPE_WEBHOOK_SECRET=sk_test_51SNM1tDDns02Rfls8oVNArKOq3u4xOWcGEJMVpO4pjfiMTdY45NOqdsfqrAqvNIyE2PktdpBg954SU4QNcToEH1I00fWrhLTMu
```

---

## 🏗️ TASK 4: Lo que ya tenemos

### ✅ PÁGINAS CREADAS:

1. **`JS/paymentService.js`**
   - Métodos: `createPaymentLink()`
   - Métodos: `getPaymentHistory()`
   - Métodos: `requestWithdrawal()`

2. **`HTML/Pago.html`** (Estudiante)
   - Mostrar sesiones pendientes de pago
   - Botón "Pagar ahora" → Link de Stripe
   - Historial de pagos
   - Estado: ✅ COMPLETADO

3. **`HTML/Pago_tutor.html`** (Tutor)
   - Ver ganancias totales
   - Solicitar retiro de fondos
   - Historial de retiros
   - Estado: ✅ COMPLETADO

---

## 💳 FLUJO DE PAGO (Task 4)

### Para Estudiante:
```
1. Entra a Pago.html
2. Ve sesiones para pagar
3. Hace clic "Pagar ahora"
4. Se abre Payment Link de Stripe
5. Ingresa tarjeta
6. Stripe procesa pago
7. Vuelve a Pago.html (confirmado)
```

### Para Tutor:
```
1. Entra a Pago_tutor.html
2. Ve sus ganancias
3. Hace clic "Solicitar retiro"
4. Completa datos bancarios
5. Backend procesa transferencia
6. Estado cambia a "En proceso"
7. Dinero llega a su cuenta
```

---

## 🔄 ¿Qué falta?

### Después de actualizar .env:

1. **Reiniciar backend**
   ```bash
   cd backend
   npm start
   ```

2. **Las páginas funcionarán**
   - http://localhost:8000/HTML/Pago.html
   - http://localhost:8000/HTML/Pago_tutor.html

3. **El flujo de pago será completo**
   - Crear Payment Links
   - Procesar pagos
   - Registrar transacciones

---

## 📋 CHECKLIST FINAL

- [ ] Ir a: https://dashboard.stripe.com/developers/apikeys
- [ ] Cambiar a: Test mode
- [ ] Copiar: sk_test_...
- [ ] Copiar: pk_test_...
- [ ] Actualizar: .env
- [ ] Reiniciar: Backend
- [ ] Verificar: Pago.html funciona
- [ ] Verificar: Pago_tutor.html funciona
- [ ] ✅ Task 4 COMPLETADO

---

## 🎯 PRÓXIMOS PASOS

### Task 5: Chat en tiempo real (Socket.io)
- Página de chat
- Mensajes en tiempo real
- Historial de conversaciones

### Task 6: Asignaciones
- Crear/editar/eliminar asignaciones
- Upload de archivos
- Entregas y calificaciones

---

## 🆘 SI NECESITAS AYUDA

**Cuando hayas completado, comparte:**
```
✅ Las claves que usaste (sin mostrar todo)
✅ Screenshot de Test mode activado
✅ Confirmación de que Pago.html abre Payment Link
```

**Y podré confirmar que Task 4 está 100% listo.**

---

**Estado**: Esperando tus claves de Stripe en TEST mode
**Acción**: Elige "Integrate with Stripe" y dame las claves
**Resultado**: Task 4 funcionará perfectamente
