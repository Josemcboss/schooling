/**
 * Jest Setup
 * Configuración global para tests
 */

// Aumentar timeout para tests de integración
jest.setTimeout(10000);

// Mock de logger para tests
jest.mock('./src/utils/logger', () => ({
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  debug: jest.fn()
}));

// Limpiar todas las mocks después de cada test
afterEach(() => {
  jest.clearAllMocks();
});

// Manejar rechazo de promesas no capturadas
process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Rejection:', reason);
});
