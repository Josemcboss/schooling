#!/bin/bash
# 🔐 Generar secretos seguros para JWT
# Ejecutar: bash generate-secrets.sh

echo "🔐 Generando secretos seguros para JWT..."
echo ""

# Generar JWT_SECRET
JWT_SECRET=$(openssl rand -hex 32)
echo "JWT_SECRET=$JWT_SECRET"

# Generar JWT_REFRESH_SECRET
JWT_REFRESH_SECRET=$(openssl rand -hex 32)
echo "JWT_REFRESH_SECRET=$JWT_REFRESH_SECRET"

echo ""
echo "✅ Secretos generados exitosamente"
echo ""
echo "📝 Agregar estos valores a tu archivo .env:"
echo "   JWT_SECRET=$JWT_SECRET"
echo "   JWT_REFRESH_SECRET=$JWT_REFRESH_SECRET"
echo ""
echo "⚠️  Guardar estos valores de forma segura"
echo "    NO compartir en repositorio"
echo "    NO compartir públicamente"
