# Session Permission Fix - 403 Forbidden Error

## Problem
Students were getting a **403 Forbidden** error when trying to click the "Completar" (Complete) button on accepted sessions.

Error message: `"No tienes permisos para realizar esta acción"` (You don't have permission to perform this action)

## Root Cause
The backend endpoint `/sessions/:id/complete` is designed to **only allow tutors** to complete sessions, not students. This is correct business logic:

**Backend Check** (sessionController.js:425):
```javascript
// Only tutor can complete session
if (session.tutor.userId !== user.userId && user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Solo el tutor puede completar la sesión' });
}
```

But the frontend was showing the "Completar" button to students, allowing them to attempt completing sessions they had no permission to complete.

## Solution
Updated `HTML/Secciones.html` to conditionally show buttons based on user role:

### Student View (displayStatus === 'accepted')
```
[Unirse] [Cancelar]
```
- **Unirse** (Join): For virtual sessions, allows joining the meeting link
- **Cancelar** (Cancel): Allows cancelling/declining the session

### Tutor View (displayStatus === 'accepted')
```
[Unirse] [Completar] [Cancelar]
```
- **Unirse** (Join): For virtual sessions
- **Completar** (Complete): Marks session as completed (tutor only)
- **Cancelar** (Cancel): Cancels the session

**Implementation**:
```javascript
// Only tutors can complete sessions - students can only join and view
const currentUser = authService.getCurrentUser();
const isStudent = currentUser && currentUser.role === 'student';

if (isStudent) {
    // Student view: only show Join button and Cancel option
    actionButtons = `
        ${joinButton}
        <button class="btn btn-sm btn-outline-danger btn-action" onclick="cancelSession('${session.id}')">
            Cancelar
        </button>
    `;
} else {
    // Tutor view: show Complete and Cancel
    actionButtons = `
        ${joinButton}
        <button class="btn btn-sm btn-success btn-action" onclick="completeSession('${session.id}')">
            Completar
        </button>
        <button class="btn btn-sm btn-outline-danger btn-action" onclick="cancelSession('${session.id}')">
            Cancelar
        </button>
    `;
}
```

## Session Lifecycle

### Student Perspective
1. **pending** → Student creates session request or receives invitation
   - Actions: [Aceptar] [Rechazar]
2. **accepted** → Session is confirmed, waiting to start
   - Actions: [Unirse] (if virtual) [Cancelar]
3. **completed** → Tutor marked session as finished
   - Actions: [Calificar] (if not rated yet)

### Tutor Perspective
1. **pending** → Student requested a session
   - Actions: [Aceptar] [Rechazar]
2. **accepted** → Session is confirmed, tutor must start and complete it
   - Actions: [Unirse] [Completar] [Cancelar]
3. **completed** → Session finished
   - Actions: View only

## Files Modified
- ✅ `HTML/Secciones.html` — Added role-based conditional rendering for action buttons

## Expected Behavior After Fix
✅ Students see only [Unirse] and [Cancelar] buttons on accepted sessions
✅ Tutors see [Unirse], [Completar], and [Cancelar] buttons on accepted sessions
✅ No more 403 errors when attempting to complete as student
✅ UI correctly reflects permissions

## Backend Endpoints Reference

- `PUT /api/sessions/:id/confirm` — Accept/confirm session (any user in session)
- `PUT /api/sessions/:id/complete` — Mark complete (tutor only)
- `PUT /api/sessions/:id/cancel` — Cancel session (student or tutor)
- `POST /api/ratings` — Submit rating after completion (student)
