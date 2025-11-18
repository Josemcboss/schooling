# 📘 GUÍA: Cómo Completar una Sesión (Para Tutores)

## Ciclo de Vida de una Sesión

Las sesiones tienen este flujo **obligatorio**:

```
1️⃣ SOLICITUD (scheduled)
   ↓ [Botón: Aceptar]
2️⃣ PROGRAMADA (confirmed)
   ↓ [Botón: Iniciar Sesión] ⭐ PASO IMPORTANTE
3️⃣ EN PROGRESO (in-progress)
   ↓ [Botón: Completar Sesión]
4️⃣ COMPLETADA (completed)
   ↓ [Botón: Calificar]
5️⃣ CALIFICADA (completed + rating)
```

## ❌ ERROR: "Solo se pueden completar sesiones en progreso"

### Causa
Estás intentando hacer click en "Completar Sesión" cuando la sesión está en estado `PROGRAMADA` (confirmed).

### Solución - 3 Pasos

#### Paso 1: Aceptar Solicitud
```
Sección: "Solicitudes Pendientes"
- Ver sesión con botón "Aceptar"
- Click en "Aceptar"
- ✅ La sesión aparece en "Sesiones Aceptadas"
```

#### Paso 2: Iniciar Sesión ⭐ (ESTO FALTABA)
```
Sección: "Sesiones Aceptadas"
- Ver sesión con botón azul "Iniciar Sesión"
- Click en "Iniciar Sesión"
- ✅ El estado cambia a "EN PROGRESO"
- ✅ El botón cambia a "Completar Sesión"
```

#### Paso 3: Completar Sesión
```
Sección: "Sesiones Aceptadas"
- Ver sesión con botón verde "Completar Sesión"
- Click en "Completar Sesión"
- ✅ La sesión aparece en "Sesiones Completadas"
```

---

## 🎯 Botones por Estado

| Estado | Botones | Acción |
|--------|---------|--------|
| **Solicitud** (scheduled) | Aceptar / Rechazar | Aceptar = confirmed |
| **Programada** (confirmed) | ▶️ Iniciar Sesión / Cancelar | Iniciar = in-progress |
| **En Progreso** (in-progress) | ✅ Completar Sesión / Cancelar | Completar = completed |
| **Completada** (completed) | ⭐ Calificar | Calificar = completed |

---

## ✅ Checklist: Completar una Sesión

```
□ Ver solicitud de sesión
□ Hacer click en "Aceptar"
□ Esperar a que confirme
□ Ver sesión en "Aceptadas"
□ Hacer click en "Iniciar Sesión" (botón azul)
□ Esperar a que inicie
□ Ver botón "Completar Sesión" (botón verde)
□ Hacer click en "Completar Sesión"
□ ✅ ¡Sesión completada!
```

---

## 🔧 Troubleshooting

### Problema: El botón "Iniciar Sesión" no aparece

**Solución:**
1. Recarga la página (F5)
2. Asegúrate de que la sesión esté en "Aceptadas"
3. Si sigue sin aparecer, reporta el error

### Problema: El botón "Completar" está deshabilitado

**Solución:**
1. Primero haz click en "Iniciar Sesión"
2. El botón debería cambiar a "Completar Sesión"
3. Luego sí podrás completarla

### Problema: Error "Solo se pueden completar sesiones en progreso"

**Solución:**
1. Mira esta guía en **Paso 2**
2. Asegúrate de hacer click en "Iniciar Sesión" **primero**
3. Luego recién haz click en "Completar Sesión"

---

## 📱 Interfaz Visual

### Sesiones Aceptadas - Estado PROGRAMADA

```
┌─────────────────────────────┐
│ Matemáticas              [PROGRAMADA]
│ Juan García - Presencial
│ Jueves, 31 de octubre, 2024
│ 15:00 - 16:00
│ 
│ [▶️ INICIAR SESIÓN] [❌ Cancelar]
└─────────────────────────────┘
```

### Sesiones Aceptadas - Estado EN PROGRESO

```
┌─────────────────────────────┐
│ Matemáticas              [EN PROGRESO]
│ Juan García - Presencial
│ Jueves, 31 de octubre, 2024
│ 15:00 - 16:00
│ 
│ [✅ COMPLETAR SESIÓN] [❌ Cancelar]
└─────────────────────────────┘
```

---

## 💡 Tips

- **Iniciar = play_arrow** (▶️) = Sesión empieza ahora
- **Completar = check_circle** (✅) = Sesión terminó
- **Cada paso es obligatorio** → No puedes saltar del programada directamente a completada
- **La página se refresca automáticamente** después de cada acción

---

## 🆘 Si Sigue Sin Funcionar

1. Abre DevTools (F12)
2. Ve a la pestaña **Console**
3. Busca mensajes de error rojos
4. Copia el error y reporta

**Ejemplo de error útil:**
```
❌ Error starting session: Error: La sesión debe estar confirmada...
```

---

**Última actualización:** 29 de Octubre de 2025  
**Versión:** 2.0 (Mejorada con Iniciar Sesión)
