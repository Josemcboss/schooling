/**
 * Email and Password Validation Utilities
 * ======================================
 * Provides comprehensive validation for user input with security checks
 * Prevents invalid data from entering the system
 */

const validator = require('validator');
const logger = require('../config/logger');

/**
 * Validates email format and checks for suspicious patterns
 * @param {string} email - Email to validate
 * @returns {object} { isValid: boolean, error: string|null }
 */
function validateEmail(email) {
  if (!email || typeof email !== 'string') {
    return {
      isValid: false,
      error: 'El email es requerido y debe ser texto'
    };
  }

  const trimmedEmail = email.trim().toLowerCase();

  // Check length
  if (trimmedEmail.length > 254) {
    return {
      isValid: false,
      error: 'El email es demasiado largo'
    };
  }

  // Use validator library for format check
  if (!validator.isEmail(trimmedEmail)) {
    return {
      isValid: false,
      error: 'El formato del email no es válido'
    };
  }

  // Check for suspicious patterns
  const suspiciousPatterns = [
    /test@/i,
    /admin@/i,
    /fake/i,
    /\d{10,}@/,  // Too many consecutive digits
  ];

  for (const pattern of suspiciousPatterns) {
    if (pattern.test(trimmedEmail)) {
      logger.warn(`Suspicious email pattern detected: ${trimmedEmail}`);
      // Note: We log it but don't reject (might be legitimate)
    }
  }

  return {
    isValid: true,
    error: null
  };
}

/**
 * Validates password strength
 * Requirements:
 * - Minimum 8 characters
 * - At least one uppercase letter
 * - At least one lowercase letter
 * - At least one number
 * - At least one special character (!@#$%^&*)
 * @param {string} password - Password to validate
 * @returns {object} { isValid: boolean, error: string|null, strength: string }
 */
function validatePassword(password) {
  if (!password || typeof password !== 'string') {
    return {
      isValid: false,
      error: 'La contraseña es requerida',
      strength: 'none'
    };
  }

  // Minimum length check
  if (password.length < 8) {
    return {
      isValid: false,
      error: 'La contraseña debe tener al menos 8 caracteres',
      strength: 'weak'
    };
  }

  // Maximum length check (prevent DoS)
  if (password.length > 128) {
    return {
      isValid: false,
      error: 'La contraseña es demasiado larga',
      strength: 'none'
    };
  }

  // Check required character types
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumbers = /\d/.test(password);
  const hasSpecialChar = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);

  // Count how many requirements are met
  const requirementsMet = [hasUpperCase, hasLowerCase, hasNumbers, hasSpecialChar]
    .filter(Boolean).length;

  // Determine strength
  let strength = 'weak';
  if (requirementsMet >= 3) strength = 'medium';
  if (requirementsMet === 4 && password.length >= 12) strength = 'strong';

  // All requirements must be met for validation to pass
  if (requirementsMet < 4) {
    const missing = [];
    if (!hasUpperCase) missing.push('mayúscula');
    if (!hasLowerCase) missing.push('minúscula');
    if (!hasNumbers) missing.push('número');
    if (!hasSpecialChar) missing.push('carácter especial');

    return {
      isValid: false,
      error: `La contraseña debe contener: ${missing.join(', ')}`,
      strength
    };
  }

  // Check for common weak patterns
  const commonPatterns = [
    /123456/,
    /password/i,
    /qwerty/i,
    /abc123/i,
    /111111/,
    /000000/,
  ];

  for (const pattern of commonPatterns) {
    if (pattern.test(password)) {
      logger.warn(`Weak password pattern detected`);
      return {
        isValid: false,
        error: 'La contraseña contiene patrones comunes, elige una más segura',
        strength: 'weak'
      };
    }
  }

  return {
    isValid: true,
    error: null,
    strength
  };
}

/**
 * Validates username/name format
 * @param {string} name - Name to validate
 * @param {number} minLength - Minimum length (default: 2)
 * @param {number} maxLength - Maximum length (default: 50)
 * @returns {object} { isValid: boolean, error: string|null }
 */
function validateName(name, minLength = 2, maxLength = 50) {
  if (!name || typeof name !== 'string') {
    return {
      isValid: false,
      error: 'El nombre es requerido'
    };
  }

  const trimmedName = name.trim();

  // Length validation
  if (trimmedName.length < minLength) {
    return {
      isValid: false,
      error: `El nombre debe tener al menos ${minLength} caracteres`
    };
  }

  if (trimmedName.length > maxLength) {
    return {
      isValid: false,
      error: `El nombre no debe exceder ${maxLength} caracteres`
    };
  }

  // Allow letters, numbers, spaces, hyphens, and common accents
  if (!/^[a-zA-Z0-9\s\-áéíóúñ]+$/i.test(trimmedName)) {
    return {
      isValid: false,
      error: 'El nombre contiene caracteres no permitidos'
    };
  }

  return {
    isValid: true,
    error: null
  };
}

/**
 * Validates phone number (optional validation)
 * Accepts basic phone number formats
 * @param {string} phone - Phone number to validate
 * @returns {object} { isValid: boolean, error: string|null }
 */
function validatePhone(phone) {
  if (!phone || typeof phone !== 'string') {
    return {
      isValid: false,
      error: 'El teléfono es requerido'
    };
  }

  // Remove common formatting characters
  const cleanedPhone = phone.replace(/[\s\-\(\)\.]/g, '');

  // Check if it's mostly digits
  if (!/^\+?\d{8,15}$/.test(cleanedPhone)) {
    return {
      isValid: false,
      error: 'El teléfono debe contener entre 8 y 15 dígitos'
    };
  }

  return {
    isValid: true,
    error: null
  };
}

/**
 * Validates all registration fields together
 * @param {object} data - Registration data
 * @returns {object} { isValid: boolean, errors: object }
 */
function validateRegistration(data) {
  const errors = {};

  // Validate email
  const emailValidation = validateEmail(data.email);
  if (!emailValidation.isValid) {
    errors.email = emailValidation.error;
  }

  // Validate password
  const passwordValidation = validatePassword(data.password);
  if (!passwordValidation.isValid) {
    errors.password = passwordValidation.error;
  }

  // Validate name if provided
  if (data.name) {
    const nameValidation = validateName(data.name);
    if (!nameValidation.isValid) {
      errors.name = nameValidation.error;
    }
  }

  // Validate phone if provided
  if (data.phone) {
    const phoneValidation = validatePhone(data.phone);
    if (!phoneValidation.isValid) {
      errors.phone = phoneValidation.error;
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

/**
 * Sanitizes user input to prevent injection attacks
 * @param {string} input - Input to sanitize
 * @returns {string} Sanitized input
 */
function sanitizeInput(input) {
  if (typeof input !== 'string') {
    return input;
  }

  // Remove leading/trailing whitespace
  let sanitized = input.trim();

  // Escape HTML special characters
  sanitized = sanitized
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');

  // Remove null bytes
  sanitized = sanitized.replace(/\0/g, '');

  return sanitized;
}

module.exports = {
  validateEmail,
  validatePassword,
  validateName,
  validatePhone,
  validateRegistration,
  sanitizeInput
};
