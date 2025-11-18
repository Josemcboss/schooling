# Task 4: Pagos con Stripe - PLAN DETALLADO

## 🎯 Objetivo
Integrar pagos con Stripe para que estudiantes puedan pagar las sesiones de tutoría directamente.

---

## 💳 PLAN DE INTEGRACIÓN STRIPE

### Opción Elegida: ✅ Links de Pago Directos (Stripe Payment Links)

Utilizaremos **Stripe Payment Links** que es la forma más simple y segura:
- ✅ Sin necesidad de manejar datos de tarjeta en el frontend
- ✅ Totalmente seguro (PCI compliant)
- ✅ Redirige a página segura de Stripe
- ✅ Validación de pago automática
- ✅ Historial de transacciones

---

## 📱 ARQUITECTURA

```
Frontend (Pago.html)
    ↓
    └─→ SessionService.getAcceptedSessions()
    └─→ PaymentService.createPaymentLink()
    └─→ Redirige a Stripe Payment Link
    ↓
Stripe (https://checkout.stripe.com/...)
    ↓
    └─→ Usuario ingresa datos de tarjeta
    └─→ Paga la sesión
    ↓
Backend API (Webhook)
    ↓
    └─→ POST /api/payments/webhook
    └─→ Stripe confirma pago
    └─→ Actualiza Payment record en BD
    └─→ Emite evento por Socket.io
    ↓
Frontend (Recibe actualización)
    ↓
    └─→ Muestra "Pago exitoso" ✅
```

---

## 🛠️ COMPONENTES A CREAR

### 1. **JS/paymentService.js** (NUEVO)
```javascript
class PaymentService {
    // Crear link de pago para una sesión
    async createPaymentLink(sessionId, amount, description)
    
    // Obtener historial de pagos del estudiante
    async getPaymentHistory()
    
    // Obtener pagos del tutor (lo que ha ganado)
    async getTutorEarnings()
    
    // Verificar estado de pago
    async getPaymentStatus(paymentId)
    
    // Obtener link de recibo
    async getReceiptUrl(paymentId)
}
```

### 2. **HTML/Pago.html** (ESTUDIANTE)
**Secciones:**
- 💰 **Sesiones Pendientes de Pago**: Sesiones aceptadas pero sin pagar
- ✅ **Pagos Completados**: Historial de pagos realizados
- 📄 **Recibos**: Descargar recibos en PDF

**Funcionalidades:**
- Listar sesiones con tutor, fecha, hora y monto
- Botón "Pagar Ahora" → Redirige a Stripe
- Mostrar estado del pago (Pendiente, Procesando, Completado)
- Historial de pagos realizados
- Descargar recibos

### 3. **HTML/Pago_tutor.html** (TUTOR)
**Secciones:**
- 💸 **Ganancias**: Total ganado este mes
- 📊 **Resumen**: Sesiones realizadas y pagadas
- 💵 **Transferencias**: Historial de retiros
- 🏦 **Datos Bancarios**: Información para transferencias

**Funcionalidades:**
- Ver cuánto dinero ha ganado
- Historial de sesiones completadas y pagadas
- Solicitar retiro de fondos
- Ver estado de transferencias bancarias

---

## 📊 FLUJO DE PAGOS

### Para el Estudiante:

```
1. Ir a Pago.html
   ↓
2. Ver sesiones aceptadas (sin pagar)
   ↓
3. Click en "Pagar Ahora"
   ↓
4. Se crea PaymentLink en Stripe
   ↓
5. Redirige a: https://checkout.stripe.com/pay/...
   ↓
6. Ingresa datos de tarjeta en Stripe
   ↓
7. Paga exitosamente
   ↓
8. Stripe envía webhook al backend
   ↓
9. Backend actualiza Payment status = "completed"
   ↓
10. Frontend muestra "✅ Pago completado"
```

### Para el Tutor:

```
1. Ir a Pago_tutor.html
   ↓
2. Ver resumen de ganancias
   ↓
3. Ver historial de pagos recibidos
   ↓
4. (Opcional) Solicitar retiro
   ↓
5. Funds se transfieren a cuenta bancaria
```

---

## 🔧 IMPLEMENTACIÓN TÉCNICA

### Backend (Ya existe):

El backend necesita:
1. **Modelo Payment** (ya debe existir en BD)
   - sessionId (FK)
   - amount
   - status (pending, processing, completed, failed)
   - stripePaymentLinkId
   - stripeChargeId
   - paymentDate
   - receiptUrl

2. **Endpoints nuevos:**
   ```
   POST   /api/payments/create-link           → Crea Payment Link
   GET    /api/payments/history               → Historial de pagos
   GET    /api/payments/tutor-earnings        → Ganancias del tutor
   POST   /api/payments/webhook               → Webhook de Stripe
   GET    /api/payments/:paymentId/receipt    → Descargar recibo
   ```

3. **Webhook de Stripe:**
   - Endpoint: POST /api/payments/webhook
   - Verifica firma de Stripe
   - Actualiza Payment status
   - Emite evento por Socket.io

### Frontend:

1. **Crear PaymentService**
   - Métodos para crear links de pago
   - Obtener historial
   - Verificar estado

2. **Pago.html (Estudiante)**
   - Listar sesiones aceptadas
   - Botón "Pagar con Stripe"
   - Mostrar historial de pagos
   - Descargar recibos

3. **Pago_tutor.html (Tutor)**
   - Mostrar ganancias
   - Historial de pagos recibidos
   - Solicitar retiro

---

## 💰 FLUJO DE DINERO

```
Estudiante paga sesión
    ↓
    └─→ Stripe recibe pago
    ├─→ Retiene 2.9% + $0.30 (comisión Stripe)
    └─→ 97.1% - $0.30 → Tutor
```

**Ejemplo:**
- Sesión cuesta: $50
- Comisión Stripe: $1.75 (2.9% de $50)
- Tutor recibe: $48.25

---

## 🔐 SEGURIDAD

✅ **PCI DSS**: Stripe maneja datos de tarjeta
✅ **Tokens JWT**: Autenticación en API
✅ **HTTPS**: Todas las conexiones encriptadas
✅ **Verificación de Webhook**: Firma de Stripe
✅ **Validación de Monto**: Verificar en backend
✅ **Rate Limiting**: Prevenir spam de pagos

---

## 📝 PASOS DE IMPLEMENTACIÓN

### Paso 1: Backend (Si no existe)
- [ ] Verificar/Crear modelo Payment
- [ ] Crear endpoints de pagos
- [ ] Configurar webhook de Stripe
- [ ] Testear endpoints

### Paso 2: Frontend - Crear PaymentService
- [ ] Crear JS/paymentService.js
- [ ] Método createPaymentLink()
- [ ] Método getPaymentHistory()
- [ ] Método getTutorEarnings()

### Paso 3: Frontend - Página Estudiante
- [ ] Crear/actualizar HTML/Pago.html
- [ ] Listar sesiones aceptadas
- [ ] Botón "Pagar" → Redirige a Stripe
- [ ] Mostrar historial de pagos
- [ ] Descargar recibos

### Paso 4: Frontend - Página Tutor
- [ ] Crear/actualizar HTML/Pago_tutor.html
- [ ] Mostrar ganancias totales
- [ ] Historial de pagos recibidos
- [ ] Solicitar retiro de fondos

### Paso 5: Testing
- [ ] Testear pago con tarjeta de prueba
- [ ] Verificar actualización en BD
- [ ] Verificar recibos
- [ ] Verificar ganancias del tutor

---

## 🧪 TARJETAS DE PRUEBA STRIPE

```
Pago exitoso:
  Número: 4242 4242 4242 4242
  Fecha: 12/25
  CVC: 123

Pago rechazado:
  Número: 4000 0000 0000 0002
  Fecha: 12/25
  CVC: 123

Pago con 3D Secure:
  Número: 4000 0025 0000 3155
  Fecha: 12/25
  CVC: 123
```

---

## 📊 ESTRUCTURA DE DATOS

### Payment (BD):
```javascript
{
  id: UUID,
  sessionId: UUID,
  studentId: UUID,
  tutorId: UUID,
  amount: 50.00,
  currency: "USD",
  status: "completed",
  stripePaymentLinkId: "plink_...",
  stripeChargeId: "ch_...",
  paymentDate: "2025-10-28T10:30:00Z",
  receiptUrl: "https://receipts.stripe.com/...",
  createdAt: "2025-10-28T10:30:00Z"
}
```

---

## 🎯 ESTADO FINAL

```
✅ Estudiantes pueden pagar sesiones con Stripe
✅ Tutores ven sus ganancias
✅ Recibos automáticos generados
✅ Webhook valida pagos
✅ Socket.io notifica pagos en tiempo real
✅ Historial de transacciones
```

---

## ⚠️ CONSIDERACIONES

1. **Moneda**: Por defecto USD (configurable)
2. **Comisiones**: Stripe retiene 2.9% + $0.30
3. **Retiros**: Tutor puede retirar fondos cuando acumule mínimo
4. **Impuestos**: Se pueden añadir impuestos si es necesario
5. **Reembolsos**: Estudiante puede solicitar reembolso (30 días)

---

**¿Listo para empezar? 🚀 Voy a crear el PaymentService y la página de pagos ahora.**
