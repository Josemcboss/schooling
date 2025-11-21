# Sistema de Modo Oscuro - Schooling

## ✅ Implementado

El sistema de modo oscuro ha sido implementado con las siguientes características:

### Archivos Creados

1. **`/CSS/theme.css`** - Variables CSS y estilos para modo claro/oscuro
   - Define variables CSS personalizadas (custom properties) para colores
   - Modo claro (predeterminado) y modo oscuro (`[data-theme="dark"]`)
   - Estilos para todos los componentes de Bootstrap y elementos personalizados
   - Transiciones suaves entre temas

2. **`/JS/themeService.js`** - Servicio para gestionar el tema
   - Toggle entre modo claro y oscuro
   - Persistencia en localStorage
   - Detecta preferencia del sistema operativo
   - Crea botones de toggle automáticamente
   - API para listeners de cambios de tema

### Páginas Actualizadas

Las siguientes páginas ya tienen el modo oscuro implementado:

- ✅ `Main.html` (Dashboard Estudiante)
- ✅ `Main_tuto.html` (Dashboard Tutor)
- ✅ `Perfil.html` (Perfil Estudiante)
- ✅ `Perfil_Tuto.html` (Perfil Tutor)
- ✅ `Secciones.html` (Secciones Estudiante)
- ✅ `Pago.html` (Pagos Estudiante)
- ✅ `Login.html` (Inicio de Sesión)
- ✅ `Registro.html` (Registro)

### Uso

El tema se cambia automáticamente mediante un botón en la esquina superior derecha de cada página. El tema seleccionado se guarda en localStorage y persiste entre sesiones.

## 📋 Pendiente de Implementar

Para agregar el modo oscuro a otras páginas HTML, sigue estos pasos:

### 1. Agregar CSS de Tema

En el `<head>` de la página, después de Bootstrap CSS y antes de otros CSS:

```html
<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0-alpha3/dist/css/bootstrap.min.css" rel="stylesheet">
<link href="/CSS/theme.css" rel="stylesheet">
<link href="/CSS/[TU_CSS_ESPECIFICO].css" rel="stylesheet">
```

### 2. Agregar Script de Tema

En el `<head>`, después de `config.js` y antes de otros scripts:

```html
<script src="/JS/config.js"></script>
<script src="/JS/themeService.js"></script>
<script src="/JS/apiService.js"></script>
```

### 3. Agregar Contenedor para el Botón

En el `<body>`, en la ubicación donde quieras el botón (típicamente en el navbar o header):

```html
<!-- Para posición fija en esquina superior derecha -->
<div style="position: fixed; top: 20px; right: 20px; z-index: 1000;" id="theme-toggle-container"></div>

<!-- O dentro del navbar/header existente -->
<div id="theme-toggle-container"></div>
```

### 4. Inicializar el Toggle

Al final del `<body>`, antes de `</body>`:

```html
<script>
    document.addEventListener('DOMContentLoaded', () => {
        if (window.themeService) {
            themeService.initThemeToggle('#theme-toggle-container', {
                className: 'btn btn-outline-secondary btn-sm',
                showIcon: true,
                showText: false
            });
        }
    });
</script>
```

### Opciones del Toggle

```javascript
themeService.initThemeToggle('#theme-toggle-container', {
    className: 'btn btn-outline-primary',  // Clases CSS del botón
    showIcon: true,                         // Mostrar emoji ☀️/🌙
    showText: true,                         // Mostrar texto "Modo Oscuro"/"Modo Claro"
    type: 'button'                          // 'button' o 'dropdown'
});
```

## 🎨 Personalización de Estilos

### Variables CSS Disponibles

El archivo `/CSS/theme.css` define variables que puedes usar en tus CSS personalizados:

```css
/* Colores principales */
--primary-color
--primary-hover
--secondary-color
--accent-color
--danger-color
--warning-color

/* Backgrounds */
--bg-primary       /* Fondo principal (blanco/negro) */
--bg-secondary     /* Fondo secundario (gris claro/oscuro) */
--bg-tertiary      /* Fondo terciario */

/* Textos */
--text-primary     /* Texto principal */
--text-secondary   /* Texto secundario */
--text-muted       /* Texto apagado */

/* Borders */
--border-color
--border-light
--border-dark

/* Cards y componentes */
--card-bg
--card-border
--input-bg
--input-border
--input-focus-border

/* Sombras */
--shadow-sm
--shadow-md
--shadow-lg
```

### Ejemplo de Uso en CSS Personalizado

```css
/* En tus archivos CSS personalizados */
.mi-elemento {
    background-color: var(--bg-primary);
    color: var(--text-primary);
    border: 1px solid var(--border-color);
    box-shadow: var(--shadow-sm);
}

.mi-card {
    background-color: var(--card-bg);
    border-color: var(--card-border);
}

.mi-input {
    background-color: var(--input-bg);
    color: var(--text-primary);
    border-color: var(--input-border);
}

.mi-input:focus {
    border-color: var(--input-focus-border);
}
```

### Estilos Específicos para Modo Oscuro

Si necesitas estilos que solo apliquen en modo oscuro:

```css
/* Solo en modo oscuro */
[data-theme="dark"] .mi-elemento-especial {
    background-color: #1a1d23;
    color: #e4e6eb;
}

/* Solo en modo claro */
:root .mi-elemento-especial {
    background-color: #ffffff;
    color: #212529;
}
```

## 🔧 API del ThemeService

### Métodos Disponibles

```javascript
// Obtener tema actual
const currentTheme = themeService.getTheme(); // 'light' o 'dark'

// Cambiar tema
themeService.toggleTheme(); // Alterna entre light y dark
themeService.setTheme('dark'); // Establece tema específico

// Verificar tema
if (themeService.isDark()) {
    console.log('Modo oscuro activo');
}

// Escuchar cambios de tema
themeService.addListener((newTheme) => {
    console.log('Tema cambiado a:', newTheme);
    // Actualizar elementos personalizados
});

// Crear botón personalizado
const button = themeService.createThemeToggleButton({
    id: 'mi-toggle',
    className: 'btn btn-primary',
    showIcon: true,
    showText: true,
    position: 'fixed-top-right'
});
document.body.appendChild(button);

// Crear dropdown
const dropdown = themeService.createThemeDropdown({
    id: 'theme-dropdown',
    className: 'dropdown',
    buttonClass: 'btn btn-outline-primary dropdown-toggle'
});
navbar.appendChild(dropdown);
```

## 📱 Páginas Pendientes

Las siguientes páginas aún necesitan implementar el modo oscuro:

### Principales
- [ ] `Secciones_tutores.html`
- [ ] `Pago_tutor.html`
- [ ] `Asignacion_Tuto.html`
- [ ] `Asignaciones.html` (si no está hecho)
- [ ] `Agendar_tutoria.html`
- [ ] `Admin_Reportes.html`
- [ ] `Reportar_Usuario.html`
- [ ] `Ver_solicitudes.html`
- [ ] `Calificar_Sesion.html`

### Edición de Perfiles
- [ ] `Edit_perfil_Estudiante.html`
- [ ] `Edit_Perfil_Tutor.html`
- [ ] `Editar_perfil.html`
- [ ] `Crea_Perfil.html`

### Asignaciones y Cuentas
- [ ] `Crea_asig.html`
- [ ] `Entrega_Asignaciones.html`
- [ ] `Agregar_Cuen.html`
- [ ] `Agregar_tarjeta.html`

### Otros
- [ ] `Terminos.html`
- [ ] `Ver_Calificaciones.html`

### Páginas de Ejemplo/Testing
- [ ] `auth-example.html`
- [ ] `chat-example.html`
- [ ] `assignments-example.html`
- [ ] `notifications-example.html`
- [ ] `socketio-guide.html`

## 🎯 Prioridades

1. **Alta prioridad**: Páginas usadas frecuentemente
   - Secciones_tutores.html
   - Pago_tutor.html
   - Asignacion_Tuto.html
   - Admin_Reportes.html

2. **Media prioridad**: Páginas de configuración
   - Edit_perfil_*.html
   - Agregar_Cuen.html
   - Agregar_tarjeta.html

3. **Baja prioridad**: Páginas de ejemplo/testing
   - *-example.html
   - socketio-guide.html

## 🐛 Solución de Problemas

### El botón no aparece
- Verifica que `theme.css` y `themeService.js` estén incluidos
- Asegúrate que el contenedor con id existe en el HTML
- Revisa la consola del navegador por errores

### Los colores no cambian
- Verifica que `theme.css` esté cargado antes que tus CSS personalizados
- Usa las variables CSS en lugar de colores hardcodeados
- Limpia la caché del navegador

### El tema no persiste
- Verifica que localStorage esté habilitado
- Revisa que CONFIG.STORAGE_KEYS.THEME esté definido en config.js

### Elementos personalizados no cambian
- Usa variables CSS de `theme.css` en lugar de colores fijos
- Añade transiciones para cambios suaves:
```css
.mi-elemento {
    transition: background-color 0.3s ease, color 0.3s ease;
}
```

## 📚 Recursos

- [MDN - CSS Custom Properties](https://developer.mozilla.org/en-US/docs/Web/CSS/--*)
- [MDN - prefers-color-scheme](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-color-scheme)
- [Web.dev - Dark Mode](https://web.dev/prefers-color-scheme/)
