/**
 * Swagger Configuration
 * Documentación OpenAPI para todos los endpoints
 */

const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Schooling API',
      version: '1.0.0',
      description: 'API completa del sistema de tutoría en línea Schooling',
      contact: {
        name: 'Schooling Team',
        email: 'support@schooling.com'
      },
      license: {
        name: 'MIT'
      }
    },
    servers: [
      {
        url: 'http://localhost:5000',
        description: 'Development server'
      },
      {
        url: 'https://api.schooling.com',
        description: 'Production server'
      }
    ],
    tags: [
      { name: 'Auth', description: 'Autenticación y gestión de usuarios' },
      { name: 'Users', description: 'Gestión de usuarios' },
      { name: 'Tutors', description: 'Gestión de tutores' },
      { name: 'Students', description: 'Gestión de estudiantes' },
      { name: 'Sessions', description: 'Sesiones de tutoría' },
      { name: 'Payments', description: 'Pagos y transacciones' },
      { name: 'Messages', description: 'Mensajería' },
      { name: 'Chat', description: 'Chat en tiempo real' },
      { name: 'Assignments', description: 'Asignaciones y tareas' },
      { name: 'Notifications', description: 'Notificaciones' },
      { name: 'Ratings', description: 'Calificaciones y reseñas' },
      { name: 'Reports', description: 'Reportes y denuncias' },
      { name: 'Admin', description: 'Administración del sistema' }
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      },
      schemas: {
        // ===== NOTIFICATION SCHEMAS =====
        Notification: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
              description: 'Identificador único de la notificación'
            },
            userId: {
              type: 'string',
              format: 'uuid',
              description: 'ID del usuario que recibe la notificación'
            },
            type: {
              type: 'string',
              enum: ['session', 'payment', 'message', 'assignment', 'rating', 'report', 'reminder', 'system', 'promotion', 'alert'],
              description: 'Tipo de notificación'
            },
            title: {
              type: 'string',
              maxLength: 200,
              description: 'Título de la notificación'
            },
            message: {
              type: 'string',
              description: 'Mensaje detallado'
            },
            data: {
              type: 'object',
              description: 'Datos adicionales en formato JSON'
            },
            deliveryMethods: {
              type: 'array',
              items: {
                type: 'string',
                enum: ['system', 'email', 'push']
              },
              description: 'Canales de entrega'
            },
            isRead: {
              type: 'boolean',
              description: 'Indica si ha sido leída'
            },
            readAt: {
              type: 'string',
              format: 'date-time',
              nullable: true,
              description: 'Fecha de lectura'
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Fecha de creación'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Fecha de última actualización'
            }
          },
          required: ['id', 'userId', 'type', 'title', 'message']
        },

        NotificationList: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean'
            },
            data: {
              type: 'array',
              items: {
                $ref: '#/components/schemas/Notification'
              }
            },
            total: {
              type: 'integer'
            },
            page: {
              type: 'integer'
            },
            pages: {
              type: 'integer'
            }
          }
        },

        UnreadCount: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean'
            },
            data: {
              type: 'object',
              properties: {
                unreadCount: {
                  type: 'integer'
                }
              }
            }
          }
        },

        NotificationStats: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean'
            },
            data: {
              type: 'object',
              properties: {
                total: {
                  type: 'integer'
                },
                unread: {
                  type: 'integer'
                },
                byType: {
                  type: 'object',
                  additionalProperties: {
                    type: 'integer'
                  }
                }
              }
            }
          }
        },

        Error: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false
            },
            message: {
              type: 'string',
              description: 'Mensaje de error'
            },
            code: {
              type: 'string',
              description: 'Código de error para debugging'
            }
          }
        }
      }
    },
    security: [
      {
        BearerAuth: []
      }
    ]
  },
  apis: [
    './src/routes/notificationRoutes.js',
    './src/routes/authRoutes.js',
    './src/routes/sessionRoutes.js',
    './src/routes/paymentRoutes.js',
    './src/routes/assignmentRoutes.js',
    './src/routes/chatRoutes.js',
    './src/routes/ratingRoutes.js',
    './src/routes/reportRoutes.js',
    './src/routes/tutorRoutes.js',
    './src/routes/studentRoutes.js',
    './src/routes/messageRoutes.js',
    './src/routes/userRoutes.js',
    './src/routes/adminRoutes.js'
  ]
};

const specs = swaggerJsdoc(options);

module.exports = specs;
