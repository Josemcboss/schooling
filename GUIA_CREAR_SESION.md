# 📅 Guía: Cómo Crear una Sesión de Tutoría

## 🎯 Resumen Rápido

Para crear una sesión de tutoría, debes:
1. Ir al **Dashboard** (Main.html)
2. Buscar un tutor en la lista
3. Hacer clic en el botón **"Agendar Sesión"** o similar
4. Llenar el formulario con los detalles
5. Confirmar la solicitud

---

## 📊 Flujo Completo de Creación de Sesión

```
ESTUDIANTE
    ↓
1. Ver lista de tutores (Main.html)
    ↓
2. Hacer clic en "Agendar" o buscar tutor
    ↓
3. Completar formulario:
   - Fecha y hora
   - Duración (minutos)
   - Modalidad (online/presencial)
   - Asignatura
   - Notas (opcional)
    ↓
4. Confirmar (crear solicitud con status "pending")
    ↓
TUTOR
    ↓
5. Recibe solicitud en Secciones_tutores.html
    ↓
6. Tutor acepta o rechaza
    ↓
ESTUDIANTE
    ↓
7. Recibe notificación
    ↓
8. Sesión aparece en Secciones.html con status "accepted"
```

---

## 🔧 Paso a Paso Detallado

### **Opción 1: Desde el Dashboard (Main.html)**

1. **Inicia sesión como ESTUDIANTE**
   - Email: testuser@test.com
   - Contraseña: Password123

2. **Abre Main.html**
   - URL: `http://localhost:8000/HTML/Main.html`

3. **Busca un tutor en la lista**
   - Verás tarjetas de tutores disponibles
   - Cada tarjeta muestra:
     - Nombre y foto
     - Calificación ⭐
     - Materia que enseña
     - Precio por hora

4. **Haz clic en el botón "Agendar" o "Solicitar Sesión"**
   - Esto te llevará a un formulario

5. **Completa el formulario:**

```
┌────────────────────────────────────────┐
│ Agendar Sesión con: [Tutor Name]      │
│                                         │
│ Fecha de Sesión                        │
│ [📅 28/10/2024]                        │
│                                         │
│ Hora de Inicio                         │
│ [🕐 14:00]                             │
│                                         │
│ Duración (en minutos)                  │
│ [60]                                   │
│                                         │
│ Modalidad                              │
│ (⦿) Online  ( ) Presencial            │
│                                         │
│ Google Meet Link (si es online)        │
│ [https://meet.google.com/...]         │
│                                         │
│ Asignatura                             │
│ [Matemáticas]                          │
│                                         │
│ Notas (opcional)                       │
│ [Ayuda con integrales]                 │
│                                         │
│ [Confirmar Solicitud] [Cancelar]      │
└────────────────────────────────────────┘
```

6. **Haz clic en "Confirmar Solicitud"**
   - Se envía al backend
   - La sesión se crea con status `pending`
   - Verás: ✅ "Solicitud enviada correctamente"

---

### **Opción 2: Directamente desde Secciones.html**

1. Abre `http://localhost:8000/HTML/Secciones.html`
2. Haz clic en el botón **"Nueva Sesión"** o **"Agendar Sesión"**
3. Selecciona el tutor
4. Completa el formulario igual que arriba

---

## 📝 Datos Requeridos en el Formulario

| Campo | Tipo | Obligatorio | Ejemplo |
|-------|------|-----------|---------|
| **Tutor** | Select | ✅ Sí | Dr. Juan Pérez |
| **Fecha** | Date | ✅ Sí | 28/10/2024 |
| **Hora Inicio** | Time | ✅ Sí | 14:00 |
| **Duración** | Number | ✅ Sí | 60 (minutos) |
| **Modalidad** | Radio | ✅ Sí | Online / Presencial |
| **Google Meet** | URL | ❌ No* | https://meet.google.com/... |
| **Ubicación** | Text | ❌ No* | Calle Principal 123 |
| **Asignatura** | Select | ✅ Sí | Matemáticas |
| **Notas** | TextArea | ❌ No | Necesito ayuda... |

*Requerido según la modalidad:
- Si es **Online**: Necesita Google Meet Link
- Si es **Presencial**: Necesita ubicación

---

## 🔄 Estados de la Sesión

```
1. PENDING (⏳ Pendiente)
   └─ La solicitud fue enviada, esperando respuesta del tutor
   
2. ACCEPTED (✅ Aceptada)
   └─ El tutor aceptó la solicitud
   └─ Aparece en calendario
   
3. REJECTED (❌ Rechazada)
   └─ El tutor rechazó la solicitud
   
4. COMPLETED (✅ Completada)
   └─ La sesión fue completada
   └─ Ahora el estudiante puede pagar
   
5. CANCELLED (🚫 Cancelada)
   └─ La sesión fue cancelada
```

---

## 💬 ¿Qué pasa después de crear la sesión?

### **Inmediatamente:**
- ✅ Se crea en la base de datos con status `pending`
- ✅ La sesión aparece en tu vista "Solicitudes" (Secciones.html)
- ✅ El tutor recibe una notificación

### **El tutor:**
- 👀 Ve la solicitud en "Solicitudes" (Secciones_tutores.html)
- ✅ Puede aceptar → pasa a "Programadas"
- ❌ Puede rechazar → desaparece

### **Si el tutor acepta:**
- 📅 Aparece en el calendario
- 🔔 Recibes notificación
- 💰 Se muestra el precio
- 📞 Puedes ver el enlace de Google Meet

### **Cuando se completa la sesión:**
- 1️⃣ El tutor marca como "Completar"
- 2️⃣ Aparece en Pago.html con un botón "Pagar con Stripe"
- 3️⃣ Pagas $50 (precio por defecto) o lo que haya acordado
- 4️⃣ El dinero va al tutor como ganancia

---

## 🔗 URLs Relacionadas

| Página | URL | Descripción |
|--------|-----|-------------|
| **Dashboard** | `http://localhost:8000/HTML/Main.html` | Ver tutores y crear sesiones |
| **Mis Sesiones** | `http://localhost:8000/HTML/Secciones.html` | Ver mis solicitudes |
| **Pagos** | `http://localhost:8000/HTML/Pago.html` | Pagar sesiones completadas |

---

## 🛠️ Código Técnico (para referencia)

### Backend - Endpoint para Crear Sesión

```javascript
// POST /api/sessions/create
// Headers: Authorization: Bearer {token}
// Body:
{
  "tutorId": "uuid-del-tutor",
  "scheduledStartTime": "2024-10-28T14:00:00Z",
  "duration": 60,          // minutos
  "subject": "Matemáticas",
  "modality": "online",    // online o presencial
  "notes": "Ayuda con integrales",
  "googleMeetLink": "https://meet.google.com/...",
  "location": "Calle Principal 123"
}

// Response:
{
  "success": true,
  "session": {
    "id": "session-uuid",
    "status": "pending",
    "createdAt": "2024-10-28T22:00:00Z"
  }
}
```

### Frontend - Crear Sesión (JavaScript)

```javascript
// En sessionService.js
createSession: async function(tutorId, data) {
  const response = await apiService.post(
    `${API_BASE_URL}/sessions/create`,
    {
      tutorId,
      scheduledStartTime: data.dateTime,
      duration: data.duration,
      subject: data.subject,
      modality: data.modality,
      notes: data.notes,
      googleMeetLink: data.googleMeetLink,
      location: data.location
    }
  );
  return response;
}

// En formulario:
async function submitSessionForm(e) {
  e.preventDefault();
  
  const formData = {
    tutorId: document.getElementById('tutorSelect').value,
    dateTime: document.getElementById('sessionDate').value + 'T' + 
              document.getElementById('startTime').value,
    duration: parseInt(document.getElementById('duration').value),
    subject: document.getElementById('subject').value,
    modality: document.querySelector('input[name="modality"]:checked').value,
    notes: document.getElementById('notes').value,
    googleMeetLink: document.getElementById('meetLink').value,
    location: document.getElementById('location').value
  };
  
  await sessionService.createSession(formData.tutorId, formData);
  showMessage('Solicitud enviada', 'success');
}
```

---

## ⚠️ Errores Comunes

### ❌ "El tutor no está disponible"
- El tutor desactivó su cuenta o no está disponible
- **Solución**: Elige otro tutor

### ❌ "La fecha debe ser futura"
- Intentaste crear una sesión en el pasado
- **Solución**: Elige una fecha/hora futura

### ❌ "Conflicto de horario"
- El tutor ya tiene una sesión en ese horario
- **Solución**: Elige otro horario

### ❌ "No se encontró el perfil de estudiante"
- Tu perfil de estudiante no está configurado
- **Solución**: Ve a tu perfil y completa los datos

---

## ✅ Checklist

- [ ] Estoy logueado como ESTUDIANTE
- [ ] Voy a Main.html o Secciones.html
- [ ] Veo el botón "Agendar" o "Nueva Sesión"
- [ ] Lleno todos los campos requeridos
- [ ] Hago clic en "Confirmar Solicitud"
- [ ] Veo el mensaje de éxito
- [ ] La sesión aparece en Secciones.html con status "Solicitud"
- [ ] El tutor recibe la notificación
- [ ] El tutor acepta en Secciones_tutores.html
- [ ] Veo en mi calendario que la sesión fue aceptada

---

## 🚀 Próximos Pasos

1. **Crea 2-3 sesiones de prueba**
2. **Loguéate como tutor y acepta las sesiones**
3. **Marca una como completada**
4. **Verifica que aparece en Pago.html**
5. **Prueba el pago con Stripe (tarjeta de prueba: 4242 4242 4242 4242)**

