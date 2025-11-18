# Script de Inicio Rápido - Schooling Platform
# Ejecuta este script para iniciar backend y frontend

Write-Host "==================================" -ForegroundColor Cyan
Write-Host "   Schooling Platform - Inicio   " -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan
Write-Host ""

# Verificar Node.js
Write-Host "Verificando Node.js..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    Write-Host "✓ Node.js instalado: $nodeVersion" -ForegroundColor Green
    
    # Advertir si es versión antigua
    if ($nodeVersion -match "v14") {
        Write-Host "⚠ ADVERTENCIA: Node.js v14 es muy antiguo" -ForegroundColor Yellow
        Write-Host "  Se recomienda Node.js v18 o superior" -ForegroundColor Yellow
        Write-Host "  Descarga: https://nodejs.org/" -ForegroundColor Yellow
        Write-Host ""
    }
} catch {
    Write-Host "✗ Node.js no está instalado" -ForegroundColor Red
    Write-Host "  Descarga: https://nodejs.org/" -ForegroundColor Red
    exit 1
}

# Verificar PostgreSQL
Write-Host "Verificando PostgreSQL..." -ForegroundColor Yellow
try {
    $pgVersion = psql --version
    Write-Host "✓ PostgreSQL instalado: $pgVersion" -ForegroundColor Green
} catch {
    Write-Host "⚠ PostgreSQL no encontrado en PATH" -ForegroundColor Yellow
    Write-Host "  Asegúrate de que PostgreSQL esté instalado y corriendo" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "==================================" -ForegroundColor Cyan
Write-Host ""

# Verificar si el backend existe
if (Test-Path ".\backend") {
    Write-Host "Iniciando Backend..." -ForegroundColor Yellow
    
    # Verificar si node_modules existe
    if (-not (Test-Path ".\backend\node_modules")) {
        Write-Host "Instalando dependencias del backend..." -ForegroundColor Yellow
        Set-Location backend
        npm install
        Set-Location ..
    }
    
    # Iniciar backend en nueva ventana
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD\backend'; Write-Host 'Iniciando Backend en http://localhost:5000' -ForegroundColor Green; npm run dev"
    Write-Host "✓ Backend iniciado en nueva ventana" -ForegroundColor Green
    Write-Host "  URL: http://localhost:5000" -ForegroundColor Cyan
} else {
    Write-Host "✗ Carpeta 'backend' no encontrada" -ForegroundColor Red
}

Write-Host ""

# Verificar si http-server está instalado globalmente
Write-Host "Verificando http-server..." -ForegroundColor Yellow
try {
    $httpServer = http-server --version 2>&1
    Write-Host "✓ http-server instalado" -ForegroundColor Green
} catch {
    Write-Host "⚠ http-server no encontrado" -ForegroundColor Yellow
    Write-Host "Instalando http-server globalmente..." -ForegroundColor Yellow
    npm install -g http-server
}

# Iniciar frontend
Write-Host ""
Write-Host "Iniciando Frontend..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD'; Write-Host 'Iniciando Frontend en http://localhost:8000' -ForegroundColor Green; http-server -p 8000"
Write-Host "✓ Frontend iniciado en nueva ventana" -ForegroundColor Green
Write-Host "  URL: http://localhost:8000" -ForegroundColor Cyan

Write-Host ""
Write-Host "==================================" -ForegroundColor Cyan
Write-Host "   Servidores Iniciados           " -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Backend:  http://localhost:5000" -ForegroundColor Green
Write-Host "Frontend: http://localhost:8000" -ForegroundColor Green
Write-Host ""
Write-Host "Páginas de prueba:" -ForegroundColor Yellow
Write-Host "- Login:    http://localhost:8000/HTML/Login.html" -ForegroundColor Cyan
Write-Host "- Registro: http://localhost:8000/HTML/Registro.html" -ForegroundColor Cyan
Write-Host ""
Write-Host "Documentación:" -ForegroundColor Yellow
Write-Host "- Ver INTEGRACION.md para guía completa" -ForegroundColor Cyan
Write-Host "- Ver CHECKLIST.md para lista de tareas" -ForegroundColor Cyan
Write-Host ""
Write-Host "Presiona cualquier tecla para salir..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
