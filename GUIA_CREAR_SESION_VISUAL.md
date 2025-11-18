# 🎬 Guía Visual: Cómo Crear una Sesión de Tutoría

## 🚀 Resumen Ultra-Rápido

```
1. Inicia sesión como ESTUDIANTE
2. Abre Main.html
3. Encuentra un tutor
4. Haz clic en "Agendar"
5. Llena el formulario
6. Confirma
¡Listo! ✅
```

---

## 📱 PASO 1: Abre el Dashboard

```
URL: http://localhost:8000/HTML/Main.html

Verás una página como esta:
┌─────────────────────────────────────────┐
│ 🎓 SCHOOLING - Dashboard                │
│                                          │
│ Buscar Tutores...      [🔍 Buscar]    │
│                                          │
│ ✅ Por Categoría:                      │
│ [Matemáticas] [Inglés] [Química]...    │
│                                          │
│ Tutores Disponibles:                    │
├─────────────────────────────────────────┤
│ 📷 Juan Gómez               ⭐ 4.90    │
│ Biología Celular                        │
│ RD$1000/hora                            │
│ [Agendar] [Ver Más]                    │
├─────────────────────────────────────────┤
│ 📷 María Pérez              ⭐ 4.85    │
│ Matemáticas                             │
│ RD$800/hora                             │
│ [Agendar] [Ver Más]                    │
├─────────────────────────────────────────┤
│ 📷 Angel Aquino             ⭐ 4.95    │
│ Inglés                                  │
│ RD$900/hora                             │
│ [Agendar] [Ver Más]                    │
└─────────────────────────────────────────┘
```

---

## 🔍 PASO 2: Busca un Tutor

### Opción A: Por categoría
- Haz clic en una categoría (ej: "Matemáticas")
- Se filtran los tutores de esa materia

### Opción B: Busca por nombre
- Usa el buscador en la parte superior
- Escribe el nombre del tutor

### Opción C: Desplázate
- Scrollea para ver todos los tutores disponibles

---

## 🔗 PASO 3: Haz Clic en "Agendar"

```
Verás una tarjeta del tutor:

┌────────────────────────────────┐
│ 📷                             │
│ Juan Gómez                     │
│ Biología Celular        ⭐4.90 │
│ RD$1000/hora                   │
│                                │
│ [Agendar] ← CLICK AQUÍ        │
│ [Ver Más]                      │
└────────────────────────────────┘

Serás redirigido al perfil del tutor
```

---

## 👤 PASO 4: Ve el Perfil del Tutor

```
URL: http://localhost:8000/HTML/perfil-juan-gómez.html

Verás su información completa:

┌─────────────────────────────────────────┐
│ 📷 Juan Gómez                           │
│ Biología Celular          ⭐ 4.90      │
│ Lunes 3:00 PM a 10:00 PM                │
│ RD$1000 x Hora                          │
│                                          │
│ ┌─────────────────────────────────┐    │
│ │ Datos Personales                 │    │
│ │ Ubicación: Santo Domingo         │    │
│ │ Contacto: Juan@tutor.com         │    │
│ └─────────────────────────────────┘    │
│                                          │
│ ┌─────────────────────────────────┐    │
│ │ Formación Académica              │    │
│ │ Ingeniería Química - 2016       │    │
│ │ Universidad Iberoamericana       │    │
│ └─────────────────────────────────┘    │
│                                          │
│ [Agendar] ← CLICK AQUÍ                 │
└─────────────────────────────────────────┘
```

---

## 📋 PASO 5: Llena el Formulario de Agendamiento

```
URL: http://localhost:8000/HTML/Agendar_tutoria.html

Formulario a completar:

┌─────────────────────────────────────────┐
│ 📅 Agendar Tutoría                      │
├─────────────────────────────────────────┤
│ Modalidad                               │
│ (⦿) Virtual    ( ) Presencial          │
│                                          │
│ Hora de Inicio                          │
│ [14:00 ▼]                               │
│                                          │
│ Hora de Cierre                          │
│ [15:00 ▼]  (Duración: 1 hora)          │
│                                          │
│ Asignatura                              │
│ [Biología ▼]                            │
│                                          │
│ Notas (opcional)                        │
│ [Ayuda con mitocondrias...]            │
│                                          │
│ Precio a pagar: RD$1000                │
│                                          │
│ [Confirmar] [Cancelar]                 │
└─────────────────────────────────────────┘
```

### 🔧 Detalles de cada campo:

| Campo | Ejemplo | Obligatorio |
|-------|---------|------------|
| **Modalidad** | Virtual | ✅ |
| **Hora Inicio** | 14:00 | ✅ |
| **Hora Fin** | 15:00 | ✅ |
| **Asignatura** | Biología | ✅ |
| **Notas** | Enfócate en... | ❌ |

---

## ✅ PASO 6: Confirma la Solicitud

1. **Revisa todos los datos**
2. **Haz clic en "Confirmar"**

```
┌──────────────────────────────────┐
│ ✅ Solicitud enviada exitosamente │
│                                   │
│ Tu solicitud fue enviada          │
│ El tutor la revisará pronto       │
│                                   │
│ [Ver mis sesiones]                │
└──────────────────────────────────┘
```

3. **Automáticamente te redirige a Secciones.html**

---

## 🎯 PASO 7: Verifica en "Mis Sesiones"

```
URL: http://localhost:8000/HTML/Secciones.html

Verás tu nueva solicitud:

┌─────────────────────────────────────────┐
│ Solicitudes de Sesión      [1]          │
├─────────────────────────────────────────┤
│ 📚 Biología Celular          ⏳ PENDIENTE│
│ Juan Gómez                              │
│ 28/10/2024 • 14:00 - 15:00            │
│                                         │
│ [Cancelar Solicitud]                   │
└─────────────────────────────────────────┘
```

---

## 🔄 ¿Qué Pasa Después?

### 📬 Estado: SOLICITUD ENVIADA ⏳

```
TÚ (Estudiante)
    ↓
✉️ Tu solicitud está en la bandeja del tutor
    ↓
TUTOR (En Secciones_tutores.html)
    ↓
Recibe notificación de nueva solicitud
    ↓
Abre "Solicitudes" y ve tu solicitud
    ↓
[Aceptar] o [Rechazar]
    ↓
```

### ✅ Si el Tutor ACEPTA:

```
TÚ (Secciones.html)
    ↓
Tu solicitud se mueve a "Programadas"
    ↓
📅 Aparece en el calendario
    ↓
💰 Se muestra el precio (RD$1000)
    ↓
📞 Ves el enlace de Google Meet
    ↓
Recalendas el día y hora de la sesión
    ↓
```

### ❌ Si el Tutor RECHAZA:

```
TÚ (Secciones.html)
    ↓
Tu solicitud desaparece
    ↓
Recibes notificación
    ↓
Puedes agendar con otro tutor
    ↓
```

---

## 💳 Cuando la Sesión se Completa

```
TUTOR (en Secciones_tutores.html)
    ↓
Marca sesión como [Completar]
    ↓
TÚ (en Secciones.html)
    ↓
Sesión se mueve a "Completadas"
    ↓
Puedes calificar la sesión ⭐
    ↓
TÚ (en Pago.html)
    ↓
Ves un botón "Pagar con Stripe"
    ↓
Pagas RD$1000 (o el monto acordado)
    ↓
TUTOR (en Pago_tutor.html)
    ↓
Recibe RD$1000 como ganancia
    ↓
```

---

## 🌐 Todas las URLs que Necesitas

| Paso | URL | Descripción |
|------|-----|-------------|
| 1 | http://localhost:8000/HTML/Main.html | Dashboard - Ver tutores |
| 2 | http://localhost:8000/HTML/perfil-juan-gómez.html | Perfil del tutor |
| 3 | http://localhost:8000/HTML/Agendar_tutoria.html | Formulario de agendamiento |
| 4 | http://localhost:8000/HTML/Secciones.html | Mis sesiones |
| 5 | http://localhost:8000/HTML/Pago.html | Pagar sesiones |

---

## ⚠️ Problemas Comunes

### ❌ "No veo el botón Agendar"
- **Solución**: Debes estar logueado como ESTUDIANTE
- Verifica que estés en Main.html
- Si aún no ves tutores, espera a que cargue la página

### ❌ "Se redirige pero no carga el formulario"
- **Solución**: La página Agendar_tutoria.html puede estar desactualizada
- Intenta con URL directa: http://localhost:8000/HTML/Agendar_tutoria.html

### ❌ "Confirmar no funciona"
- **Solución**: 
  - Asegúrate de llenar todos los campos requeridos
  - Revisa la consola (F12) por errores
  - Verifica que el backend esté corriendo en puerto 5000

### ❌ "La solicitud no aparece en Secciones.html"
- **Solución**: 
  - Recarga la página (F5)
  - Verifica que hayas iniciado sesión
  - Espera 2-3 segundos a que cargue desde el backend

---

## ✅ Checklist Completo

- [ ] Estoy logueado como ESTUDIANTE (testuser@test.com)
- [ ] Abro Main.html en http://localhost:8000/HTML/Main.html
- [ ] Veo la lista de tutores
- [ ] Hago clic en "Agendar" en una tarjeta de tutor
- [ ] Se abre el perfil del tutor
- [ ] Hago clic en "Agendar" en el perfil
- [ ] Se abre el formulario
- [ ] Lleno Modalidad (Virtual/Presencial)
- [ ] Lleno Hora Inicio (ej: 14:00)
- [ ] Lleno Hora Fin (ej: 15:00)
- [ ] Lleno Asignatura
- [ ] Veo el precio calculado
- [ ] Hago clic en "Confirmar"
- [ ] Veo mensaje de éxito
- [ ] Se abre Secciones.html
- [ ] La sesión aparece en "Solicitudes"
- [ ] Cambio a tutor y acepto en Secciones_tutores.html
- [ ] La sesión se mueve a "Programadas"

---

## 🎓 Resumen del Flujo Completo

```
┌────────────────────────────────────────────────┐
│ 1. ESTUDIANTE: Abre Main.html                  │
│    ↓                                            │
│ 2. Busca y selecciona un tutor                 │
│    ↓                                            │
│ 3. Haz clic en "Agendar"                       │
│    ↓                                            │
│ 4. Llena el formulario de agendamiento         │
│    ↓                                            │
│ 5. Confirma la solicitud                       │
│    ↓                                            │
│ 6. TUTOR: Recibe notificación                  │
│    ↓                                            │
│ 7. TUTOR: Acepta o rechaza                     │
│    ↓                                            │
│ 8. ESTUDIANTE: Ve sesión programada            │
│    ↓                                            │
│ 9. TUTOR: Completa la sesión                   │
│    ↓                                            │
│ 10. ESTUDIANTE: Paga con Stripe                │
│    ↓                                            │
│ 11. TUTOR: Recibe ganancia                     │
└────────────────────────────────────────────────┘
```

