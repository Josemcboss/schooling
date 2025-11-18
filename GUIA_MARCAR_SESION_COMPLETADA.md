# 📋 Guía: Cómo Marcar una Sesión como Completada

## 🎯 Resumen Rápido

Para marcar una sesión como completada debes:
1. Ir a **Secciones de Tutoría** (como tutor)
2. Ir a la pestaña **"Programadas"**
3. Encontrar la sesión que completaste
4. Hacer clic en el botón **"Completar"**
5. Confirmar el mensaje de éxito

---

## 📱 Paso a Paso Detallado

### Paso 1: Abre la página de Sesiones
- Estando logueado como **TUTOR**, haz clic en el icono **"Sesiones"** en la navbar inferior
- O accede directamente a: `http://localhost:8000/HTML/Secciones_tutores.html`

### Paso 2: Navega a la pestaña "Programadas"
- Verás 3 pestañas en la parte superior:
  - **Solicitudes** (sesiones pendientes de aprobación)
  - **Programadas** ← Aquí encontrarás sesiones aceptadas
  - **Completadas** (historial)

### Paso 3: Localiza la sesión
En la pestaña "Programadas", verás tarjetas como esta:

```
┌─────────────────────────────────────────┐
│ Matemáticas                       ✅    │
│ 28/10/2024                              │
│                                          │
│ Estudiante: Juan Pérez                  │
│ Hora: 14:00 - 15:00                    │
│ Ubicación: Google Meet                 │
│                                          │
│ [Completar] [Cancelar]                 │
└─────────────────────────────────────────┘
```

### Paso 4: Haz clic en "Completar"
- Busca el botón **"Completar"** (color azul)
- Haz clic en él

### Paso 5: Confirma la acción
- Verás un mensaje de carga: "Completando sesión..."
- Luego aparecerá: "✅ Sesión completada correctamente"
- La sesión se moverá automáticamente a la pestaña "Completadas"

---

## 🔄 Flujo de Estados de una Sesión

```
SOLICITUD (pending)
    ↓
[Aceptar] o [Rechazar]
    ↓
PROGRAMADA (accepted)
    ↓
[Completar] o [Cancelar]
    ↓
COMPLETADA (completed) → El estudiante puede pagar
```

---

## 💡 Importante

**¿Por qué marcar como completada?**
- Permite al estudiante realizar el pago
- La sesión aparece en el historial de pagos
- Se genera un registro de earnings para el tutor

**¿Quién puede marcar como completada?**
- Solo el TUTOR puede hacer esto
- No el estudiante

**¿Cuándo aparecerá el pago?**
- Después de marcar como completada
- La sesión aparecerá en **Pago.html** (estudiante)
- El estudiante verá un botón "Pagar con Stripe"

---

## 🔗 URLs Relacionadas

| Rol | URL | Descripción |
|-----|-----|-------------|
| **Tutor** | `http://localhost:8000/HTML/Secciones_tutores.html` | Gestionar sesiones (completar, aceptar, rechazar) |
| **Estudiante** | `http://localhost:8000/HTML/Secciones.html` | Ver sesiones y calificar |
| **Pago Estudiante** | `http://localhost:8000/HTML/Pago.html` | Pagar sesiones completadas |
| **Ganancias Tutor** | `http://localhost:8000/HTML/Pago_tutor.html` | Ver ganancias y retiros |

---

## 🛠️ Código Técnico (para referencia)

### Backend
```javascript
// Endpoint: PUT /api/sessions/:id/complete
// Solo tutores autenticados pueden usar esto
// Cambia el estado de 'accepted' a 'completed'
// Permite que el estudiante vea la sesión en Pago.html
```

### Frontend
```javascript
// Función en Secciones_tutores.html
async function completeSession(sessionId) {
    try {
        showLoading('Completando sesión...');
        await sessionService.completeSession(sessionId);  // Llamada al backend
        showMessage('Sesión completada correctamente', 'success');
        await loadSessions();  // Recarga la lista
    } catch (error) {
        showMessage('Error al completar sesión', 'error');
    }
}
```

### Service (JS/sessionService.js)
```javascript
completeSession: async function(sessionId) {
    const response = await apiService.put(
        `${API_BASE_URL}/sessions/${sessionId}/complete`,
        {}
    );
    return response;
}
```

---

## ✅ Checklist

- [ ] Estoy logueado como TUTOR
- [ ] Entré a la página "Secciones de Tutoría"
- [ ] Estoy en la pestaña "Programadas"
- [ ] Veo la sesión que quiero completar
- [ ] Hago clic en el botón "Completar"
- [ ] Veo el mensaje de éxito
- [ ] La sesión está ahora en "Completadas"
- [ ] El estudiante puede ver en Pago.html el pago pendiente
