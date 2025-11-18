# 🔐 STRIPE: Decisión correcta para Task 4

## En el modal, VES ESTO:

```
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃  Crea una clave restricted                              X ┃
┣━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┫
┃                                                           ┃
┃  ¿Cómo utilizarás esta clave de API?                    ┃
┃                                                           ┃
┃  ┌─────────────────────────────────────────────────┐    ┃
┃  │  ✅ ESTA OPCIÓN (La que debes elegir)          │    ┃
┃  ├─────────────────────────────────────────────────┤    ┃
┃  │                                                 │    ┃
┃  │  ☑️  Integrate with Stripe                      │    ┃
┃  │      Paste your API keys below to connect       │    ┃
┃  │      your Stripe account.                       │    ┃
┃  │                                                 │    ┃
┃  │  Publishable key                                │    ┃
┃  │  [───────────────────────────────────────────]  │    ┃
┃  │                                                 │    ┃
┃  │  Secret key                                     │    ┃
┃  │  [───────────────────────────────────────────]  │    ┃
┃  │                                                 │    ┃
┃  └─────────────────────────────────────────────────┘    ┃
┃                                                           ┃
┃  ┌─────────────────────────────────────────────────┐    ┃
┃  │  ❌ NO ESTA OPCIÓN (No la uses)                │    ┃
┃  ├─────────────────────────────────────────────────┤    ┃
┃  │                                                 │    ┃
┃  │  ⭕ Proporcionar esta clave a otro sitio web   │    ┃
┃  │     Una aplicación, plugin o agencia web de    │    ┃
┃  │     terceros necesita tu clave de API.         │    ┃
┃  │                                                 │    ┃
┃  └─────────────────────────────────────────────────┘    ┃
┃                                                           ┃
┃                    [Cancelar]  [Continuar →]            ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
```

---

## ✅ LO QUE DEBES HACER:

```
PASO 1: Selecciona "Integrate with Stripe"
        ☑️ (marca el radio button)

PASO 2: Abre Stripe Dashboard: https://dashboard.stripe.com/developers/apikeys

PASO 3: Busca tus claves (en Test mode):
        
        📋 Publishable key (pública)
        └─ pk_test_51SAnEiFNChMsveQ7vdXK8T27T0jCcHTAZ...
        
        🔐 Secret key (privada)
        └─ sk_test_51SAnEiFNChMsveQ7Q33r7R1Iza8zMtWB7P...

PASO 4: Pega ambas en el modal de Stripe:
        
        Publishable key: [pk_test_51SAnEiFNChMsveQ...]
        Secret key:      [sk_test_51SAnEiFNChMsveQ...]

PASO 5: Haz clic en "Continuar →"

PASO 6: Las claves irán a tu proyecto
```

---

## 🎯 POR QUÉ ESTA OPCIÓN:

| Aspecto | Integrate with Stripe | Proporcionar a terceros |
|---------|----------------------|------------------------|
| **Para** | Tu propia aplicación | Agencias/plugins |
| **Claves** | Ambas (pub + secret) | Solo la que des |
| **Control** | Total control | Limitas lo que puede hacer |
| **Nuestro caso** | ✅ ESTO | ❌ No aplica |

---

## 📦 LO QUE USAREMOS EN TASK 4:

### **Stripe Payment Links** (Lo que pediste)
```
✅ Links directos de pago
✅ Sin necesidad de formularios complejos
✅ Pago rápido y seguro
✅ Funciona desde el navegador
✅ No expone tarjetas
```

### **Flujo de pago:**
```
Estudiante entra a Pago.html
         ↓
Ve sesiones pendientes de pago
         ↓
Hace clic en "Pagar ahora"
         ↓
Se abre link de Stripe Payment Link
         ↓
Ingresa datos de tarjeta
         ↓
Stripe procesa el pago
         ↓
Vuelve a Pago.html (confirmado)
```

---

## 📝 RESUMEN DE CLAVES:

```
╔═══════════════════════════════════════════════╗
║  PUBLISHABLE KEY (Pública)                   ║
║  ─────────────────────────────────────────── ║
║  pk_test_51SAnEiFNChMsveQ7vdXK8T27T0jCcH...  ║
║                                              ║
║  ✅ Segura en frontend (JavaScript)          ║
║  ✅ Puede estar en el navegador               ║
║  ✅ Se ve en el source de la página          ║
╚═══════════════════════════════════════════════╝

╔═══════════════════════════════════════════════╗
║  SECRET KEY (Privada)                        ║
║  ─────────────────────────────────────────── ║
║  sk_test_51SAnEiFNChMsveQ7Q33r7R1Iza8zMt...  ║
║                                              ║
║  ⛔ NUNCA en frontend                         ║
║  ⛔ NUNCA en GitHub                           ║
║  ✅ Solo en .env del backend                 ║
║  ✅ Protegida en el servidor                 ║
╚═══════════════════════════════════════════════╝
```

---

## 🚀 LISTO PARA TASK 4

Una vez que tengas las claves:

1. ✅ Tendrás `paymentService.js` con métodos de Stripe
2. ✅ Tendrás `Pago.html` con links de pago directo
3. ✅ Tendrás `Pago_tutor.html` con ganancias y retiros
4. ✅ Los estudiantes pagarán directamente vía Stripe
5. ✅ Los tutores verán sus ganancias

---

## ⏭️ PRÓXIMAS ACCIONES:

1. **Ahora**: Elige "Integrate with Stripe" ✓
2. **Luego**: Dame la Publishable key (pk_test_...)
3. **Entonces**: Configuro el .env
4. **Finalmente**: Task 4 quedará funcional

**¿Ya tienes tus claves de Stripe?**
