# API Documentation - HayStudyante

## Base URL

```
http://localhost:3000/api
```

## Authentication

Most endpoints require authentication using JWT tokens. Include the token in the Authorization header:

```
Authorization: Bearer <your_token>
```

## Endpoints

### Authentication

#### POST /auth/register

Register a new user account.

**Request Body:**
```json
{
  "email": "student@example.com",
  "password": "securepassword123",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Response (201):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid-here",
    "email": "student@example.com",
    "firstName": "John",
    "lastName": "Doe"
  }
}
```

---

#### POST /auth/login

Login to an existing account.

**Request Body:**
```json
{
  "email": "student@example.com",
  "password": "securepassword123"
}
```

**Response (200):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid-here",
    "email": "student@example.com",
    "firstName": "John",
    "lastName": "Doe"
  }
}
```

---

#### POST /auth/canvas-token

Update your personal Canvas API token.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "canvasToken": "your-canvas-api-token-here"
}
```

**Response (200):**
```json
{
  "message": "Canvas token updated successfully"
}
```

---

### Tasks

#### GET /tasks

Get all tasks with optional filters.

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `courseId` (optional): Filter by course ID
- `status` (optional): Filter by status (NOT_STARTED, IN_PROGRESS, SUBMITTED, OVERDUE)
- `source` (optional): Filter by source (CANVAS, MANUAL)
- `startDate` (optional): Filter tasks due after this date (ISO 8601)
- `endDate` (optional): Filter tasks due before this date (ISO 8601)

**Example Request:**
```
GET /api/tasks?status=NOT_STARTED&source=CANVAS
```

**Response (200):**
```json
[
  {
    "id": "uuid-here",
    "title": "Complete Assignment 1",
    "description": "Read chapters 1-3 and answer questions",
    "dueDate": "2025-12-31T23:59:59.000Z",
    "status": "NOT_STARTED",
    "source": "CANVAS",
    "notes": "Focus on chapter 2",
    "priority": 0,
    "canvasId": "12345",
    "canvasUrl": "https://canvas.edu/courses/123/assignments/12345",
    "points": 100,
    "courseId": "course-uuid",
    "course": {
      "id": "course-uuid",
      "name": "Introduction to Computer Science",
      "code": "CS101",
      "color": "#3B82F6"
    },
    "userId": "user-uuid",
    "createdAt": "2025-12-01T10:00:00.000Z",
    "updatedAt": "2025-12-26T15:30:00.000Z"
  }
]
```

---

#### GET /tasks/:id

Get a specific task by ID.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "id": "uuid-here",
  "title": "Complete Assignment 1",
  "description": "Read chapters 1-3 and answer questions",
  "dueDate": "2025-12-31T23:59:59.000Z",
  "status": "NOT_STARTED",
  "source": "CANVAS",
  "notes": "Focus on chapter 2",
  "priority": 0,
  "courseId": "course-uuid",
  "course": {
    "id": "course-uuid",
    "name": "Introduction to Computer Science",
    "code": "CS101"
  }
}
```

---

#### POST /tasks

Create a new manual task.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "title": "Study for Midterm",
  "description": "Review all lecture notes and practice problems",
  "dueDate": "2025-12-30T23:59:59.000Z",
  "courseId": "course-uuid",
  "notes": "Focus on topics from weeks 5-8",
  "priority": 1
}
```

**Response (201):**
```json
{
  "id": "new-uuid",
  "title": "Study for Midterm",
  "description": "Review all lecture notes and practice problems",
  "dueDate": "2025-12-30T23:59:59.000Z",
  "status": "NOT_STARTED",
  "source": "MANUAL",
  "notes": "Focus on topics from weeks 5-8",
  "priority": 1,
  "courseId": "course-uuid",
  "userId": "user-uuid",
  "createdAt": "2025-12-26T16:00:00.000Z",
  "updatedAt": "2025-12-26T16:00:00.000Z"
}
```

---

#### PUT /tasks/:id

Update an existing task.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body (all fields optional):**
```json
{
  "status": "IN_PROGRESS",
  "notes": "Started working on this today",
  "priority": 2
}
```

**Response (200):**
```json
{
  "id": "task-uuid",
  "title": "Study for Midterm",
  "status": "IN_PROGRESS",
  "notes": "Started working on this today",
  "priority": 2,
  ...
}
```

---

#### DELETE /tasks/:id

Delete a manual task. Canvas tasks cannot be deleted.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (204):**
```
No content
```

**Error (400) - If trying to delete Canvas task:**
```json
{
  "error": "Cannot delete Canvas tasks"
}
```

---

#### GET /tasks/stats

Get dashboard statistics.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "dueToday": 3,
  "dueThisWeek": 8,
  "overdue": 2,
  "total": 24
}
```

---

#### POST /tasks/sync

Sync tasks from Canvas LMS.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "synced": 15
}
```

**Error (400) - If Canvas token not configured:**
```json
{
  "error": "Canvas token not configured"
}
```

---

## Status Codes

- **200 OK**: Request succeeded
- **201 Created**: Resource created successfully
- **204 No Content**: Request succeeded with no response body
- **400 Bad Request**: Invalid request data
- **401 Unauthorized**: Missing or invalid authentication token
- **404 Not Found**: Resource not found
- **500 Internal Server Error**: Server error

## Error Response Format

All errors follow this format:

```json
{
  "error": "Error message here",
  "details": "Optional additional details"
}
```

## Rate Limiting

API requests are rate limited to:
- **100 requests per 15 minutes** per IP address

When rate limit is exceeded:

**Response (429):**
```json
{
  "error": "Too many requests, please try again later"
}
```

## Task Status Values

- `NOT_STARTED`: Task hasn't been started yet
- `IN_PROGRESS`: Currently working on the task
- `SUBMITTED`: Task has been completed and submitted
- `OVERDUE`: Task is past its due date and not submitted

## Task Source Values

- `CANVAS`: Task synced from Canvas LMS
- `MANUAL`: Task created manually by the user

## Interactive API Documentation

For interactive API testing and detailed schema information, visit:

```
http://localhost:3000/api-docs
```

This provides a Swagger UI interface for exploring and testing all endpoints.
