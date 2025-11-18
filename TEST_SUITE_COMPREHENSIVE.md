# 🧪 TASK 5 - COMPREHENSIVE TEST SUITE

## Overview
Complete testing guide for Ratings & Reports System (TASK 5)
- Total API Endpoints: 11
- Total New Pages: 4
- Total Integration Points: 4
- Expected Status: All tests passing ✅

---

## PART 1: BACKEND TESTING

### 1.1 Rating Endpoints (6 total)

#### Test 1.1.1: Create Rating (POST /ratings)
```javascript
Test Case: Create a new rating from student to tutor
URL: POST http://localhost:5000/ratings
Headers: Authorization: Bearer <student_token>
Body: {
  sessionId: "session_id_123",
  toUserId: "tutor_id_456",
  score: 5,
  comment: "Excelente tutoría"
}
Expected: 201 Created with rating object
```
**Status:** ⏳ Pending
**Notes:** 
- Verify rating is created
- Verify comment is optional
- Verify score is 1-5
- Verify both IDs are required

---

#### Test 1.1.2: Get User Ratings (GET /ratings/user/:userId)
```javascript
Test Case: Get all ratings for a specific user (as recipient)
URL: GET http://localhost:5000/ratings/user/tutor_id_456
Headers: Authorization: Bearer <any_token>
Expected: 200 OK with array of ratings
Sample Response: [
  {
    id: "rating_1",
    sessionId: "session_id_123",
    fromUserId: "student_id_789",
    toUserId: "tutor_id_456",
    score: 5,
    comment: "Excelente",
    createdAt: "2025-11-15T10:00:00Z"
  },
  ...
]
```
**Status:** ⏳ Pending
**Notes:**
- Verify returns array
- Verify empty array if no ratings
- Verify pagination works (if implemented)

---

#### Test 1.1.3: Get Session Rating (GET /ratings/session/:sessionId)
```javascript
Test Case: Get rating for specific session
URL: GET http://localhost:5000/ratings/session/session_id_123
Headers: Authorization: Bearer <any_token>
Expected: 200 OK or 404 if not found
```
**Status:** ⏳ Pending
**Notes:**
- Verify returns single rating or null
- Verify session exists
- Verify returns correct rating

---

#### Test 1.1.4: Get User Average Rating (GET /ratings/average/:userId)
```javascript
Test Case: Get average rating and count for user
URL: GET http://localhost:5000/ratings/average/tutor_id_456
Headers: Authorization: Bearer <any_token>
Expected: 200 OK with stats
Sample Response: {
  userId: "tutor_id_456",
  average: 4.5,
  count: 10,
  distribution: {
    1: 0,
    2: 0,
    3: 1,
    4: 2,
    5: 7
  }
}
```
**Status:** ⏳ Pending
**Notes:**
- Verify average calculation
- Verify count is correct
- Verify distribution breakdown

---

#### Test 1.1.5: Update Rating (PUT /ratings/:ratingId)
```javascript
Test Case: Update existing rating
URL: PUT http://localhost:5000/ratings/rating_1
Headers: Authorization: Bearer <student_token>
Body: {
  score: 4,
  comment: "Updated comment"
}
Expected: 200 OK with updated rating
```
**Status:** ⏳ Pending
**Notes:**
- Verify only creator can update
- Verify score validation
- Verify all fields updated

---

#### Test 1.1.6: Delete Rating (DELETE /ratings/:ratingId)
```javascript
Test Case: Delete a rating
URL: DELETE http://localhost:5000/ratings/rating_1
Headers: Authorization: Bearer <student_token>
Expected: 200 OK or 204 No Content
```
**Status:** ⏳ Pending
**Notes:**
- Verify only creator can delete
- Verify rating removed from database
- Verify average recalculated

---

### 1.2 Report Endpoints (5 total)

#### Test 1.2.1: Create Report (POST /reports)
```javascript
Test Case: Report a user for misconduct
URL: POST http://localhost:5000/reports
Headers: Authorization: Bearer <student_token>
Body: {
  sessionId: "session_id_123",
  reportedUserId: "tutor_id_456",
  reason: "Inappropriate Behavior",
  description: "The tutor was unprofessional during the session"
}
Expected: 201 Created with report object
```
**Status:** ⏳ Pending
**Notes:**
- Verify report is created
- Verify reason from predefined list
- Verify description 20-1000 chars
- Verify user can't report themselves
- Verify status defaults to 'pending'

---

#### Test 1.2.2: Get All Reports (GET /reports)
```javascript
Test Case: Admin gets all reports
URL: GET http://localhost:5000/reports
Headers: Authorization: Bearer <admin_token>
Query: ?status=pending&page=1&limit=10
Expected: 200 OK with paginated reports
```
**Status:** ⏳ Pending
**Notes:**
- Verify admin-only access
- Verify filtering by status
- Verify pagination works
- Verify non-admin gets 403

---

#### Test 1.2.3: Get User Reports (GET /reports/user/:userId)
```javascript
Test Case: Get reports about specific user
URL: GET http://localhost:5000/reports/user/tutor_id_456
Headers: Authorization: Bearer <admin_token>
Expected: 200 OK with reports array
```
**Status:** ⏳ Pending
**Notes:**
- Verify admin-only access
- Verify all reports for user
- Verify includes all details

---

#### Test 1.2.4: Update Report Status (PUT /reports/:reportId/status)
```javascript
Test Case: Admin updates report status
URL: PUT http://localhost:5000/reports/report_1/status
Headers: Authorization: Bearer <admin_token>
Body: {
  status: "resolved",
  notes: "User warned and action taken"
}
Expected: 200 OK with updated report
```
**Status:** ⏳ Pending
**Notes:**
- Verify admin-only access
- Verify status from valid list
- Verify notes are stored
- Verify timestamp updated

---

#### Test 1.2.5: Get Report Statistics (GET /reports/stats)
```javascript
Test Case: Admin gets report statistics
URL: GET http://localhost:5000/reports/stats
Headers: Authorization: Bearer <admin_token>
Expected: 200 OK with stats
Sample Response: {
  total: 50,
  pending: 15,
  investigating: 10,
  resolved: 20,
  dismissed: 5,
  topReasons: {
    "Inappropriate Behavior": 20,
    "Non-payment": 15,
    "No-show": 10,
    ...
  }
}
```
**Status:** ⏳ Pending
**Notes:**
- Verify admin-only access
- Verify all counts accurate
- Verify reasons breakdown

---

## PART 2: FRONTEND TESTING

### 2.1 Calificar_Sesion.html

#### Test 2.1.1: Page Load with Valid Parameters
```javascript
Test Case: Load rating page with sessionId & toUserId
URL: http://localhost:8000/HTML/Calificar_Sesion.html?sessionId=123&toUserId=456
Expected: Page loads with session info displayed
- Session subject displayed
- Tutor name and avatar displayed
- Star selector visible (1-5)
- Comment field visible
```
**Status:** ⏳ Pending

---

#### Test 2.1.2: Star Selection
```javascript
Test Case: Select different star ratings
Steps:
1. Click on 1st star (1 star rating)
2. Click on 3rd star (3 star rating)
3. Click on 5th star (5 star rating)
Expected: Selected stars highlighted, score stored
```
**Status:** ⏳ Pending

---

#### Test 2.1.3: Comment Input
```javascript
Test Case: Enter comment (optional)
Steps:
1. Leave comment empty and submit (should work)
2. Enter 50 char comment and submit
3. Try to enter >500 chars (should be prevented)
Expected: Character counter works, validation enforced
```
**Status:** ⏳ Pending

---

#### Test 2.1.4: Submit Rating
```javascript
Test Case: Submit valid rating
Steps:
1. Select 5 stars
2. Enter comment "Great tutor!"
3. Click "Enviar Calificación"
Expected:
- Loading spinner shows
- API call to POST /ratings
- Success message appears
- Redirect to Secciones.html
```
**Status:** ⏳ Pending

---

#### Test 2.1.5: Validation
```javascript
Test Case: Try to submit without rating
Steps:
1. Don't select any stars
2. Click "Enviar Calificación"
Expected: Error message "Debes seleccionar una calificación"
```
**Status:** ⏳ Pending

---

#### Test 2.1.6: Missing Parameters
```javascript
Test Case: Load page without parameters
URL: http://localhost:8000/HTML/Calificar_Sesion.html
Expected: Error message "Parámetros faltantes"
```
**Status:** ⏳ Pending

---

### 2.2 Reportar_Usuario.html

#### Test 2.2.1: Page Load with Valid Parameters
```javascript
Test Case: Load report page with reportedUserId
URL: http://localhost:8000/HTML/Reportar_Usuario.html?reportedUserId=456
Expected: Page loads with user info displayed
- Warning banner visible
- Reason dropdown populated (8 options)
- Description field visible
- Submit button enabled
```
**Status:** ⏳ Pending

---

#### Test 2.2.2: Reason Selection
```javascript
Test Case: Select different report reasons
Expected: Dropdown shows all 8 reasons:
- Inappropriate Behavior
- Non-payment
- No-show
- Poor Quality
- Harassment
- Fraud
- Other
- (Plus one more)
```
**Status:** ⏳ Pending

---

#### Test 2.2.3: Description Input
```javascript
Test Case: Validate description field
Steps:
1. Try to submit with empty description (should fail)
2. Try <20 chars description (should fail)
3. Enter 50 char description (should work)
4. Try >1000 chars (should be prevented)
Expected: Real-time character counter, validation errors
```
**Status:** ⏳ Pending

---

#### Test 2.2.4: Submit Report
```javascript
Test Case: Submit valid report
Steps:
1. Select reason "Inappropriate Behavior"
2. Enter 100 char description
3. Click "Enviar Reporte"
Expected:
- Loading spinner shows
- API call to POST /reports
- Success message
- Redirect or modal confirmation
```
**Status:** ⏳ Pending

---

#### Test 2.2.5: Warning Banner
```javascript
Test Case: Verify warning message
Expected: Banner shows:
"⚠️ Reportes falsos o abusivos pueden resultar en
sanciones en tu cuenta"
```
**Status:** ⏳ Pending

---

### 2.3 Ver_Calificaciones.html

#### Test 2.3.1: Page Load with Valid User
```javascript
Test Case: Load ratings view for user with ratings
URL: http://localhost:8000/HTML/Ver_Calificaciones.html?userId=456
Expected:
- User name and avatar displayed
- Average rating shown (e.g., 4.5)
- Star visualization
- Total count (e.g., "10 calificaciones")
- Bar chart of distribution (1-5 stars)
- Paginated list of ratings
```
**Status:** ⏳ Pending

---

#### Test 2.3.2: Rating List Display
```javascript
Test Case: View individual ratings in list
Expected: Each rating shows:
- Rater name
- Rater avatar
- Rating score (stars)
- Comment
- Date posted
- "Ayer", "Hace 2 días", etc. time formatting
```
**Status:** ⏳ Pending

---

#### Test 2.3.3: Pagination
```javascript
Test Case: Navigate through rating pages
Steps:
1. View page 1 (first 10 ratings)
2. Click "Siguiente"
3. Click "Anterior"
Expected: Pagination works, shows correct ratings per page
```
**Status:** ⏳ Pending

---

#### Test 2.3.4: Star Distribution Chart
```javascript
Test Case: Verify rating distribution
Expected: Chart shows:
- 5 stars: X ratings
- 4 stars: Y ratings
- 3 stars: Z ratings
- 2 stars: A ratings
- 1 star: B ratings
- Total adds up correctly
```
**Status:** ⏳ Pending

---

#### Test 2.3.5: No Ratings State
```javascript
Test Case: Load user with no ratings
URL: http://localhost:8000/HTML/Ver_Calificaciones.html?userId=999
Expected:
- "Este usuario no tiene calificaciones aún"
- Average shows 0.0
- Chart is empty
```
**Status:** ⏳ Pending

---

### 2.4 Admin_Reportes.html

#### Test 2.4.1: Authentication Check
```javascript
Test Case: Load as non-admin user
Expected: Redirect to login or error message
```
**Status:** ⏳ Pending

---

#### Test 2.4.2: Load as Admin
```javascript
Test Case: Load as admin user
Expected:
- Statistics cards displayed (Total, Pending, Investigating, Resolved, Dismissed)
- Report table visible with columns:
  - User reported
  - Reporter
  - Reason
  - Date
  - Status
  - Actions
```
**Status:** ⏳ Pending

---

#### Test 2.4.3: Filter by Status
```javascript
Test Case: Filter reports by status
Steps:
1. Click "Pending" filter
2. Click "Investigating" filter
3. Click "All" to show all
Expected: Table updates to show only selected status
```
**Status:** ⏳ Pending

---

#### Test 2.4.4: Status Update
```javascript
Test Case: Update report status
Steps:
1. Click on a report row
2. Click "Change Status" button
3. Select new status
4. Add notes
5. Submit
Expected:
- Report status updated in database
- Table refreshes
- Success message shown
```
**Status:** ⏳ Pending

---

#### Test 2.4.5: Pagination
```javascript
Test Case: Navigate through reports
Expected: Pagination works with 10 reports per page
```
**Status:** ⏳ Pending

---

## PART 3: INTEGRATION TESTING

### 3.1 Secciones.html Integration

#### Test 3.1.1: "Calificar" Button Visibility
```javascript
Test Case: View sessions in different statuses
Expected:
- Pending sessions: No "Calificar" button
- Accepted sessions: No "Calificar" button
- Completed sessions (no rating): "Calificar" button visible
- Completed sessions (already rated): No "Calificar" button
```
**Status:** ⏳ Pending

---

#### Test 3.1.2: Button Click Navigation
```javascript
Test Case: Click "Calificar" on completed session
Expected:
- Redirect to Calificar_Sesion.html
- Parameters in URL: sessionId=X&toUserId=Y
- Page loads with session info
```
**Status:** ⏳ Pending

---

#### Test 3.1.3: Complete Rating Flow
```javascript
Test Case: Full flow from Secciones to Calificar_Sesion
Steps:
1. View sessions list
2. Click "Calificar" on completed session
3. Select 5 stars
4. Add comment
5. Submit rating
6. See success message
Expected: Rating submitted successfully
```
**Status:** ⏳ Pending

---

### 3.2 Main.html Integration

#### Test 3.2.1: Admin Link Visibility
```javascript
Test Case: Login as student
Expected: No "Reportes" link in navbar
```
**Status:** ⏳ Pending

---

#### Test 3.2.2: Admin Link Visibility
```javascript
Test Case: Login as admin
Expected: "Reportes" link visible in navbar
```
**Status:** ⏳ Pending

---

#### Test 3.2.3: Admin Link Navigation
```javascript
Test Case: Admin clicks "Reportes" link
Expected: Navigate to Admin_Reportes.html
```
**Status:** ⏳ Pending

---

### 3.3 Perfil.html Integration

#### Test 3.3.1: Rating Section Display
```javascript
Test Case: View student profile
Expected:
- "⭐ Calificaciones" section visible
- Shows average rating with stars
- Shows count of ratings
- Link to "Ver todas las calificaciones"
```
**Status:** ⏳ Pending

---

#### Test 3.3.2: No Ratings State
```javascript
Test Case: View new student profile (no ratings)
Expected: Shows "No tienes calificaciones aún"
```
**Status:** ⏳ Pending

---

#### Test 3.3.3: View All Ratings Link
```javascript
Test Case: Click "Ver todas las calificaciones"
Expected: Navigate to Ver_Calificaciones.html?userId=X
```
**Status:** ⏳ Pending

---

### 3.4 Perfil_Tuto.html Integration

#### Test 3.4.1: Tutor Views Own Profile
```javascript
Test Case: Login as tutor, go to Perfil_Tuto.html
Expected:
- Rating section visible
- "Reportar Usuario" button NOT visible
- Header badge shows rating
```
**Status:** ⏳ Pending

---

#### Test 3.4.2: Student Views Tutor Profile
```javascript
Test Case: Login as student, view tutor profile
Expected:
- Rating section visible
- "Reportar Usuario" button visible
- Can click button to report
```
**Status:** ⏳ Pending

---

#### Test 3.4.3: Report Button Click
```javascript
Test Case: Click "Reportar Usuario"
Expected:
- Navigate to Reportar_Usuario.html
- URL includes reportedUserId=X
```
**Status:** ⏳ Pending

---

## PART 4: PERMISSION & SECURITY TESTING

### Test 4.1: Authentication
```javascript
Test Cases:
- Cannot access rating pages without login ✅
- Cannot access report pages without login ✅
- Cannot access admin pages as non-admin ✅
- Cannot access admin pages as tutor ✅
- Can access admin pages as admin ✅
```
**Status:** ⏳ Pending

---

### Test 4.2: Authorization
```javascript
Test Cases:
- Student can create rating ✅
- Student can view own ratings ✅
- Student cannot delete others' ratings ✅
- Tutor cannot rate themselves ✅
- Student cannot report themselves ✅
- Admin can view all reports ✅
- Admin can update report status ✅
- Non-admin cannot update reports ✅
```
**Status:** ⏳ Pending

---

### Test 4.3: Data Validation
```javascript
Test Cases:
- Rating score must be 1-5 ✅
- Comment must be 0-500 chars ✅
- Report reason must be valid ✅
- Report description must be 20-1000 chars ✅
- Required fields enforced ✅
- Invalid data rejected ✅
```
**Status:** ⏳ Pending

---

## PART 5: PERFORMANCE TESTING

### Test 5.1: Loading Times
```javascript
Test Cases:
- Calificar_Sesion.html loads < 2 seconds
- Reportar_Usuario.html loads < 2 seconds
- Ver_Calificaciones.html loads < 2 seconds
- Admin_Reportes.html loads < 3 seconds (with data)
```
**Status:** ⏳ Pending

---

### Test 5.2: API Response Times
```javascript
Test Cases:
- GET /ratings/average/:userId < 500ms
- GET /ratings/user/:userId < 1000ms (paginated)
- GET /reports < 1000ms (paginated)
- GET /reports/stats < 500ms
```
**Status:** ⏳ Pending

---

## PART 6: ERROR HANDLING

### Test 6.1: Network Errors
```javascript
Test Cases:
- Handle offline mode gracefully ✅
- Show error message if server down ✅
- Retry button appears on failure ✅
- No crashes, graceful degradation ✅
```
**Status:** ⏳ Pending

---

### Test 6.2: Input Errors
```javascript
Test Cases:
- Invalid email: Show error
- Empty required field: Show error
- Character limit exceeded: Prevent input
- Invalid selection: Show error
```
**Status:** ⏳ Pending

---

### Test 6.3: Server Errors
```javascript
Test Cases:
- 400 Bad Request: Show error details
- 401 Unauthorized: Redirect to login
- 403 Forbidden: Show permission error
- 404 Not Found: Show "not found" message
- 500 Server Error: Show generic error
```
**Status:** ⏳ Pending

---

## SUMMARY

Total Tests: **100+**

### By Category:
- Backend Tests: 11
- Frontend Tests: 20+
- Integration Tests: 15
- Permission Tests: 15+
- Performance Tests: 8
- Error Handling Tests: 10+

### Test Execution Status:
- Not Started: 100+
- In Progress: 0
- Completed: 0
- Failed: 0

---

## Testing Timeline

**Estimated Duration:** 4-6 hours

1. Backend API Testing: 1-2 hours
2. Frontend Page Testing: 1-2 hours
3. Integration Testing: 1 hour
4. Security Testing: 30 mins
5. Performance Testing: 30 mins
6. Bug Fixes (if needed): 1-2 hours

---

## Sign-Off Criteria

✅ All backend endpoints respond correctly
✅ All frontend pages load without errors
✅ All integrations work end-to-end
✅ All permissions enforced correctly
✅ All validations work as expected
✅ All error messages clear and helpful
✅ No console errors
✅ No 404s or 500s
✅ Responsive on mobile devices
✅ Performance acceptable

---

**Testing Started:** 2025-11-15
**Status:** READY TO TEST
