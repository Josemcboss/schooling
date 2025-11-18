# Frontend Integration Guide - Schooling Platform

## Quick Start

This guide helps you integrate the Schooling API into your frontend application. It includes real-world examples, best practices, and common patterns.

---

## 1. Project Structure

```
frontend/
├── index.html                 # Entry point
├── HTML/
│   ├── auth-example.html     # Login/Register implementation
│   ├── assignments-example.html # CRUD example
│   ├── chat-example.html     # Real-time chat
│   └── socketio-guide.html   # Socket.io documentation
├── CSS/
│   └── main.css              # Styles
├── JS/
│   ├── config.js             # API configuration
│   ├── apiService.js         # API wrapper
│   ├── authService.js        # Authentication helper
│   ├── socketService.js      # Socket.io wrapper
│   └── main.js               # Application logic
└── API_REFERENCE.md          # Complete API documentation
```

---

## 2. Core Services Setup

### 2.1 Config Service (`JS/config.js`)

Define your API configuration:

```javascript
// JS/config.js
const CONFIG = {
  API_URL: 'http://localhost:5000',
  WS_URL: 'http://localhost:5000',
  STORAGE_KEYS: {
    ACCESS_TOKEN: 'accessToken',
    REFRESH_TOKEN: 'refreshToken',
    USER: 'currentUser'
  },
  TIMEOUTS: {
    SHORT: 5000,      // 5 seconds
    MEDIUM: 15000,    // 15 seconds
    LONG: 30000       // 30 seconds
  }
};

// Export for use
window.CONFIG = CONFIG;
```

### 2.2 API Service (`JS/apiService.js`)

Wrapper for all API calls:

```javascript
// JS/apiService.js
class APIService {
  constructor(baseURL = CONFIG.API_URL) {
    this.baseURL = baseURL;
    this.timeout = CONFIG.TIMEOUTS.MEDIUM;
  }

  // Make authenticated request
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const token = localStorage.getItem(CONFIG.STORAGE_KEYS.ACCESS_TOKEN);

    const headers = {
      'Content-Type': 'application/json',
      ...options.headers
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await this._fetchWithTimeout(url, {
        ...options,
        headers
      }, this.timeout);

      return await this._handleResponse(response);
    } catch (error) {
      return this._handleError(error);
    }
  }

  // GET request
  get(endpoint) {
    return this.request(endpoint, { method: 'GET' });
  }

  // POST request
  post(endpoint, data) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  // PUT request
  put(endpoint, data) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  }

  // PATCH request
  patch(endpoint, data) {
    return this.request(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(data)
    });
  }

  // DELETE request
  delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  }

  // Upload file(s)
  async upload(endpoint, files) {
    const url = `${this.baseURL}${endpoint}`;
    const token = localStorage.getItem(CONFIG.STORAGE_KEYS.ACCESS_TOKEN);

    const formData = new FormData();
    
    if (Array.isArray(files)) {
      files.forEach(file => formData.append('files', file));
    } else {
      formData.append('file', files);
    }

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      return await this._handleResponse(response);
    } catch (error) {
      return this._handleError(error);
    }
  }

  // Internal methods
  _fetchWithTimeout(url, options, timeout) {
    return Promise.race([
      fetch(url, options),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Request timeout')), timeout)
      )
    ]);
  }

  async _handleResponse(response) {
    const data = await response.json();

    if (!response.ok) {
      // Handle 401 - try to refresh token
      if (response.status === 401) {
        const refreshed = await this._refreshToken();
        if (refreshed) {
          // Retry original request
          // Note: This is simplified, full implementation would retry
          throw new Error('Token refreshed, please retry');
        } else {
          // Redirect to login
          window.location.href = '/HTML/auth-example.html';
        }
      }

      const error = new Error(data.message || 'API Error');
      error.status = response.status;
      error.code = data.code;
      error.details = data.details;
      throw error;
    }

    return data;
  }

  _handleError(error) {
    console.error('API Error:', error);
    throw error;
  }

  async _refreshToken() {
    try {
      const refreshToken = localStorage.getItem(CONFIG.STORAGE_KEYS.REFRESH_TOKEN);
      const response = await fetch(`${this.baseURL}/api/auth/refresh`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${refreshToken}`
        }
      });

      if (response.ok) {
        const { token } = await response.json();
        localStorage.setItem(CONFIG.STORAGE_KEYS.ACCESS_TOKEN, token);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Token refresh failed:', error);
      return false;
    }
  }
}

const apiService = new APIService();
```

### 2.3 Auth Service (`JS/authService.js`)

Authentication helper:

```javascript
// JS/authService.js
class AuthService {
  login(userData, tokens) {
    localStorage.setItem(CONFIG.STORAGE_KEYS.ACCESS_TOKEN, tokens.token);
    localStorage.setItem(CONFIG.STORAGE_KEYS.REFRESH_TOKEN, tokens.refreshToken);
    localStorage.setItem(CONFIG.STORAGE_KEYS.USER, JSON.stringify(userData));
  }

  logout() {
    localStorage.removeItem(CONFIG.STORAGE_KEYS.ACCESS_TOKEN);
    localStorage.removeItem(CONFIG.STORAGE_KEYS.REFRESH_TOKEN);
    localStorage.removeItem(CONFIG.STORAGE_KEYS.USER);
  }

  getCurrentUser() {
    const user = localStorage.getItem(CONFIG.STORAGE_KEYS.USER);
    return user ? JSON.parse(user) : null;
  }

  isAuthenticated() {
    return !!localStorage.getItem(CONFIG.STORAGE_KEYS.ACCESS_TOKEN);
  }

  getAccessToken() {
    return localStorage.getItem(CONFIG.STORAGE_KEYS.ACCESS_TOKEN);
  }

  async register(firstName, lastName, email, password, role) {
    const response = await apiService.post('/api/auth/register', {
      firstName,
      lastName,
      email,
      password,
      role
    });

    this.login(response.data, response);
    return response.data;
  }

  async loginWithEmail(email, password) {
    const response = await apiService.post('/api/auth/login', {
      email,
      password
    });

    this.login(response.data, response);
    return response.data;
  }

  async logout() {
    this.logout();
    window.location.href = '/HTML/auth-example.html';
  }
}

const authService = new AuthService();
```

### 2.4 Socket Service (`JS/socketService.js`)

Real-time communication:

```javascript
// JS/socketService.js
class SocketService {
  constructor() {
    this.socket = null;
    this.listeners = new Map();
  }

  connect() {
    if (this.socket?.connected) return;

    const token = authService.getAccessToken();
    
    this.socket = io(CONFIG.WS_URL, {
      auth: { token },
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5
    });

    this.socket.on('connect', () => {
      console.log('✅ Connected to server');
      this._emit('connected');
    });

    this.socket.on('disconnect', () => {
      console.log('⚠️ Disconnected from server');
      this._emit('disconnected');
    });

    this.socket.on('connect_error', (error) => {
      console.error('❌ Connection error:', error);
      this._emit('error', error);
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
    }
  }

  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event).push(callback);

    // Also set up socket listener if not already done
    if (!this.socket?.hasListeners(event)) {
      this.socket?.on(event, (data) => {
        this._emit(event, data);
      });
    }
  }

  off(event, callback) {
    if (this.listeners.has(event)) {
      const callbacks = this.listeners.get(event);
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    }
  }

  emit(event, data) {
    if (this.socket?.connected) {
      this.socket.emit(event, data);
    } else {
      console.warn(`Cannot emit ${event}: Socket not connected`);
    }
  }

  _emit(event, data) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Error in ${event} listener:`, error);
        }
      });
    }
  }

  isConnected() {
    return this.socket?.connected ?? false;
  }
}

const socketService = new SocketService();
```

---

## 3. Common Patterns

### 3.1 Page Authentication Guard

```javascript
// Check authentication on page load
function initializeAuth() {
  if (!authService.isAuthenticated()) {
    window.location.href = '/HTML/auth-example.html';
    return false;
  }
  
  const user = authService.getCurrentUser();
  document.getElementById('userDisplay').textContent = 
    `${user.firstName} ${user.lastName}`;
  
  return true;
}

document.addEventListener('DOMContentLoaded', () => {
  if (initializeAuth()) {
    // Page is authenticated, load content
    loadPageContent();
  }
});
```

### 3.2 Load Data with Error Handling

```javascript
async function loadSessions() {
  const loadingEl = document.getElementById('loading');
  const contentEl = document.getElementById('content');

  loadingEl.style.display = 'block';

  try {
    const response = await apiService.get('/api/sessions');
    renderSessions(response.data);
  } catch (error) {
    showError(`Failed to load sessions: ${error.message}`);
  } finally {
    loadingEl.style.display = 'none';
  }
}
```

### 3.3 Form Submission with Validation

```javascript
document.getElementById('myForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const formData = new FormData(e.target);
  const data = Object.fromEntries(formData);

  // Validation
  const errors = validateData(data);
  if (Object.keys(errors).length > 0) {
    displayErrors(errors);
    return;
  }

  const submitBtn = e.target.querySelector('button[type="submit"]');
  const spinner = submitBtn.querySelector('.spinner');

  try {
    spinner.style.display = 'inline';
    const response = await apiService.post('/api/endpoint', data);
    
    showSuccess('Success!');
    e.target.reset();
    
    // Navigate or reload
    setTimeout(() => {
      window.location.reload();
    }, 1500);
  } catch (error) {
    showError(error.message);
  } finally {
    spinner.style.display = 'none';
  }
});

function validateData(data) {
  const errors = {};

  if (!data.email || !/^[^\s@]+@[^\s@]+$/.test(data.email)) {
    errors.email = 'Valid email required';
  }

  if (!data.password || data.password.length < 6) {
    errors.password = 'Password must be at least 6 characters';
  }

  return errors;
}
```

### 3.4 Real-time Chat Integration

```javascript
class ChatManager {
  constructor(conversationId) {
    this.conversationId = conversationId;
    this.setupSocketListeners();
  }

  setupSocketListeners() {
    socketService.on('receive-message', (data) => {
      if (data.conversationId === this.conversationId) {
        this.addMessageToUI(data);
      }
    });

    socketService.on('user-typing', (data) => {
      if (data.isTyping) {
        this.showTypingIndicator();
      } else {
        this.hideTypingIndicator();
      }
    });
  }

  sendMessage(content) {
    socketService.emit('send-message', {
      conversationId: this.conversationId,
      content: content
    });
  }

  addMessageToUI(message) {
    const html = `
      <div class="message ${message.senderId === authService.getCurrentUser().id ? 'sent' : 'received'}">
        <strong>${message.sender.firstName}:</strong> ${message.content}
      </div>
    `;
    document.getElementById('messages').insertAdjacentHTML('beforeend', html);
  }

  showTypingIndicator() {
    document.getElementById('typing').style.display = 'block';
  }

  hideTypingIndicator() {
    document.getElementById('typing').style.display = 'none';
  }
}

// Usage
const chat = new ChatManager(conversationId);

document.getElementById('sendBtn').addEventListener('click', () => {
  const message = document.getElementById('messageInput').value;
  chat.sendMessage(message);
  document.getElementById('messageInput').value = '';
});
```

---

## 4. Essential UI Components

### 4.1 Loading Spinner

```html
<div id="loading" class="loading" style="display: none;">
  <div class="spinner-border" role="status">
    <span class="visually-hidden">Loading...</span>
  </div>
</div>
```

```css
.loading {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 2rem;
}
```

### 4.2 Message Display

```html
<div id="message" class="message"></div>
```

```css
.message {
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 1rem;
  display: none;
  animation: slideIn 0.3s ease;
}

.message.show {
  display: block;
}

.message.success {
  background: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
}

.message.error {
  background: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
```

```javascript
function showMessage(text, type = 'success') {
  const el = document.getElementById('message');
  el.textContent = text;
  el.className = `message show ${type}`;
  
  setTimeout(() => {
    el.classList.remove('show');
  }, 5000);
}
```

### 4.3 Error Display

```javascript
function showError(message) {
  showMessage(message, 'error');
}

function displayErrors(errors) {
  Object.entries(errors).forEach(([field, message]) => {
    const input = document.getElementById(field);
    if (input) {
      input.classList.add('error');
      input.placeholder = message;
    }
  });
}
```

---

## 5. Checklist for Integration

- [ ] Include `JS/config.js` before any other scripts
- [ ] Include `JS/apiService.js` for API calls
- [ ] Include `JS/authService.js` for authentication
- [ ] Include `JS/socketService.js` for real-time features
- [ ] Add authentication guard to protected pages
- [ ] Implement error handling for all API calls
- [ ] Add loading states during async operations
- [ ] Connect Socket.io on pages requiring real-time
- [ ] Test with DevTools Network throttling
- [ ] Test error scenarios (401, 403, 500, etc.)
- [ ] Test on mobile devices
- [ ] Configure CORS for production domain
- [ ] Test with slow network speeds

---

## 6. Testing Your Integration

### 6.1 Manual Testing

```javascript
// Test in browser console
// Login
await authService.loginWithEmail('test@example.com', 'password123');

// Load data
const sessions = await apiService.get('/api/sessions');
console.log(sessions);

// Check current user
console.log(authService.getCurrentUser());

// Connect to socket
socketService.connect();
console.log(socketService.isConnected());
```

### 6.2 Network Throttling Test

1. Open DevTools → Network tab
2. Click throttling dropdown
3. Select "Slow 3G" or "Offline"
4. Test your app's behavior
5. Verify loading states and error handling

### 6.3 Error Simulation

```javascript
// Simulate errors in console
// Wrong token
localStorage.setItem('accessToken', 'invalid_token');
await apiService.get('/api/sessions');

// No token
localStorage.removeItem('accessToken');
await apiService.get('/api/sessions');

// Network timeout
// Use DevTools throttling with "Offline"
```

---

## 7. Production Deployment

### 7.1 Environment Configuration

```javascript
// JS/config.js - Production version
const CONFIG = {
  API_URL: process.env.NODE_ENV === 'production' 
    ? 'https://api.yourdomain.com'
    : 'http://localhost:5000',
  WS_URL: process.env.NODE_ENV === 'production'
    ? 'https://yourdomain.com'
    : 'http://localhost:5000',
  // ... rest of config
};
```

### 7.2 Security Headers

```javascript
// Enable these headers on production server
Content-Security-Policy: "default-src 'self'; script-src 'self' https://cdn.socket.io"
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Referrer-Policy: strict-origin-when-cross-origin
```

### 7.3 HTTPS Configuration

```javascript
// Update Socket.io connection for HTTPS
const socket = io('https://yourdomain.com', {
  auth: { token: token },
  secure: true,
  rejectUnauthorized: true
});
```

---

## 8. Performance Optimization

### 8.1 Lazy Load Resources

```javascript
async function loadChunkOnDemand(feature) {
  return import(`./features/${feature}.js`);
}
```

### 8.2 Cache API Responses

```javascript
const cache = new Map();

async function getCachedData(endpoint, ttl = 300000) { // 5 minutes
  if (cache.has(endpoint)) {
    const { data, timestamp } = cache.get(endpoint);
    if (Date.now() - timestamp < ttl) {
      return data;
    }
  }

  const data = await apiService.get(endpoint);
  cache.set(endpoint, { data, timestamp: Date.now() });
  return data;
}
```

### 8.3 Debounce Search

```javascript
function debounce(func, delay) {
  let timeoutId;
  return function(...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
}

const searchUsers = debounce(async (query) => {
  const results = await apiService.get(`/api/users/search?q=${query}`);
  displayResults(results);
}, 300);
```

---

## Support

For issues:
1. Check [API_REFERENCE.md](API_REFERENCE.md)
2. Review [ERROR_HANDLING_GUIDE.md](ERROR_HANDLING_GUIDE.md)
3. Check browser console for errors
4. Verify token isn't expired
5. Check network tab for CORS errors

