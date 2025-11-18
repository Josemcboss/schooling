/**
 * Swagger UI Setup
 * Configura Swagger UI para mostrar la documentación interactiva
 */

const swaggerUi = require('swagger-ui-express');
const swaggerSpecs = require('../config/swagger');

/**
 * Middleware para servir Swagger UI
 */
const setupSwaggerUI = (app) => {
  // Servir Swagger UI en /api-docs
  app.use(
    '/api-docs',
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpecs, {
      swaggerOptions: {
        url: '/api-docs/swagger.json'
      },
      customCss: '.swagger-ui .topbar { display: none }',
      customSiteTitle: 'Schooling API Documentation'
    })
  );

  // Endpoint para obtener JSON de Swagger
  app.get('/api-docs/swagger.json', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swaggerSpecs);
  });

  // Redirigir /api/docs a /api-docs
  app.get('/api/docs', (req, res) => {
    res.redirect('/api-docs');
  });

  return app;
};

module.exports = setupSwaggerUI;
