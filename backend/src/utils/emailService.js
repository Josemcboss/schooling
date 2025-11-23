const sgMail = require('@sendgrid/mail');
const config = require('../config/environment');
const logger = require('./logger');

// Configurar SendGrid con la API key
sgMail.setApiKey(config.sendgrid.apiKey);

/**
 * Servicio de Email usando SendGrid
 * Maneja el envío de emails para verificación, reset de contraseña, notificaciones, etc.
 */

/**
 * Función base para enviar emails
 * @param {Object} options - Opciones del email
 * @param {string} options.to - Email del destinatario
 * @param {string} options.subject - Asunto del email
 * @param {string} options.text - Contenido en texto plano
 * @param {string} options.html - Contenido en HTML
 * @returns {Promise<boolean>} - true si se envió correctamente
 */
const sendEmail = async ({ to, subject, text, html }) => {
  try {
    const msg = {
      to,
      from: {
        email: config.sendgrid.fromEmail,
        name: config.sendgrid.fromName || 'Schooling Platform'
      },
      subject,
      text,
      html: html || text
    };

    await sgMail.send(msg);
    logger.info(`Email enviado exitosamente a ${to}: ${subject}`);
    return true;
  } catch (error) {
    logger.error(`Error al enviar email a ${to}:`, error);
    
    if (error.response) {
      logger.error('SendGrid Error:', error.response.body);
    }
    
    return false;
  }
};

/**
 * Enviar email de verificación de cuenta
 * @param {string} email - Email del usuario
 * @param {string} firstName - Nombre del usuario
 * @param {string} verificationToken - Token de verificación
 * @returns {Promise<boolean>}
 */
const sendVerificationEmail = async (email, firstName, verificationToken) => {
  const verificationUrl = `${config.frontendUrl}/verify-email/${verificationToken}`;
  
  const subject = '✅ Verifica tu cuenta de Schooling';
  
  const text = `
Hola ${firstName},

¡Bienvenido a Schooling! 🎓

Para completar tu registro, por favor verifica tu dirección de email haciendo clic en el siguiente enlace:

${verificationUrl}

Este enlace es válido por 24 horas.

Si no creaste esta cuenta, puedes ignorar este email.

Saludos,
El equipo de Schooling
  `.trim();

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; margin-top: 20px; font-size: 12px; color: #666; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎓 Bienvenido a Schooling</h1>
        </div>
        <div class="content">
          <h2>Hola ${firstName},</h2>
          <p>¡Gracias por registrarte en Schooling! Estamos emocionados de tenerte con nosotros.</p>
          <p>Para comenzar a usar tu cuenta, necesitamos verificar tu dirección de email. Por favor haz clic en el botón de abajo:</p>
          <center>
            <a href="${verificationUrl}" class="button">✅ Verificar Email</a>
          </center>
          <p>O copia y pega este enlace en tu navegador:</p>
          <p style="word-break: break-all; color: #667eea;">${verificationUrl}</p>
          <p><strong>Este enlace es válido por 24 horas.</strong></p>
          <p>Si no creaste esta cuenta, puedes ignorar este email de forma segura.</p>
          <hr>
          <p>Saludos,<br><strong>El equipo de Schooling</strong></p>
        </div>
        <div class="footer">
          <p>© ${new Date().getFullYear()} Schooling. Todos los derechos reservados.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return await sendEmail({ to: email, subject, text, html });
};

/**
 * Enviar email de recuperación de contraseña
 * @param {string} email - Email del usuario
 * @param {string} firstName - Nombre del usuario
 * @param {string} resetToken - Token de reseteo
 * @returns {Promise<boolean>}
 */
const sendPasswordResetEmail = async (email, firstName, resetToken) => {
  const resetUrl = `${config.frontendUrl}/reset-password/${resetToken}`;
  
  const subject = '🔐 Recuperación de contraseña - Schooling';
  
  const text = `
Hola ${firstName},

Recibimos una solicitud para restablecer tu contraseña de Schooling.

Para crear una nueva contraseña, haz clic en el siguiente enlace:

${resetUrl}

Este enlace es válido por 1 hora.

Si no solicitaste restablecer tu contraseña, ignora este email y tu contraseña permanecerá sin cambios.

Por seguridad, nunca compartas este enlace con nadie.

Saludos,
El equipo de Schooling
  `.trim();

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; padding: 12px 30px; background: #f5576c; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .warning { background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; }
        .footer { text-align: center; margin-top: 20px; font-size: 12px; color: #666; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🔐 Recuperación de Contraseña</h1>
        </div>
        <div class="content">
          <h2>Hola ${firstName},</h2>
          <p>Recibimos una solicitud para restablecer la contraseña de tu cuenta de Schooling.</p>
          <p>Haz clic en el botón de abajo para crear una nueva contraseña:</p>
          <center>
            <a href="${resetUrl}" class="button">🔐 Restablecer Contraseña</a>
          </center>
          <p>O copia y pega este enlace en tu navegador:</p>
          <p style="word-break: break-all; color: #f5576c;">${resetUrl}</p>
          <div class="warning">
            <strong>⏰ Este enlace expira en 1 hora.</strong>
          </div>
          <p><strong>¿No solicitaste este cambio?</strong></p>
          <p>Si no fuiste tú quien solicitó restablecer la contraseña, ignora este email. Tu contraseña permanecerá sin cambios y tu cuenta estará segura.</p>
          <p><em>Por seguridad, nunca compartas este enlace con nadie.</em></p>
          <hr>
          <p>Saludos,<br><strong>El equipo de Schooling</strong></p>
        </div>
        <div class="footer">
          <p>© ${new Date().getFullYear()} Schooling. Todos los derechos reservados.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return await sendEmail({ to: email, subject, text, html });
};

/**
 * Enviar email de confirmación de cambio de contraseña
 * @param {string} email - Email del usuario
 * @param {string} firstName - Nombre del usuario
 * @returns {Promise<boolean>}
 */
const sendPasswordChangedEmail = async (email, firstName) => {
  const subject = '✅ Tu contraseña ha sido cambiada - Schooling';
  
  const text = `
Hola ${firstName},

Tu contraseña de Schooling ha sido cambiada exitosamente.

Fecha y hora: ${new Date().toLocaleString('es-ES', { timeZone: 'America/Mexico_City' })}

Si no realizaste este cambio, por favor contacta inmediatamente a nuestro equipo de soporte en support@schooling.com

Saludos,
El equipo de Schooling
  `.trim();

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .alert { background: #d1ecf1; border-left: 4px solid #0c5460; padding: 15px; margin: 20px 0; }
        .footer { text-align: center; margin-top: 20px; font-size: 12px; color: #666; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>✅ Contraseña Actualizada</h1>
        </div>
        <div class="content">
          <h2>Hola ${firstName},</h2>
          <p>Te confirmamos que tu contraseña de Schooling ha sido cambiada exitosamente.</p>
          <div class="alert">
            <strong>📅 Fecha y hora del cambio:</strong><br>
            ${new Date().toLocaleString('es-ES', { timeZone: 'America/Mexico_City' })}
          </div>
          <p><strong>¿No fuiste tú?</strong></p>
          <p>Si no realizaste este cambio, tu cuenta podría estar comprometida. Por favor:</p>
          <ul>
            <li>Contacta inmediatamente a nuestro equipo de soporte</li>
            <li>Email: <a href="mailto:support@schooling.com">support@schooling.com</a></li>
          </ul>
          <hr>
          <p>Saludos,<br><strong>El equipo de Schooling</strong></p>
        </div>
        <div class="footer">
          <p>© ${new Date().getFullYear()} Schooling. Todos los derechos reservados.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return await sendEmail({ to: email, subject, text, html });
};

/**
 * Enviar email de bienvenida después de verificar email
 * @param {string} email - Email del usuario
 * @param {string} firstName - Nombre del usuario
 * @param {string} role - Rol del usuario (student/tutor)
 * @returns {Promise<boolean>}
 */
const sendWelcomeEmail = async (email, firstName, role) => {
  const subject = '🎉 ¡Bienvenido a Schooling!';
  
  const roleText = role === 'tutor' ? 'tutor' : 'estudiante';
  const dashboardUrl = `${config.frontendUrl}/dashboard`;
  
  const text = `
Hola ${firstName},

¡Tu cuenta ha sido verificada exitosamente! 🎉

Ya puedes acceder a todas las funcionalidades de Schooling como ${roleText}.

Comienza explorando tu dashboard: ${dashboardUrl}

${role === 'tutor' ? 
  'Como tutor, puedes:\n- Crear tu perfil profesional\n- Configurar tus horarios\n- Publicar tus servicios\n- Conectar con estudiantes' :
  'Como estudiante, puedes:\n- Buscar tutores expertos\n- Agendar sesiones\n- Hacer seguimiento a tus clases\n- Revisar tus asignaciones'
}

¿Necesitas ayuda? Visita nuestro centro de ayuda o escríbenos a support@schooling.com

¡Estamos aquí para apoyarte en tu camino educativo!

Saludos,
El equipo de Schooling
  `.trim();

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .features { background: white; padding: 20px; margin: 20px 0; border-radius: 5px; }
        .footer { text-align: center; margin-top: 20px; font-size: 12px; color: #666; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎉 ¡Bienvenido a Schooling!</h1>
        </div>
        <div class="content">
          <h2>Hola ${firstName},</h2>
          <p>¡Tu cuenta ha sido verificada exitosamente! Ya eres parte de la comunidad Schooling. 🎓</p>
          <center>
            <a href="${dashboardUrl}" class="button">🚀 Ir a mi Dashboard</a>
          </center>
          <div class="features">
            <h3>Como ${roleText}, puedes:</h3>
            <ul>
              ${role === 'tutor' ? `
                <li>📝 Crear tu perfil profesional</li>
                <li>📅 Configurar tus horarios de disponibilidad</li>
                <li>💼 Publicar tus servicios y especialidades</li>
                <li>👥 Conectar con estudiantes que necesitan tu ayuda</li>
                <li>💰 Gestionar tus pagos y ganancias</li>
              ` : `
                <li>🔍 Buscar tutores expertos en cualquier materia</li>
                <li>📅 Agendar sesiones según tu disponibilidad</li>
                <li>📚 Hacer seguimiento a tus clases y progreso</li>
                <li>📝 Revisar y entregar tus asignaciones</li>
                <li>⭐ Calificar tus experiencias con tutores</li>
              `}
            </ul>
          </div>
          <p><strong>¿Necesitas ayuda?</strong></p>
          <p>Visita nuestro <a href="${config.frontendUrl}/help">centro de ayuda</a> o escríbenos a <a href="mailto:support@schooling.com">support@schooling.com</a></p>
          <p>¡Estamos aquí para apoyarte en tu camino educativo! 🌟</p>
          <hr>
          <p>Saludos,<br><strong>El equipo de Schooling</strong></p>
        </div>
        <div class="footer">
          <p>© ${new Date().getFullYear()} Schooling. Todos los derechos reservados.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return await sendEmail({ to: email, subject, text, html });
};

/**
 * Enviar email de finalización de sesión
 * @param {string} email - Email del destinatario
 * @param {string} name - Nombre del destinatario
 * @param {string} studentName - Nombre del estudiante
 * @param {string} sessionTopic - Tema de la sesión
 * @param {string} tutorName - Nombre del tutor
 * @returns {Promise<boolean>}
 */
const sendSessionCompletionEmail = async (email, name, studentName, sessionTopic, tutorName) => {
  const subject = '✅ Sesión de tutoría completada';
  
  const text = `
Hola ${name},

La sesión de tutoría de ${studentName} sobre "${sessionTopic}" con el tutor ${tutorName} ha sido completada exitosamente.

Puedes ver los detalles y el reporte en tu panel de control.

Saludos,
El equipo de Schooling
  `.trim();

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; margin-top: 20px; font-size: 12px; color: #666; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>✅ Sesión Completada</h1>
        </div>
        <div class="content">
          <h2>Hola ${name},</h2>
          <p>Te informamos que la sesión de tutoría de <strong>${studentName}</strong> ha finalizado.</p>
          <div style="background: white; padding: 15px; border-radius: 5px; margin: 15px 0;">
            <p><strong>Tema:</strong> ${sessionTopic}</p>
            <p><strong>Tutor:</strong> ${tutorName}</p>
          </div>
          <p>Puedes ver los detalles completos y el reporte de la sesión en tu panel de control.</p>
          <center>
            <a href="${config.frontendUrl}/HTML/Main_Parent.html" class="button">Ver Reporte</a>
          </center>
          <hr>
          <p>Saludos,<br><strong>El equipo de Schooling</strong></p>
        </div>
        <div class="footer">
          <p>© ${new Date().getFullYear()} Schooling. Todos los derechos reservados.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return await sendEmail({ to: email, subject, text, html });
};

module.exports = {
  sendEmail,
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendPasswordChangedEmail,
  sendWelcomeEmail,
  sendSessionCompletionEmail
};
