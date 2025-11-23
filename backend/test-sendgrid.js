require('dotenv').config();
const sgMail = require('@sendgrid/mail');

console.log('🔧 Configuración de SendGrid:');
console.log('API Key:', process.env.SENDGRID_API_KEY ? '***' + process.env.SENDGRID_API_KEY.slice(-10) : '❌ NO CONFIGURADA');
console.log('From Email:', process.env.SENDGRID_FROM_EMAIL);
console.log('From Name:', process.env.SENDGRID_FROM_NAME);
console.log('');

if (!process.env.SENDGRID_API_KEY || process.env.SENDGRID_API_KEY.includes('your_sendgrid_api_key')) {
  console.log('❌ ERROR: Necesitas configurar una API Key válida de SendGrid');
  console.log('');
  console.log('📝 Pasos para obtener tu API Key:');
  console.log('1. Ve a https://app.sendgrid.com/');
  console.log('2. Inicia sesión o crea una cuenta gratuita');
  console.log('3. Ve a Settings → API Keys');
  console.log('4. Haz clic en "Create API Key"');
  console.log('5. Dale un nombre (ej: "Schooling Platform")');
  console.log('6. Selecciona "Full Access"');
  console.log('7. Copia la API Key y actualízala en el archivo .env');
  console.log('');
  console.log('⚠️  IMPORTANTE: La API Key solo se muestra una vez. Guárdala bien.');
  process.exit(1);
}

// Configurar SendGrid
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

async function testSendGrid() {
  try {
    console.log('📧 Enviando email de prueba...\n');
    
    // Solicitar email de destino
    const readline = require('readline').createInterface({
      input: process.stdin,
      output: process.stdout
    });
    
    readline.question('Ingresa tu email para recibir un correo de prueba: ', async (toEmail) => {
      readline.close();
      
      if (!toEmail || !toEmail.includes('@')) {
        console.log('❌ Email inválido');
        return;
      }
      
      const msg = {
        to: toEmail,
        from: {
          email: process.env.SENDGRID_FROM_EMAIL,
          name: process.env.SENDGRID_FROM_NAME
        },
        subject: '✅ Prueba de SendGrid - Schooling Platform',
        text: 'Si recibes este correo, SendGrid está configurado correctamente.',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h1 style="color: #4CAF50;">✅ ¡SendGrid Configurado!</h1>
            <p>Si estás leyendo este correo, significa que SendGrid está funcionando correctamente en tu aplicación Schooling Platform.</p>
            <hr style="border: 1px solid #eee; margin: 20px 0;">
            <p style="color: #666; font-size: 14px;">
              Este es un correo de prueba enviado desde tu servidor backend.
            </p>
            <p style="color: #666; font-size: 12px; margin-top: 30px;">
              <strong>Schooling Platform</strong><br>
              Sistema de gestión educativa
            </p>
          </div>
        `
      };
      
      try {
        await sgMail.send(msg);
        console.log(`\n✅ Email enviado exitosamente a: ${toEmail}`);
        console.log('\n💡 Revisa tu bandeja de entrada (y spam/promociones si no lo ves).');
      } catch (error) {
        console.error('\n❌ Error al enviar email:');
        if (error.response) {
          console.error('Status Code:', error.response.statusCode);
          console.error('Body:', error.response.body);
        } else {
          console.error(error.message);
        }
        
        if (error.response?.statusCode === 401) {
          console.log('\n⚠️  ERROR 401: API Key inválida o sin permisos');
          console.log('Verifica que la API Key en tu .env sea correcta.');
        }
      }
    });
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

testSendGrid();
