# ApniSec API Documentation

## Overview

The ApniSec API is a RESTful service built with Express.js that provides authentication, user management, and issue tracking functionality for cybersecurity services. The API runs on port 3001 and features comprehensive rate limiting, email notifications, and JWT-based authentication.

## Base URL

```
http://localhost:3001
```

## Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## Rate Limiting

All endpoints are rate-limited with the following tiers:

- **🔐 Authentication Endpoints**: 20 requests per 15 minutes
- **🔑 Password Reset Endpoints**: 10 requests per 15 minutes  
- **📊 Regular API Endpoints**: 100 requests per 15 minutes
- **🧪 Debug Endpoints**: 200 requests per 15 minutes

### Rate Limit Headers

All responses include rate limiting headers:

```http
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1640995200
```

### Rate Limit Exceeded Response

When rate limit is exceeded, the API returns:

```http
HTTP/1.1 429 Too Many Requests
Content-Type: application/json

{
  "success": false,
  "error": "Rate limit exceeded",
  "message": "Rate limit exceeded. Try again after 2024-01-01T12:00:00.000Z",
  "retryAfter": 300
}
```

## API Endpoints

### 🔐 Authentication Endpoints

#### Register User

Creates a new user account and sends a welcome email.

```http
POST /api/auth/register
```

**Rate Limit**: 20 requests per 15 minutes

**Request Body**:
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePassword123!"
}
```

**Response** (201 Created):
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "clx1234567890",
      "name": "John Doe",
      "email": "john@example.com",
      "createdAt": "2024-01-01T12:00:00.000Z",
      "updatedAt": "2024-01-01T12:00:00.000Z"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "message": "User registered successfully"
}
```

**Email Notification**: 📧 Welcome email sent to user

**Error Responses**:
- `400 Bad Request`: Invalid input data or user already exists
- `429 Too Many Requests`: Rate limit exceeded
- `500 Internal Server Error`: Server error

---

#### Login User

Authenticates a user and returns JWT tokens.

```http
POST /api/auth/login
```

**Rate Limit**: 20 requests per 15 minutes

**Request Body**:
```json
{
  "email": "john@example.com",
  "password": "SecurePassword123!"
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "clx1234567890",
      "name": "John Doe",
      "email": "john@example.com"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "message": "Login successful"
}
```

**Error Responses**:
- `400 Bad Request`: Invalid credentials
- `429 Too Many Requests`: Rate limit exceeded
- `500 Internal Server Error`: Server error

---

#### Get Current User

Returns the currently authenticated user's information.

```http
GET /api/auth/me
```

**Rate Limit**: 100 requests per 15 minutes
**Authentication**: Required

**Headers**:
```http
Authorization: Bearer <access-token>
```

**Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "clx1234567890",
      "name": "John Doe",
      "email": "john@example.com",
      "createdAt": "2024-01-01T12:00:00.000Z",
      "updatedAt": "2024-01-01T12:00:00.000Z"
    }
  }
}
```

**Error Responses**:
- `401 Unauthorized`: Invalid or missing token
- `429 Too Many Requests`: Rate limit exceeded
- `500 Internal Server Error`: Server error

---

### 🔑 Password Reset Endpoints

#### Request Password Reset

Sends a password reset email to the user.

```http
POST /api/auth/forgot-password
```

**Rate Limit**: 10 requests per 15 minutes

**Request Body**:
```json
{
  "email": "john@example.com"
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "message": "Password reset email sent"
}
```

**Email Notification**: 📧 Password reset email with secure token

**Error Responses**:
- `400 Bad Request`: Invalid email or user not found
- `429 Too Many Requests`: Rate limit exceeded
- `500 Internal Server Error`: Server error

---

#### Reset Password

Resets the user's password using a reset token.

```http
POST /api/auth/reset-password
```

**Rate Limit**: 10 requests per 15 minutes

**Request Body**:
```json
{
  "token": "reset-token-from-email",
  "newPassword": "NewSecurePassword123!"
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "message": "Password reset successfully"
}
```

**Error Responses**:
- `400 Bad Request`: Invalid or expired token
- `429 Too Many Requests`: Rate limit exceeded
- `500 Internal Server Error`: Server error

---

### 👤 User Profile Endpoints

#### Get User Profile

Returns the user's profile information.

```http
GET /api/users/profile
```

**Rate Limit**: 100 requests per 15 minutes
**Authentication**: Required

**Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "clx1234567890",
      "name": "John Doe",
      "email": "john@example.com",
      "createdAt": "2024-01-01T12:00:00.000Z",
      "updatedAt": "2024-01-01T12:00:00.000Z"
    }
  }
}
```

---

#### Update User Profile

Updates the user's profile information.

```http
PUT /api/users/profile
```

**Rate Limit**: 100 requests per 15 minutes
**Authentication**: Required

**Request Body**:
```json
{
  "name": "John Smith",
  "email": "johnsmith@example.com"
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "clx1234567890",
      "name": "John Smith",
      "email": "johnsmith@example.com",
      "updatedAt": "2024-01-01T12:30:00.000Z"
    }
  },
  "message": "Profile updated successfully"
}
```

**Email Notification**: 📧 Profile update confirmation email

---

#### Get User Statistics

Returns statistics about the user's issues and activity.

```http
GET /api/users/stats
```

**Rate Limit**: 100 requests per 15 minutes
**Authentication**: Required

**Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "stats": {
      "totalIssues": 15,
      "resolvedIssues": 8,
      "activeIssues": 7,
      "issuesByType": {
        "CLOUD_SECURITY": 5,
        "RETEAM_ASSESSMENT": 4,
        "VAPT": 6
      },
      "issuesByStatus": {
        "OPEN": 3,
        "IN_PROGRESS": 4,
        "RESOLVED": 8,
        "CLOSED": 0
      }
    }
  }
}
```

---

### 🎯 Issues Management Endpoints

#### List User Issues

Returns a list of issues created by the authenticated user.

```http
GET /api/issues
```

**Rate Limit**: 100 requests per 15 minutes
**Authentication**: Required

**Query Parameters**:
- `type` (optional): Filter by issue type (`CLOUD_SECURITY`, `RETEAM_ASSESSMENT`, `VAPT`)
- `status` (optional): Filter by status (`OPEN`, `IN_PROGRESS`, `RESOLVED`, `CLOSED`)
- `priority` (optional): Filter by priority (`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`)

**Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "issues": [
      {
        "id": "clx9876543210",
        "type": "VAPT",
        "title": "Web Application Security Assessment",
        "description": "Comprehensive security testing of our web application",
        "priority": "HIGH",
        "status": "IN_PROGRESS",
        "userId": "clx1234567890",
        "createdAt": "2024-01-01T10:00:00.000Z",
        "updatedAt": "2024-01-01T11:00:00.000Z"
      }
    ]
  }
}
```

---

#### Create New Issue

Creates a new security issue and sends a notification email.

```http
POST /api/issues
```

**Rate Limit**: 100 requests per 15 minutes
**Authentication**: Required

**Request Body**:
```json
{
  "type": "VAPT",
  "title": "Web Application Security Assessment",
  "description": "Comprehensive security testing of our web application",
  "priority": "HIGH"
}
```

**Response** (201 Created):
```json
{
  "success": true,
  "data": {
    "issue": {
      "id": "clx9876543210",
      "type": "VAPT",
      "title": "Web Application Security Assessment",
      "description": "Comprehensive security testing of our web application",
      "priority": "HIGH",
      "status": "OPEN",
      "userId": "clx1234567890",
      "createdAt": "2024-01-01T12:00:00.000Z",
      "updatedAt": "2024-01-01T12:00:00.000Z"
    }
  },
  "message": "Issue created successfully"
}
```

**Email Notification**: 📧 Issue creation notification with full details

**Issue Types**:
- `CLOUD_SECURITY`: Cloud infrastructure security assessments
- `RETEAM_ASSESSMENT`: Security team evaluation requests
- `VAPT`: Vulnerability Assessment and Penetration Testing

**Priority Levels**:
- `LOW`: Low priority issues
- `MEDIUM`: Medium priority issues
- `HIGH`: High priority issues
- `CRITICAL`: Critical security issues

---

#### Get Single Issue

Returns details of a specific issue.

```http
GET /api/issues/{id}
```

**Rate Limit**: 100 requests per 15 minutes
**Authentication**: Required

**Path Parameters**:
- `id`: Issue ID

**Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "issue": {
      "id": "clx9876543210",
      "type": "VAPT",
      "title": "Web Application Security Assessment",
      "description": "Comprehensive security testing of our web application",
      "priority": "HIGH",
      "status": "IN_PROGRESS",
      "userId": "clx1234567890",
      "createdAt": "2024-01-01T10:00:00.000Z",
      "updatedAt": "2024-01-01T11:00:00.000Z"
    }
  }
}
```

**Error Responses**:
- `404 Not Found`: Issue not found or not owned by user

---

#### Update Issue

Updates an existing issue and sends a notification email.

```http
PUT /api/issues/{id}
```

**Rate Limit**: 100 requests per 15 minutes
**Authentication**: Required

**Path Parameters**:
- `id`: Issue ID

**Request Body**:
```json
{
  "title": "Updated Web Application Security Assessment",
  "description": "Updated description with more details",
  "priority": "CRITICAL",
  "status": "IN_PROGRESS"
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "issue": {
      "id": "clx9876543210",
      "type": "VAPT",
      "title": "Updated Web Application Security Assessment",
      "description": "Updated description with more details",
      "priority": "CRITICAL",
      "status": "IN_PROGRESS",
      "userId": "clx1234567890",
      "createdAt": "2024-01-01T10:00:00.000Z",
      "updatedAt": "2024-01-01T12:30:00.000Z"
    }
  },
  "message": "Issue updated successfully"
}
```

**Email Notification**: 📧 Issue update notification with changes

**Status Options**:
- `OPEN`: Newly created, awaiting review
- `IN_PROGRESS`: Currently being worked on
- `RESOLVED`: Issue has been resolved
- `CLOSED`: Issue is closed and archived

---

#### Delete Issue

Deletes an existing issue.

```http
DELETE /api/issues/{id}
```

**Rate Limit**: 100 requests per 15 minutes
**Authentication**: Required

**Path Parameters**:
- `id`: Issue ID

**Response** (200 OK):
```json
{
  "success": true,
  "message": "Issue deleted successfully"
}
```

**Error Responses**:
- `404 Not Found`: Issue not found or not owned by user

---

### 🧪 Debug Endpoints

#### Test Email Functionality

Sends a test email to verify email configuration.

```http
POST /api/debug/email
```

**Rate Limit**: 200 requests per 15 minutes

**Request Body**:
```json
{
  "to": "test@example.com",
  "subject": "Test Email",
  "message": "This is a test email"
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "message": "Debug email sent",
  "result": {
    "data": {
      "id": "email-id-from-resend"
    }
  }
}
```

---

#### Test DELETE Endpoint

Simple endpoint to test DELETE request functionality.

```http
DELETE /api/test-delete
```

**Rate Limit**: 200 requests per 15 minutes

**Response** (200 OK):
```json
{
  "success": true,
  "message": "DELETE test successful"
}
```

---

## Error Handling

### Standard Error Response Format

All errors follow this format:

```json
{
  "success": false,
  "error": "Error type",
  "message": "Detailed error message"
}
```

### HTTP Status Codes

- `200 OK`: Request successful
- `201 Created`: Resource created successfully
- `400 Bad Request`: Invalid request data
- `401 Unauthorized`: Authentication required or invalid
- `403 Forbidden`: Access denied
- `404 Not Found`: Resource not found
- `429 Too Many Requests`: Rate limit exceeded
- `500 Internal Server Error`: Server error

### Common Error Types

- `ValidationError`: Invalid input data
- `AuthenticationError`: Authentication failed
- `AuthorizationError`: Access denied
- `NotFoundError`: Resource not found
- `RateLimitError`: Rate limit exceeded

---

## Email Notifications

The API automatically sends email notifications for various actions:

### 📧 Email Types

1. **Welcome Email**: Sent when a user registers
2. **Issue Creation**: Sent when a new issue is created
3. **Issue Update**: Sent when an issue is updated
4. **Profile Update**: Sent when profile is updated
5. **Password Reset**: Sent for password reset requests

### Email Configuration

- **Testing**: Uses `onboarding@resend.dev` (only delivers to account owner)
- **Production**: Uses `info@apnisec.com` (requires domain verification)

### Email Templates

All emails use professional HTML templates with:
- ApniSec branding
- Responsive design
- Clear call-to-action buttons
- Security notices
- Professional styling

---

## SDK Examples

### JavaScript/Node.js

```javascript
const axios = require('axios');

const api = axios.create({
  baseURL: 'http://localhost:3001',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Set auth token
api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

// Register user
const registerUser = async (userData) => {
  try {
    const response = await api.post('/api/auth/register', userData);
    return response.data;
  } catch (error) {
    console.error('Registration failed:', error.response.data);
    throw error;
  }
};

// Create issue
const createIssue = async (issueData) => {
  try {
    const response = await api.post('/api/issues', issueData);
    return response.data;
  } catch (error) {
    console.error('Issue creation failed:', error.response.data);
    throw error;
  }
};
```

### cURL Examples

```bash
# Register user
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "SecurePassword123!"
  }'

# Login user
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePassword123!"
  }'

# Create issue (with auth token)
curl -X POST http://localhost:3001/api/issues \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "type": "VAPT",
    "title": "Security Assessment",
    "description": "Comprehensive security testing",
    "priority": "HIGH"
  }'
```

---

## Testing

### Test Scripts

The API includes comprehensive test scripts:

- `test-api.js`: Test all API endpoints
- `test-email-debug.js`: Test email functionality
- `test-rate-limit.js`: Test rate limiting
- `test-registration-email.js`: Test registration flow

### Running Tests

```bash
# Start the API server
node server.js

# Run specific tests
node test-api.js
node test-email-debug.js
node test-rate-limit.js
```

---

## Changelog

### Version 1.0.0
- Initial API release
- JWT authentication
- User management
- Issue tracking
- Email notifications
- Rate limiting
- Comprehensive error handling

---

## Support

For API support and questions:
- **Email**: support@apnisec.com
- **Documentation**: Check this API documentation
- **Issues**: Create a GitHub issue for bugs or feature requests