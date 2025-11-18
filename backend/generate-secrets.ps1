# 🔐 Generar secretos seguros para JWT (Windows)
# Ejecutar: .\generate-secrets.ps1

Write-Host "🔐 Generando secretos seguros para JWT..." -ForegroundColor Green
Write-Host ""

# Función para generar valores aleatorios seguros
function Generate-SecureSecret {
    param([int]$length = 32)
    
    $bytes = New-Object byte[] $length
    $rng = [System.Security.Cryptography.RNGCryptoServiceProvider]::new()
    $rng.GetBytes($bytes)
    
    return [Convert]::ToBase64String($bytes)
}

# Generar JWT_SECRET
$jwt_secret = Generate-SecureSecret 32
Write-Host "JWT_SECRET=$jwt_secret"

# Generar JWT_REFRESH_SECRET
$jwt_refresh_secret = Generate-SecureSecret 32
Write-Host "JWT_REFRESH_SECRET=$jwt_refresh_secret"

Write-Host ""
Write-Host "✅ Secretos generados exitosamente" -ForegroundColor Green
Write-Host ""
Write-Host "📝 Agregar estos valores a tu archivo .env:" -ForegroundColor Yellow
Write-Host "   JWT_SECRET=$jwt_secret"
Write-Host "   JWT_REFRESH_SECRET=$jwt_refresh_secret"
Write-Host ""
Write-Host "⚠️  Guardar estos valores de forma segura" -ForegroundColor Red
Write-Host "    NO compartir en repositorio"
Write-Host "    NO compartir públicamente"
