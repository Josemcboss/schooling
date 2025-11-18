# Error Handling & CORS Guide - Schooling Platform

## Table of Contents
1. [Error Handling](#error-handling)
2. [CORS Configuration](#cors-configuration)
3. [Common Errors](#common-errors)
4. [Recovery Strategies](#recovery-strategies)
5. [Debugging Tips](#debugging-tips)

---

## Error Handling

### Overview

Error handling in Schooling involves catching, processing, and displaying errors appropriately to the user. Every API call can fail for various reasons, and a robust application must handle these gracefully.

### Error Response Format

All API errors follow a consistent format:

```json
{
  "success": false,
  "message": "Descriptive error message for users",
  "code": "ERROR_CODE",
  "details": {
    "field": "fieldName",
    "issue": "Additional technical details"
  }
}
```

### HTTP Status Codes

| Code | Name | Usage | Recovery |
|------|------|-------|----------|
| 400 | Bad Request | Invalid input, missing required fields | Fix the request, validate input |
| 401 | Unauthorized | Missing or invalid authentication token | Refresh token or re-login |
| 403 | Forbidden | Authenticated but lacks permission | Show error, check user role |
| 404 | Not Found | Resource doesn't exist | Reload data, check ID |
| 409 | Conflict | Resource already exists (e.g., email taken) | Use different value |
| 422 | Unprocessable Entity | Validation error on server side | Review error details, fix input |
| 429 | Too Many Requests | Rate limit exceeded | Implement backoff, show message |
| 500 | Server Error | Internal server error | Retry after delay, contact support |

### Basic Error Handling Pattern

```javascript
// Basic try-catch pattern
async function fetchData(endpoint) {
  try {
    const response = await fetch(endpoint, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
      }
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Unknown error occurred');
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching data:', error);
    // Show user-friendly message
    showErrorMessage(error.message);
    throw error;
  }
}
```

### Advanced Error Handling with Retry Logic

```javascript
// Retry mechanism for transient failures
async function fetchWithRetry(endpoint, options = {}, retries = 3, delay = 1000) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const response = await fetch(endpoint, {
        ...options,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('accessToken')}`,
          ...options.headers
        }
      });

      if (!response.ok) {
        // Don't retry on client errors (4xx)
        if (response.status >= 400 && response.status < 500) {
          const error = await response.json();
          throw new Error(error.message);
        }
        
        // Retry on server errors (5xx)
        if (attempt === retries) {
          throw new Error(`Server error: ${response.status}`);
        }
        
        console.warn(`Attempt ${attempt} failed, retrying in ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }

      return await response.json();
    } catch (error) {
      if (attempt === retries) throw error;
      
      console.warn(`Attempt ${attempt} error: ${error.message}`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
}

// Usage
async function loadSessions() {
  try {
    const data = await fetchWithRetry('/api/sessions');
    renderSessions(data);
  } catch (error) {
    showErrorMessage('Could not load sessions. Please try again later.');
  }
}
```

### Token Refresh Pattern

```javascript
let isRefreshing = false;
let refreshSubscribers = [];

// Queue failed requests during refresh
function subscribeTokenRefresh(callback) {
  refreshSubscribers.push(callback);
}

function onRefreshed(token) {
  refreshSubscribers.forEach(callback => callback(token));
  refreshSubscribers = [];
}

// Refresh token
async function refreshAccessToken() {
  if (isRefreshing) {
    return new Promise(resolve => {
      subscribeTokenRefresh(token => resolve(token));
    });
  }

  isRefreshing = true;

  try {
    const refreshToken = localStorage.getItem('refreshToken');
    const response = await fetch('/api/auth/refresh', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${refreshToken}`
      }
    });

    if (!response.ok) throw new Error('Token refresh failed');

    const { token } = await response.json();
    localStorage.setItem('accessToken', token);
    
    onRefreshed(token);
    return token;
  } catch (error) {
    console.error('Token refresh failed:', error);
    // Redirect to login
    window.location.href = '/HTML/auth-example.html';
    throw error;
  } finally {
    isRefreshing = false;
  }
}

// Wrapper for API calls with automatic token refresh
async function apiCall(endpoint, options = {}) {
  let response = await fetch(endpoint, {
    ...options,
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('accessToken')}`,
      ...options.headers
    }
  });

  // If unauthorized, try to refresh token
  if (response.status === 401) {
    const newToken = await refreshAccessToken();
    
    // Retry with new token
    response = await fetch(endpoint, {
      ...options,
      headers: {
        'Authorization': `Bearer ${newToken}`,
        ...options.headers
      }
    });
  }

  if (!response.ok) {
    const error = await response.json();
    const err = new Error(error.message);
    err.status = response.status;
    err.code = error.code;
    throw err;
  }

  return await response.json();
}
```

### Global Error Handler

```javascript
// Centralized error handler
class ErrorHandler {
  static handle(error) {
    if (error instanceof TypeError) {
      // Network error
      this.showMessage('Network error. Please check your connection.');
    } else if (error.status === 401) {
      this.showMessage('Your session has expired. Please log in again.');
      window.location.href = '/HTML/auth-example.html';
    } else if (error.status === 403) {
      this.showMessage('You do not have permission to perform this action.');
    } else if (error.status === 429) {
      this.showMessage('Too many requests. Please wait a moment.');
    } else if (error.status === 500) {
      this.showMessage('Server error. Please try again later.');
    } else {
      this.showMessage(error.message || 'An error occurred');
    }

    console.error('Error:', error);
  }

  static showMessage(message) {
    const messageEl = document.getElementById('message');
    if (messageEl) {
      messageEl.textContent = message;
      messageEl.className = 'message error show';
      setTimeout(() => {
        messageEl.classList.remove('show');
      }, 5000);
    }
  }
}

// Use in your code
try {
  const data = await apiCall('/api/sessions');
} catch (error) {
  ErrorHandler.handle(error);
}
```

### Form Validation Before API Call

```javascript
// Validate form data
function validateForm(formData) {
  const errors = {};

  if (!formData.email) {
    errors.email = 'Email is required';
  } else if (!isValidEmail(formData.email)) {
    errors.email = 'Invalid email format';
  }

  if (!formData.password) {
    errors.password = 'Password is required';
  } else if (formData.password.length < 6) {
    errors.password = 'Password must be at least 6 characters';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Usage in form submission
document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const formData = {
    email: document.getElementById('email').value,
    password: document.getElementById('password').value
  };

  // Validate first
  const validation = validateForm(formData);
  if (!validation.isValid) {
    Object.entries(validation.errors).forEach(([field, message]) => {
      showFieldError(field, message);
    });
    return;
  }

  // Then call API
  try {
    const result = await apiCall('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });

    localStorage.setItem('accessToken', result.token);
    window.location.href = '/HTML/dashboard.html';
  } catch (error) {
    ErrorHandler.handle(error);
  }
});
```

---

## CORS Configuration

### What is CORS?

CORS (Cross-Origin Resource Sharing) is a security mechanism that controls which domains can access your API. Without proper CORS configuration, browsers block requests between different origins (domains, ports, or protocols).

**Origin** = Protocol + Domain + Port
- `http://localhost:8000` ✓ Different origin
- `http://localhost:5000` ✓ Different origin
- `https://yourdomain.com` ✓ Different origin

### CORS in Schooling Backend

The backend is configured with CORS in `backend/index.js`:

```javascript
const corsOptions = {
  origin: ['http://localhost:8000', 'http://127.0.0.1:8000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  maxAge: 3600
};

app.use(cors(corsOptions));
```

### Handling CORS Errors

#### Browser Console Error

```
Access to XMLHttpRequest at 'http://localhost:5000/api/sessions' 
from origin 'http://localhost:8000' has been blocked by CORS policy
```

#### Solution Checklist

1. **Verify domain is whitelisted**
   ```javascript
   // In backend/index.js
   const corsOptions = {
     origin: ['http://localhost:8000', 'YOUR_PRODUCTION_DOMAIN']
   };
   ```

2. **Include credentials in fetch requests**
   ```javascript
   // ❌ Wrong
   fetch('http://localhost:5000/api/sessions');

   // ✅ Correct
   fetch('http://localhost:5000/api/sessions', {
     credentials: 'include',
     headers: {
       'Authorization': `Bearer ${token}`
     }
   });
   ```

3. **Check HTTP headers**
   ```javascript
   // Verify response headers in browser DevTools > Network tab
   Access-Control-Allow-Origin: http://localhost:8000
   Access-Control-Allow-Credentials: true
   Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE
   ```

### Production CORS Configuration

```javascript
// backend/index.js - Production setup
const corsOptions = {
  origin: process.env.CORS_ORIGINS?.split(',') || [
    'https://yourdomain.com',
    'https://www.yourdomain.com',
    'https://app.yourdomain.com'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  maxAge: 86400 // 24 hours
};

// .env file
CORS_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
```

### CORS Preflight Request

For certain requests (POST, PUT, PATCH, DELETE or custom headers), browsers send an OPTIONS request first:

```
OPTIONS /api/sessions HTTP/1.1
Access-Control-Request-Method: POST
Access-Control-Request-Headers: Content-Type, Authorization
```

The server responds with allowed methods and headers:

```
200 OK
Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE
Access-Control-Allow-Headers: Content-Type, Authorization
```

---

## Common Errors

### 1. 401 Unauthorized

**Cause:** Missing or invalid authentication token

**Error Message:**
```
{
  "success": false,
  "message": "Invalid token or token expired",
  "code": "AUTH_001"
}
```

**Solution:**
```javascript
async function handleUnauthorized() {
  // Try to refresh token
  try {
    const newToken = await refreshAccessToken();
    // Retry request with new token
    return retryRequest();
  } catch (error) {
    // Redirect to login
    window.location.href = '/HTML/auth-example.html';
  }
}
```

### 2. 403 Forbidden

**Cause:** User lacks permission for this action

**Error Message:**
```
{
  "success": false,
  "message": "Only tutors can create assignments",
  "code": "AUTH_002"
}
```

**Solution:**
```javascript
// Check user role before showing UI
if (currentUser.role === 'tutor') {
  document.getElementById('createAssignmentBtn').style.display = 'block';
} else {
  document.getElementById('createAssignmentBtn').style.display = 'none';
}
```

### 3. 400 Bad Request

**Cause:** Invalid input or missing required fields

**Error Message:**
```
{
  "success": false,
  "message": "Validation failed",
  "code": "VAL_001",
  "details": {
    "email": "Invalid email format",
    "password": "Password must be at least 6 characters"
  }
}
```

**Solution:**
```javascript
try {
  await apiCall('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(userData)
  });
} catch (error) {
  if (error.code === 'VAL_001') {
    // Display field-specific errors
    Object.entries(error.details).forEach(([field, message]) => {
      showFieldError(field, message);
    });
  }
}
```

### 4. 409 Conflict

**Cause:** Resource already exists (e.g., email already registered)

**Error Message:**
```
{
  "success": false,
  "message": "Email already registered",
  "code": "CONFLICT_001"
}
```

**Solution:**
```javascript
try {
  await registerUser(userData);
} catch (error) {
  if (error.code === 'CONFLICT_001') {
    showMessage('This email is already registered. Please use a different email.');
  }
}
```

### 5. 429 Too Many Requests

**Cause:** Rate limit exceeded

**Error Message:**
```
{
  "success": false,
  "message": "Too many requests, please try again later",
  "code": "RATE_LIMIT"
}
```

**Solution:**
```javascript
// Implement exponential backoff
async function fetchWithBackoff(endpoint, options = {}, attempt = 1) {
  try {
    return await apiCall(endpoint, options);
  } catch (error) {
    if (error.status === 429 && attempt < 3) {
      const delay = Math.pow(2, attempt) * 1000; // 2s, 4s, 8s
      await new Promise(resolve => setTimeout(resolve, delay));
      return fetchWithBackoff(endpoint, options, attempt + 1);
    }
    throw error;
  }
}
```

### 6. 500 Server Error

**Cause:** Internal server error

**Error Message:**
```
{
  "success": false,
  "message": "Internal server error",
  "code": "SERVER_ERROR"
}
```

**Solution:**
```javascript
try {
  await apiCall(endpoint, options);
} catch (error) {
  if (error.status === 500) {
    showMessage('Server error. Our team has been notified. Please try again later.');
    logErrorToMonitoring(error); // Send to error tracking service
  }
}
```

---

## Recovery Strategies

### Automatic Retry with Exponential Backoff

```javascript
class APIClient {
  static async request(endpoint, options = {}) {
    return this.requestWithRetry(endpoint, options, 0);
  }

  static async requestWithRetry(endpoint, options = {}, attempt = 0) {
    const MAX_RETRIES = 3;
    const RETRY_DELAYS = [1000, 2000, 4000]; // 1s, 2s, 4s

    try {
      const response = await fetch(endpoint, {
        ...options,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('accessToken')}`,
          ...options.headers
        }
      });

      if (!response.ok) {
        const error = await response.json();
        
        // Don't retry on client errors
        if (response.status >= 400 && response.status < 500) {
          throw error;
        }

        // Retry on server errors
        if (attempt < MAX_RETRIES) {
          const delay = RETRY_DELAYS[attempt];
          console.warn(`Retry ${attempt + 1}/${MAX_RETRIES} after ${delay}ms`);
          await new Promise(resolve => setTimeout(resolve, delay));
          return this.requestWithRetry(endpoint, options, attempt + 1);
        }

        throw error;
      }

      return await response.json();
    } catch (error) {
      if (attempt < MAX_RETRIES && error instanceof TypeError) {
        // Network error, retry
        const delay = RETRY_DELAYS[attempt];
        await new Promise(resolve => setTimeout(resolve, delay));
        return this.requestWithRetry(endpoint, options, attempt + 1);
      }

      throw error;
    }
  }
}
```

### Queue Failed Requests

```javascript
class RequestQueue {
  constructor() {
    this.queue = [];
    this.processing = false;
  }

  async add(request) {
    this.queue.push(request);
    if (!this.processing) {
      await this.process();
    }
  }

  async process() {
    this.processing = true;

    while (this.queue.length > 0) {
      const request = this.queue.shift();
      try {
        await request();
      } catch (error) {
        // Re-add to queue if failed
        this.queue.unshift(request);
        // Wait before retrying
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    }

    this.processing = false;
  }
}

// Usage
const queue = new RequestQueue();

// When offline or error, queue the request
queue.add(async () => {
  await apiCall('/api/sessions', {
    method: 'POST',
    body: JSON.stringify(sessionData)
  });
});
```

### Graceful Degradation

```javascript
// Show cached data while retrying
async function loadSessions() {
  try {
    const sessions = await apiCall('/api/sessions');
    sessionStorage.setItem('sessions', JSON.stringify(sessions));
    return sessions;
  } catch (error) {
    // Load from cache if available
    const cached = sessionStorage.getItem('sessions');
    if (cached) {
      showMessage('Showing cached data. Offline mode.');
      return JSON.parse(cached);
    }
    
    throw error;
  }
}
```

---

## Debugging Tips

### 1. Browser DevTools

**Network Tab:**
- Check request/response headers
- Verify CORS headers
- Look for failed requests
- Check response body for error details

**Console Tab:**
- View console logs and errors
- Test API calls manually
- Check localStorage/sessionStorage

### 2. Logging Strategy

```javascript
// Create a logger for debugging
class Logger {
  static log(level, message, data = {}) {
    const timestamp = new Date().toISOString();
    const logEntry = `[${timestamp}] ${level}: ${message}`;
    
    console.log(logEntry, data);
    
    // Store in indexedDB for long-term debugging
    if (level === 'error') {
      this.storeError(logEntry, data);
    }
  }

  static info(message, data) { this.log('INFO', message, data); }
  static warn(message, data) { this.log('WARN', message, data); }
  static error(message, data) { this.log('ERROR', message, data); }

  static storeError(message, data) {
    const errors = JSON.parse(localStorage.getItem('errors') || '[]');
    errors.push({ message, data, timestamp: new Date() });
    // Keep last 50 errors
    localStorage.setItem('errors', JSON.stringify(errors.slice(-50)));
  }
}

// Usage
try {
  const data = await apiCall('/api/sessions');
  Logger.info('Sessions loaded successfully', { count: data.length });
} catch (error) {
  Logger.error('Failed to load sessions', { error: error.message, status: error.status });
}
```

### 3. Network Throttling

Test your app with slow network:

**Chrome DevTools > Network Tab:**
1. Click "Throttling" dropdown
2. Select "Slow 3G" or "Offline"
3. Test your app's behavior
4. Verify loading states and error handling

### 4. Error Monitoring

```javascript
// Send errors to monitoring service (e.g., Sentry)
window.addEventListener('error', (event) => {
  if (typeof Sentry !== 'undefined') {
    Sentry.captureException(event.error);
  }
});

window.addEventListener('unhandledrejection', (event) => {
  if (typeof Sentry !== 'undefined') {
    Sentry.captureException(event.reason);
  }
});
```

### 5. Testing Error Scenarios

```javascript
// Simulate errors for testing
function simulateError(statusCode) {
  throw new Error(`Simulated error: ${statusCode}`);
}

// Test error handling
async function testErrorHandling() {
  try {
    throw { status: 401, message: 'Unauthorized' };
  } catch (error) {
    ErrorHandler.handle(error);
  }
}
```

---

## Summary

**Key Takeaways:**
- ✅ Always wrap API calls in try-catch blocks
- ✅ Implement automatic token refresh for 401 errors
- ✅ Use retry logic with exponential backoff for transient failures
- ✅ Validate user input before sending to API
- ✅ Display user-friendly error messages
- ✅ Log errors for debugging and monitoring
- ✅ Test error scenarios during development
- ✅ Configure CORS properly for your deployment

