# Frontend Integration Quick Reference 🚀

## Files Created in TASK 13

| File | Purpose | Size |
|------|---------|------|
| `HTML/auth-example.html` | Login/Register UI | 650 lines |
| `HTML/assignments-example.html` | Full CRUD for assignments | 900 lines |
| `HTML/socketio-guide.html` | Socket.io integration guide | 1200 lines |
| `API_REFERENCE.md` | All endpoints documented | 800 lines |
| `ERROR_HANDLING_GUIDE.md` | Error handling strategies | 700 lines |
| `FRONTEND_INTEGRATION_GUIDE.md` | Service layer + patterns | 800 lines |

---

## Quick Start (Copy-Paste Ready)

### 1. Basic API Call
```javascript
const response = await apiService.get('/api/sessions');
console.log(response.data);
```

### 2. Login
```javascript
await authService.loginWithEmail('user@example.com', 'password123');
const user = authService.getCurrentUser();
```

### 3. Create Assignment
```javascript
const assignment = await apiService.post('/api/assignments', {
  title: 'My Assignment',
  subject: 'Math',
  description: 'Instructions here',
  dueDate: '2024-02-01T23:59:00Z',
  maxGrade: 100
});
```

### 4. Real-time Chat
```javascript
socketService.connect();
socketService.emit('send-message', {
  conversationId: 1,
  content: 'Hello!'
});
socketService.on('receive-message', (msg) => {
  console.log(msg.content);
});
```

### 5. Upload Files
```javascript
const files = document.getElementById('fileInput').files;
const result = await apiService.upload('/api/assignments/1/upload', files);
```

---

## Common Errors & Fixes

| Error | Cause | Solution |
|-------|-------|----------|
| 401 Unauthorized | Token expired | Token auto-refreshes, or re-login |
| 403 Forbidden | Wrong role | Check user role before showing UI |
| CORS error | Domain not whitelisted | Add domain to `corsOptions` in backend |
| Socket not connected | No auth token | Call `socketService.connect()` after login |
| 400 Bad Request | Invalid input | Check field names match API docs |

---

## Services to Copy

### config.js
```javascript
const CONFIG = {
  API_URL: 'http://localhost:5000',
  WS_URL: 'http://localhost:5000'
};
```

### apiService.js
- `get(endpoint)`
- `post(endpoint, data)`
- `put(endpoint, data)`
- `patch(endpoint, data)`
- `delete(endpoint)`
- `upload(endpoint, files)`

### authService.js
- `login(userData, tokens)`
- `logout()`
- `getCurrentUser()`
- `isAuthenticated()`
- `getAccessToken()`
- `loginWithEmail(email, password)`
- `register(firstName, lastName, email, password, role)`

### socketService.js
- `connect()`
- `disconnect()`
- `on(event, callback)`
- `emit(event, data)`
- `isConnected()`

---

## Most Used Endpoints

### Authentication
- `POST /api/auth/login` - Login
- `POST /api/auth/register` - Register
- `POST /api/auth/refresh` - Refresh token

### Sessions
- `GET /api/sessions` - List sessions
- `POST /api/sessions` - Create session
- `PATCH /api/sessions/:id/status` - Update status

### Chat
- `GET /api/chat/conversations` - List chats
- `POST /api/chat/conversations/:id/messages` - Send message

### Assignments
- `GET /api/assignments` - List
- `POST /api/assignments` - Create
- `POST /api/assignments/:id/submit` - Submit
- `POST /api/assignments/:id/upload` - Upload files
- `POST /api/assignments/:id/grade` - Grade

### Ratings
- `POST /api/ratings` - Create rating

### Payments
- `GET /api/payments/pending-sessions` - Get unpaid

---

## Page Template

```html
<!DOCTYPE html>
<html>
<head>
    <link href="bootstrap.css" rel="stylesheet">
</head>
<body>
    <div id="message" class="message"></div>
    <div id="content"></div>

    <script src="/JS/config.js"></script>
    <script src="/JS/apiService.js"></script>
    <script src="/JS/authService.js"></script>
    <script src="/JS/socketService.js"></script>

    <script>
        // Check auth
        if (!authService.isAuthenticated()) {
            window.location.href = '/HTML/auth-example.html';
        }

        // Load data
        async function loadData() {
            try {
                const response = await apiService.get('/api/endpoint');
                renderData(response.data);
            } catch (error) {
                showMessage(`Error: ${error.message}`, 'error');
            }
        }

        function showMessage(text, type = 'success') {
            const el = document.getElementById('message');
            el.textContent = text;
            el.className = `message ${type} show`;
            setTimeout(() => el.classList.remove('show'), 5000);
        }

        // Initialize
        loadData();
    </script>
</body>
</html>
```

---

## Testing Checklist

- [ ] Login works and token is stored
- [ ] API calls include Authorization header
- [ ] 401 errors trigger re-login
- [ ] Forms validate before sending
- [ ] Loading spinners show during requests
- [ ] Error messages display to user
- [ ] Socket.io connects after login
- [ ] Real-time messages appear instantly
- [ ] File uploads work with progress
- [ ] Logout clears storage and redirects

---

## Environment Setup

**Development:**
```javascript
CONFIG.API_URL = 'http://localhost:5000';
CONFIG.WS_URL = 'http://localhost:5000';
```

**Production:**
```javascript
CONFIG.API_URL = 'https://api.yourdomain.com';
CONFIG.WS_URL = 'https://yourdomain.com';
```

---

## Socket.io Events Reference

| Event | Direction | Data |
|-------|-----------|------|
| `send-message` | Client → Server | `{conversationId, content}` |
| `receive-message` | Server → Client | `{id, content, senderId, ...}` |
| `typing` | Client → Server | `{conversationId, isTyping}` |
| `user-typing` | Server → Client | `{userId, isTyping}` |
| `user-online` | Server → Client | `{userId, firstName}` |
| `user-offline` | Server → Client | `{userId}` |

---

## Performance Tips

1. **Cache API responses**
   ```javascript
   const cache = new Map();
   ```

2. **Debounce search**
   ```javascript
   const search = debounce((q) => apiCall(q), 300);
   ```

3. **Lazy load modals**
   ```javascript
   import(`./modal-${type}.js`);
   ```

4. **Batch requests**
   ```javascript
   await Promise.all([call1(), call2()]);
   ```

---

## Debugging Commands (Browser Console)

```javascript
// Check if logged in
authService.getCurrentUser();

// Get token
localStorage.getItem('accessToken');

// Test API call
await apiService.get('/api/sessions');

// Check socket status
socketService.isConnected();

// Simulate error
throw new Error('Test error');

// View cached data
localStorage.getItem('sessions');
```

---

## Common Patterns

### Loading Data with Error Handling
```javascript
async function loadData() {
  const el = document.getElementById('loading');
  el.style.display = 'block';
  
  try {
    const data = await apiService.get('/api/endpoint');
    render(data.data);
  } catch (error) {
    showError(error.message);
  } finally {
    el.style.display = 'none';
  }
}
```

### Form Submission
```javascript
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const data = new FormData(form);
  
  try {
    const result = await apiService.post('/api/endpoint', Object.fromEntries(data));
    showSuccess('Success!');
    form.reset();
  } catch (error) {
    showError(error.message);
  }
});
```

### Real-time Updates
```javascript
socketService.on('data-updated', (data) => {
  updateUI(data);
});
```

### File Upload with Progress
```javascript
const files = fileInput.files;
const response = await apiService.upload('/api/upload', files);
showSuccess('Uploaded!');
```

---

## Resources

- **Full API Docs:** `API_REFERENCE.md`
- **Error Handling:** `ERROR_HANDLING_GUIDE.md`
- **Integration Guide:** `FRONTEND_INTEGRATION_GUIDE.md`
- **Chat Guide:** `HTML/socketio-guide.html`
- **Auth Example:** `HTML/auth-example.html`
- **Assignments Example:** `HTML/assignments-example.html`

---

## Next Steps

1. ✅ Copy reusable services to your project
2. ✅ Use HTML examples as templates
3. ✅ Reference API_REFERENCE.md for endpoints
4. ✅ Implement error handling from ERROR_HANDLING_GUIDE
5. ✅ Test with DevTools Network throttling
6. ✅ Deploy to production

---

**You're ready to build! 🚀**

