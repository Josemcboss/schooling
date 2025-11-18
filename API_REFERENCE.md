# Schooling Platform - API Reference Documentation

## Table of Contents
1. [Authentication](#authentication)
2. [Sessions](#sessions)
3. [Chat](#chat)
4. [Assignments](#assignments)
5. [Ratings](#ratings)
6. [Payments](#payments)
7. [Notifications](#notifications)
8. [Error Handling](#error-handling)
9. [Socket.io Events](#socketio-events)

---

## Authentication

### Register User

**Endpoint:** `POST /api/auth/register`

**Description:** Create a new user account (student or tutor)

**Request Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "firstName": "Juan",
  "lastName": "Pérez",
  "email": "juan@ejemplo.com",
  "password": "securePassword123",
  "role": "student"
}
```

**Parameters:**
- `firstName` (string, required): User's first name
- `lastName` (string, required): User's last name
- `email` (string, required): User's email (must be unique)
- `password` (string, required): Password (minimum 6 characters)
- `role` (string, required): Either "student" or "tutor"

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "firstName": "Juan",
    "lastName": "Pérez",
    "email": "juan@ejemplo.com",
    "role": "student",
    "createdAt": "2024-01-15T10:30:00Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Error Response (400):**
```json
{
  "success": false,
  "message": "Email already registered"
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Juan",
    "lastName": "Pérez",
    "email": "juan@ejemplo.com",
    "password": "securePassword123",
    "role": "student"
  }'
```

**JavaScript/Fetch Example:**
```javascript
async function register(firstName, lastName, email, password, role) {
  try {
    const response = await fetch('http://localhost:5000/api/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        firstName,
        lastName,
        email,
        password,
        role
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message);
    }

    const result = await response.json();
    
    // Save tokens
    localStorage.setItem('accessToken', result.token);
    localStorage.setItem('refreshToken', result.refreshToken);
    localStorage.setItem('currentUser', JSON.stringify(result.data));
    
    return result.data;
  } catch (error) {
    console.error('Registration error:', error);
    throw error;
  }
}
```

---

### Login

**Endpoint:** `POST /api/auth/login`

**Description:** Authenticate user and receive access token

**Request Body:**
```json
{
  "email": "juan@ejemplo.com",
  "password": "securePassword123"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "firstName": "Juan",
    "lastName": "Pérez",
    "email": "juan@ejemplo.com",
    "role": "student"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Error Response (401):**
```json
{
  "success": false,
  "message": "Invalid email or password"
}
```

**JavaScript/Fetch Example:**
```javascript
async function login(email, password) {
  const response = await fetch('http://localhost:5000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });

  const result = await response.json();
  
  if (result.success) {
    localStorage.setItem('accessToken', result.token);
    localStorage.setItem('refreshToken', result.refreshToken);
    localStorage.setItem('currentUser', JSON.stringify(result.data));
  }
  
  return result;
}
```

---

### Refresh Token

**Endpoint:** `POST /api/auth/refresh`

**Description:** Obtain a new access token using refresh token

**Request Headers:**
```
Authorization: Bearer <refreshToken>
```

**Success Response (200):**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**JavaScript/Fetch Example:**
```javascript
async function refreshAccessToken() {
  const refreshToken = localStorage.getItem('refreshToken');
  
  const response = await fetch('http://localhost:5000/api/auth/refresh', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${refreshToken}`
    }
  });

  const result = await response.json();
  
  if (result.success) {
    localStorage.setItem('accessToken', result.token);
  }
  
  return result;
}
```

---

## Sessions

### List Sessions

**Endpoint:** `GET /api/sessions`

**Description:** Get all sessions (filtered by user role)

**Request Headers:**
```
Authorization: Bearer <accessToken>
```

**Query Parameters:**
- `status` (optional): Filter by status (pending, confirmed, completed, cancelled)
- `page` (optional): Page number for pagination (default: 1)
- `limit` (optional): Items per page (default: 10)

**Success Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "student": { "id": 2, "firstName": "Juan", "lastName": "Pérez" },
      "tutor": { "id": 3, "firstName": "María", "lastName": "González" },
      "subject": "Matemáticas",
      "scheduledStartTime": "2024-01-20T15:00:00Z",
      "scheduledEndTime": "2024-01-20T16:00:00Z",
      "status": "pending",
      "rate": 50,
      "notes": "Dudas en derivadas"
    }
  ],
  "total": 1,
  "page": 1,
  "pages": 1
}
```

**JavaScript/Fetch Example:**
```javascript
async function getSessions(status = null, page = 1) {
  const token = localStorage.getItem('accessToken');
  let url = 'http://localhost:5000/api/sessions?page=' + page;
  
  if (status) {
    url += '&status=' + status;
  }

  const response = await fetch(url, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });

  return await response.json();
}
```

---

### Create Session

**Endpoint:** `POST /api/sessions`

**Description:** Create a new tutoring session (tutors only)

**Request Headers:**
```
Authorization: Bearer <accessToken>
Content-Type: application/json
```

**Request Body:**
```json
{
  "studentId": 2,
  "subject": "Matemáticas",
  "scheduledStartTime": "2024-01-20T15:00:00Z",
  "scheduledEndTime": "2024-01-20T16:00:00Z",
  "rate": 50,
  "notes": "Dudas en derivadas"
}
```

**Success Response (201):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "studentId": 2,
    "tutorId": 3,
    "subject": "Matemáticas",
    "scheduledStartTime": "2024-01-20T15:00:00Z",
    "scheduledEndTime": "2024-01-20T16:00:00Z",
    "status": "pending",
    "rate": 50,
    "notes": "Dudas en derivadas",
    "createdAt": "2024-01-15T10:30:00Z"
  }
}
```

---

### Update Session Status

**Endpoint:** `PATCH /api/sessions/:id/status`

**Description:** Update session status (accept, complete, cancel)

**Request Body:**
```json
{
  "status": "confirmed"
}
```

**Valid Status Values:**
- `pending` → `confirmed` (student accepts)
- `confirmed` → `completed` (tutor completes)
- `pending/confirmed` → `cancelled` (either party cancels)

**Success Response (200):**
```json
{
  "success": true,
  "data": { "id": 1, "status": "confirmed" }
}
```

---

## Chat

### Get Conversations

**Endpoint:** `GET /api/chat/conversations`

**Description:** Get all conversations for the current user

**Request Headers:**
```
Authorization: Bearer <accessToken>
```

**Success Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "participantId": 2,
      "participant": {
        "id": 2,
        "firstName": "María",
        "lastName": "González"
      },
      "lastMessage": "Hola, ¿cómo estás?",
      "lastMessageTime": "2024-01-15T14:30:00Z"
    }
  ]
}
```

**JavaScript/Fetch Example:**
```javascript
async function getConversations() {
  const token = localStorage.getItem('accessToken');
  
  const response = await fetch('http://localhost:5000/api/chat/conversations', {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });

  return await response.json();
}
```

---

### Get Messages

**Endpoint:** `GET /api/chat/conversations/:conversationId/messages`

**Description:** Get all messages in a conversation

**Request Headers:**
```
Authorization: Bearer <accessToken>
```

**Query Parameters:**
- `limit` (optional): Number of messages to fetch (default: 50)
- `offset` (optional): Pagination offset (default: 0)

**Success Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "senderId": 1,
      "conversationId": 1,
      "content": "Hola, ¿cómo estás?",
      "isRead": true,
      "createdAt": "2024-01-15T14:30:00Z"
    }
  ]
}
```

---

### Send Message

**Endpoint:** `POST /api/chat/conversations/:conversationId/messages`

**Description:** Send a message in a conversation

**Request Headers:**
```
Authorization: Bearer <accessToken>
Content-Type: application/json
```

**Request Body:**
```json
{
  "content": "Hola, ¿cómo estás?",
  "fileIds": []
}
```

**Success Response (201):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "senderId": 1,
    "conversationId": 1,
    "content": "Hola, ¿cómo estás?",
    "createdAt": "2024-01-15T14:30:00Z"
  }
}
```

**JavaScript/Fetch Example:**
```javascript
async function sendMessage(conversationId, content) {
  const token = localStorage.getItem('accessToken');
  
  const response = await fetch(
    `http://localhost:5000/api/chat/conversations/${conversationId}/messages`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ content, fileIds: [] })
    }
  );

  return await response.json();
}
```

---

### Upload File to Chat

**Endpoint:** `POST /api/chat/upload`

**Description:** Upload file for chat (max 5MB per file)

**Request Headers:**
```
Authorization: Bearer <accessToken>
Content-Type: multipart/form-data
```

**Request Body (FormData):**
```
file: <binary file>
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "filename": "document.pdf",
    "mimetype": "application/pdf",
    "size": 102400,
    "url": "/uploads/chat/document.pdf"
  }
}
```

**JavaScript/Fetch Example:**
```javascript
async function uploadChatFile(file) {
  const token = localStorage.getItem('accessToken');
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch('http://localhost:5000/api/chat/upload', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`
    },
    body: formData
  });

  return await response.json();
}
```

---

## Assignments

### List Assignments

**Endpoint:** `GET /api/assignments`

**Description:** Get all assignments (students see assigned, tutors see created)

**Request Headers:**
```
Authorization: Bearer <accessToken>
```

**Query Parameters:**
- `status` (optional): Filter by status (pending, submitted, graded, completed)
- `page` (optional): Page number for pagination
- `limit` (optional): Items per page

**Success Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "tutorId": 3,
      "title": "Ensayo sobre la Revolución Francesa",
      "subject": "Historia",
      "description": "Escribe un ensayo de 5 páginas...",
      "dueDate": "2024-01-25T23:59:00Z",
      "maxGrade": 100,
      "status": "pending",
      "createdAt": "2024-01-15T10:00:00Z"
    }
  ],
  "total": 1,
  "page": 1,
  "pages": 1
}
```

---

### Create Assignment

**Endpoint:** `POST /api/assignments`

**Description:** Create a new assignment (tutors only)

**Request Headers:**
```
Authorization: Bearer <accessToken>
Content-Type: application/json
```

**Request Body:**
```json
{
  "title": "Ensayo sobre la Revolución Francesa",
  "subject": "Historia",
  "description": "Escribe un ensayo de 5 páginas...",
  "dueDate": "2024-01-25T23:59:00Z",
  "maxGrade": 100
}
```

**Success Response (201):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "tutorId": 3,
    "title": "Ensayo sobre la Revolución Francesa",
    "subject": "Historia",
    "description": "Escribe un ensayo de 5 páginas...",
    "dueDate": "2024-01-25T23:59:00Z",
    "maxGrade": 100,
    "status": "pending",
    "createdAt": "2024-01-15T10:00:00Z"
  }
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:5000/api/assignments \
  -H "Authorization: Bearer <accessToken>" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Ensayo sobre la Revolución Francesa",
    "subject": "Historia",
    "description": "Escribe un ensayo de 5 páginas...",
    "dueDate": "2024-01-25T23:59:00Z",
    "maxGrade": 100
  }'
```

---

### Submit Assignment

**Endpoint:** `POST /api/assignments/:id/submit`

**Description:** Submit assignment with comments

**Request Headers:**
```
Authorization: Bearer <accessToken>
Content-Type: application/json
```

**Request Body:**
```json
{
  "comments": "He completado el ensayo según los requisitos."
}
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "assignmentId": 1,
    "studentId": 2,
    "comments": "He completado el ensayo según los requisitos.",
    "submittedAt": "2024-01-20T14:30:00Z",
    "status": "submitted"
  }
}
```

---

### Upload Assignment Files

**Endpoint:** `POST /api/assignments/:id/upload`

**Description:** Upload files for assignment submission (max 10MB per file, 5 files max)

**Request Headers:**
```
Authorization: Bearer <accessToken>
Content-Type: multipart/form-data
```

**Request Body (FormData):**
```
files: <binary file 1>
files: <binary file 2>
...
```

**Success Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "filename": "essay.pdf",
      "size": 204800,
      "uploadedAt": "2024-01-20T14:30:00Z"
    }
  ]
}
```

**JavaScript/Fetch Example:**
```javascript
async function uploadAssignmentFiles(assignmentId, files) {
  const token = localStorage.getItem('accessToken');
  const formData = new FormData();
  
  Array.from(files).forEach(file => {
    formData.append('files', file);
  });

  const response = await fetch(
    `http://localhost:5000/api/assignments/${assignmentId}/upload`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    }
  );

  return await response.json();
}
```

---

### Grade Submission

**Endpoint:** `POST /api/assignments/:id/grade`

**Description:** Grade a student submission (tutors only)

**Request Headers:**
```
Authorization: Bearer <accessToken>
Content-Type: application/json
```

**Request Body:**
```json
{
  "submissionId": 1,
  "grade": 85,
  "comments": "Excelente trabajo. Solo faltaron más ejemplos."
}
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "submissionId": 1,
    "grade": 85,
    "comments": "Excelente trabajo. Solo faltaron más ejemplos.",
    "gradedAt": "2024-01-22T10:00:00Z"
  }
}
```

---

### Delete Assignment

**Endpoint:** `DELETE /api/assignments/:id`

**Description:** Delete an assignment (tutors only, no submissions)

**Request Headers:**
```
Authorization: Bearer <accessToken>
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Assignment deleted successfully"
}
```

**Error Response (400):**
```json
{
  "success": false,
  "message": "Cannot delete assignment with existing submissions"
}
```

---

## Ratings

### Create Rating

**Endpoint:** `POST /api/ratings`

**Description:** Rate a completed session

**Request Headers:**
```
Authorization: Bearer <accessToken>
Content-Type: application/json
```

**Request Body:**
```json
{
  "sessionId": 1,
  "ratedUserId": 3,
  "rating": 5,
  "comment": "Excelente tutor, muy paciente y claro.",
  "categories": {
    "communication": 5,
    "knowledge": 5,
    "punctuality": 4,
    "professionalism": 5
  }
}
```

**Parameters:**
- `sessionId` (integer, required): Session ID
- `ratedUserId` (integer, required): ID of the user being rated
- `rating` (integer, required): Rating from 1-5 stars
- `comment` (string, optional): Detailed feedback
- `categories` (object, optional): Breakdown by category (1-5 each)

**Success Response (201):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "sessionId": 1,
    "ratedBy": 2,
    "ratedUser": 3,
    "rating": 5,
    "comment": "Excelente tutor, muy paciente y claro.",
    "createdAt": "2024-01-22T15:00:00Z"
  }
}
```

**JavaScript/Fetch Example:**
```javascript
async function rateSession(sessionId, ratedUserId, rating, comment) {
  const token = localStorage.getItem('accessToken');
  
  const response = await fetch('http://localhost:5000/api/ratings', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      sessionId,
      ratedUserId,
      rating,
      comment
    })
  });

  return await response.json();
}
```

---

## Payments

### Get Pending Payment Sessions

**Endpoint:** `GET /api/payments/pending-sessions`

**Description:** Get sessions awaiting payment from student

**Request Headers:**
```
Authorization: Bearer <accessToken>
```

**Success Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "studentId": 2,
      "tutorId": 3,
      "subject": "Matemáticas",
      "rate": 50,
      "totalAmount": 50,
      "status": "completed",
      "completedAt": "2024-01-20T16:30:00Z",
      "paymentStatus": "pending"
    }
  ]
}
```

---

### Create Payment

**Endpoint:** `POST /api/payments`

**Description:** Process payment for sessions

**Request Headers:**
```
Authorization: Bearer <accessToken>
Content-Type: application/json
```

**Request Body:**
```json
{
  "sessionId": 1,
  "amount": 50,
  "paymentMethod": "card",
  "stripeToken": "tok_visa"
}
```

**Success Response (201):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "sessionId": 1,
    "amount": 50,
    "status": "completed",
    "transactionId": "ch_1234567890",
    "createdAt": "2024-01-22T10:00:00Z"
  }
}
```

---

## Notifications

### Get Notifications

**Endpoint:** `GET /api/notifications`

**Description:** Get all notifications for current user

**Request Headers:**
```
Authorization: Bearer <accessToken>
```

**Query Parameters:**
- `read` (optional): Filter by read status (true/false)
- `type` (optional): Filter by type (session, assignment, rating, payment)
- `limit` (optional): Number of notifications to fetch

**Success Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "userId": 2,
      "type": "session",
      "title": "Nueva sesión de tutoría",
      "message": "María ha agendado una sesión contigo para mañana a las 15:00",
      "isRead": false,
      "relatedId": 1,
      "createdAt": "2024-01-21T14:30:00Z"
    }
  ]
}
```

---

### Mark Notification as Read

**Endpoint:** `PATCH /api/notifications/:id/read`

**Description:** Mark a notification as read

**Request Headers:**
```
Authorization: Bearer <accessToken>
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "isRead": true
  }
}
```

---

## Error Handling

### Standard Error Response Format

All errors follow this format:

```json
{
  "success": false,
  "message": "Descriptive error message",
  "code": "ERROR_CODE"
}
```

### Common HTTP Status Codes

| Status | Meaning | Example |
|--------|---------|---------|
| 200 | OK | Request successful |
| 201 | Created | Resource created successfully |
| 400 | Bad Request | Invalid input, missing parameters |
| 401 | Unauthorized | Missing or invalid authentication token |
| 403 | Forbidden | User doesn't have permission |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Resource already exists |
| 422 | Unprocessable Entity | Validation errors |
| 500 | Server Error | Internal server error |

### Common Error Messages

```javascript
// Authentication errors
"Invalid email or password" // 401
"Token expired, please refresh" // 401
"Unauthorized access" // 403

// Validation errors
"Email already registered" // 409
"Invalid date format" // 422
"File size exceeds limit" // 422

// Not found errors
"User not found" // 404
"Session not found" // 404
"Assignment not found" // 404
```

### Error Handling Example

```javascript
async function apiCall(url, options = {}) {
  try {
    const response = await fetch(url, options);
    const data = await response.json();

    if (!response.ok) {
      // Handle specific error types
      if (response.status === 401) {
        // Try to refresh token
        await refreshAccessToken();
        // Retry request
        return apiCall(url, options);
      }
      
      if (response.status === 403) {
        console.error('Permission denied:', data.message);
        // Redirect to permission error page
      }

      throw new Error(data.message);
    }

    return data;
  } catch (error) {
    console.error('API Error:', error);
    showErrorMessage(error.message);
    throw error;
  }
}
```

---

## Socket.io Events

### Connection

**Event:** `connect`

**Description:** User connects to Socket.io

**Client Code:**
```javascript
import io from 'socket.io-client';

const token = localStorage.getItem('accessToken');

const socket = io('http://localhost:5000', {
  auth: {
    token: token
  },
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
  reconnectionAttempts: 5
});

socket.on('connect', () => {
  console.log('Connected to server');
});

socket.on('connect_error', (error) => {
  console.error('Connection error:', error);
});
```

---

### Chat Events

#### Send Message (Real-time)

**Event:** `send-message`

**Description:** Send message via Socket.io (real-time to other user)

**Emit Data:**
```javascript
socket.emit('send-message', {
  conversationId: 1,
  content: "Hola, ¿cómo estás?",
  senderId: 1
});
```

#### Receive Message

**Event:** `receive-message`

**Description:** Receive message from other user

**Listen Code:**
```javascript
socket.on('receive-message', (data) => {
  console.log('New message:', data);
  // {
  //   id: 1,
  //   conversationId: 1,
  //   senderId: 2,
  //   content: "Hola, bien gracias",
  //   createdAt: "2024-01-15T14:35:00Z"
  // }
});
```

#### Typing Indicator

**Event:** `typing`

**Description:** Notify other user that you're typing

**Emit Data:**
```javascript
socket.emit('typing', {
  conversationId: 1,
  isTyping: true
});

socket.on('user-typing', (data) => {
  console.log(`${data.userId} is typing...`);
});
```

#### Presence

**Event:** `user-online` / `user-offline`

**Description:** Notify when user comes online/offline

**Listen Code:**
```javascript
socket.on('user-online', (data) => {
  console.log(`User ${data.userId} is online`);
});

socket.on('user-offline', (data) => {
  console.log(`User ${data.userId} went offline`);
});
```

---

### Session Events

#### Session Update

**Event:** `session-updated`

**Description:** Session status changed

**Listen Code:**
```javascript
socket.on('session-updated', (data) => {
  console.log('Session updated:', data);
  // {
  //   id: 1,
  //   status: "confirmed",
  //   updatedAt: "2024-01-15T14:40:00Z"
  // }
});
```

---

## CORS Configuration

The API is configured with CORS to allow requests from:
- `http://localhost:8000` (development frontend)
- `http://127.0.0.1:8000`

**For production**, whitelist your domain:
```javascript
const corsOptions = {
  origin: ['https://yourdomain.com', 'https://www.yourdomain.com'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
};
```

---

## Rate Limiting

The API implements rate limiting:

- **Authentication endpoints**: 5 requests per minute per IP
- **General endpoints**: 100 requests per minute per IP
- **File uploads**: 10 requests per minute per user

**Rate Limit Headers:**
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 99
X-RateLimit-Reset: 1234567890
```

---

## Response Format

### Success Response Template
```json
{
  "success": true,
  "data": { ... },
  "message": "Operation completed successfully"
}
```

### Error Response Template
```json
{
  "success": false,
  "message": "Error description",
  "code": "ERROR_CODE",
  "details": {}
}
```

---

## Best Practices

1. **Always handle errors gracefully** with try-catch blocks
2. **Store tokens securely** in localStorage or cookies
3. **Implement token refresh** logic for expired tokens
4. **Use query parameters** for filtering and pagination
5. **Validate user input** before sending to API
6. **Implement loading states** during requests
7. **Show user-friendly error messages**
8. **Log errors for debugging** in development mode
9. **Use proper HTTP methods** (GET, POST, PUT, PATCH, DELETE)
10. **Set appropriate Content-Type headers** for each request

---

## Testing with cURL

### Test Registration
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName":"Test",
    "lastName":"User",
    "email":"test@example.com",
    "password":"password123",
    "role":"student"
  }'
```

### Test Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email":"test@example.com",
    "password":"password123"
  }'
```

### Test Protected Endpoint
```bash
curl -X GET http://localhost:5000/api/sessions \
  -H "Authorization: Bearer <accessToken>"
```

---

## Support & Debugging

For issues:
1. Check the console for error messages
2. Verify your access token hasn't expired
3. Ensure your user role has permission for the operation
4. Check that all required parameters are provided
5. Verify CORS headers are correct

