# ApniSec Architecture Documentation

## Overview

ApniSec is a full-stack cybersecurity application built with a modern, scalable architecture that follows Object-Oriented Programming (OOP) principles. The application features a dual-server setup with a Next.js frontend and Express.js backend, providing robust authentication, issue management, and email notification systems.

## System Architecture

### High-Level Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│                 │    │                 │    │                 │
│   Frontend      │    │   Backend API   │    │   Database      │
│   (Next.js)     │◄──►│   (Express.js)  │◄──►│   (PostgreSQL)  │
│   Port: 3000    │    │   Port: 3001    │    │   (Supabase)    │
│                 │    │                 │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │
                                ▼
                       ┌─────────────────┐
                       │                 │
                       │  Email Service  │
                       │    (Resend)     │
                       │                 │
                       └─────────────────┘
```

### Component Breakdown

1. **Frontend (Next.js)**: User interface and client-side logic
2. **Backend API (Express.js)**: Business logic and data processing
3. **Database (PostgreSQL)**: Data persistence layer
4. **Email Service (Resend)**: Email notifications and communications

## Frontend Architecture (Next.js)

### Technology Stack
- **Next.js 15+** with App Router
- **React 19+** with modern hooks
- **TypeScript** for type safety
- **Tailwind CSS** for styling
- **Lucide React** for icons

### Directory Structure

```
src/
├── app/                    # Next.js App Router
│   ├── (auth)/            # Authentication pages
│   │   ├── login/         # Login page
│   │   └── register/      # Registration page
│   ├── dashboard/         # Protected dashboard
│   ├── profile/           # User profile management
│   ├── forgot-password/   # Password reset request
│   ├── reset-password/    # Password reset form
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Landing page
│   ├── robots.ts          # SEO robots configuration
│   └── sitemap.ts         # SEO sitemap generation
├── components/            # Reusable components
│   ├── ui/               # Base UI components
│   │   └── Button.tsx    # Custom button component
│   ├── Navbar.tsx        # Navigation component
│   └── ProtectedRoute.tsx # Route protection wrapper
├── contexts/             # React contexts
│   └── AuthContext.tsx   # Authentication state management
└── lib/
    └── utils.ts          # Utility functions
```

### Key Frontend Components

#### 1. Authentication Context (`AuthContext.tsx`)
- Manages global authentication state
- Handles token storage and refresh
- Provides authentication methods to components

```typescript
interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  register: (userData: RegisterData) => Promise<void>
  loading: boolean
}
```

#### 2. Protected Routes (`ProtectedRoute.tsx`)
- Wraps protected pages
- Redirects unauthenticated users to login
- Handles loading states during authentication checks

#### 3. Navigation (`Navbar.tsx`)
- Responsive navigation component
- Shows different options based on authentication state
- Includes user profile dropdown and logout functionality

### Frontend Features

- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **Dark Theme**: Professional dark color scheme (slate-900/800)
- **Real-time Updates**: Dynamic content updates without page refresh
- **Form Validation**: Client-side validation with error handling
- **Loading States**: User feedback during API calls
- **Error Handling**: Comprehensive error display and recovery

## Backend Architecture (Express.js)

### Technology Stack
- **Express.js** for HTTP server
- **Prisma ORM** for database operations
- **JWT** for authentication
- **bcryptjs** for password hashing
- **Zod** for input validation
- **Resend** for email services

### Object-Oriented Architecture

The backend follows strict OOP principles with clear separation of concerns:

```
Backend Architecture (OOP)
├── Handlers/              # Request/Response handling
│   ├── AuthHandler        # Authentication endpoints
│   ├── UserHandler        # User management endpoints
│   └── IssueHandler       # Issue management endpoints
├── Services/              # Business logic layer
│   ├── AuthService        # Authentication business logic
│   ├── IssueService       # Issue management logic
│   └── EmailService       # Email sending and templates
├── Repositories/          # Data access layer
│   ├── UserRepository     # User database operations
│   └── IssueRepository    # Issue database operations
├── Validators/            # Input validation
│   ├── AuthValidator      # Authentication data validation
│   └── IssueValidator     # Issue data validation
├── Utils/                 # Utility classes
│   ├── RateLimiter        # Rate limiting implementation
│   ├── JWTUtils           # JWT token management
│   └── PasswordUtils      # Password hashing/verification
└── Errors/                # Custom error classes
    ├── AppError           # Base error class
    ├── ValidationError    # Input validation errors
    ├── AuthenticationError # Authentication errors
    └── RateLimitError     # Rate limiting errors
```

### Core Classes

#### 1. Handlers Layer
Responsible for HTTP request/response handling and routing.

```typescript
class AuthHandler {
  async register(req: Request, res: Response): Promise<void>
  async login(req: Request, res: Response): Promise<void>
  async getCurrentUser(req: Request, res: Response): Promise<void>
  async forgotPassword(req: Request, res: Response): Promise<void>
  async resetPassword(req: Request, res: Response): Promise<void>
}
```

#### 2. Services Layer
Contains business logic and orchestrates operations between different components.

```typescript
class AuthService {
  async registerUser(userData: CreateUserData): Promise<User>
  async authenticateUser(email: string, password: string): Promise<AuthResult>
  async generateTokens(user: User): Promise<TokenPair>
  async validateToken(token: string): Promise<JWTPayload>
}
```

#### 3. Repositories Layer
Handles all database operations and data persistence.

```typescript
class UserRepository {
  async create(userData: CreateUserData): Promise<User>
  async findByEmail(email: string): Promise<User | null>
  async findById(id: string): Promise<User | null>
  async update(id: string, data: UpdateUserData): Promise<User>
  async delete(id: string): Promise<void>
}
```

#### 4. Validators Layer
Validates input data using Zod schemas.

```typescript
class AuthValidator {
  static validateRegistration(data: unknown): CreateUserData
  static validateLogin(data: unknown): LoginData
  static validatePasswordReset(data: unknown): PasswordResetData
}
```

#### 5. Utils Layer
Provides utility functions and helper classes.

```typescript
class RateLimiter {
  static getInstance(): RateLimiter
  async checkRateLimit(identifier: string, limit: number): Promise<RateLimitResult>
  async enforceRateLimit(identifier: string, limit: number): Promise<void>
}
```

### Middleware Architecture

The backend uses a layered middleware approach:

1. **CORS Middleware**: Handles cross-origin requests
2. **Body Parser**: Parses JSON request bodies
3. **Rate Limiting**: Applies rate limits based on endpoint type
4. **Authentication**: Validates JWT tokens for protected routes
5. **Validation**: Validates request data using Zod schemas
6. **Error Handling**: Catches and formats errors consistently

## Database Architecture

### Database Schema

The application uses PostgreSQL with Prisma ORM for type-safe database operations.

```prisma
model User {
  id        String   @id @default(cuid())
  email     String   @unique
  name      String
  password  String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  // Relations
  issues    Issue[]
  
  @@map("users")
}

model Issue {
  id          String    @id @default(cuid())
  type        IssueType
  title       String
  description String
  priority    Priority  @default(MEDIUM)
  status      Status    @default(OPEN)
  userId      String
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
  
  // Relations
  user        User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@map("issues")
}
```

### Data Models

#### User Model
- **Primary Key**: CUID for unique identification
- **Email**: Unique constraint for authentication
- **Password**: Hashed using bcrypt (12 rounds)
- **Timestamps**: Automatic creation and update tracking
- **Relations**: One-to-many with Issues

#### Issue Model
- **Primary Key**: CUID for unique identification
- **Type**: Enum (CLOUD_SECURITY, RETEAM_ASSESSMENT, VAPT)
- **Priority**: Enum (LOW, MEDIUM, HIGH, CRITICAL)
- **Status**: Enum (OPEN, IN_PROGRESS, RESOLVED, CLOSED)
- **User Relation**: Foreign key with cascade delete

### Database Operations

All database operations are handled through Prisma ORM, providing:
- **Type Safety**: Compile-time type checking
- **Query Optimization**: Efficient SQL generation
- **Migration Management**: Version-controlled schema changes
- **Connection Pooling**: Optimized database connections

## Security Architecture

### Authentication & Authorization

#### JWT Token System
- **Access Tokens**: Short-lived (1 hour) for API access
- **Refresh Tokens**: Long-lived (7 days) for token renewal
- **Token Payload**: Contains user ID and email
- **Secure Storage**: HttpOnly cookies (recommended) or localStorage

#### Password Security
- **Hashing**: bcrypt with 12 rounds
- **Validation**: Strong password requirements
- **Reset Tokens**: Time-limited, single-use tokens
- **Secure Transmission**: HTTPS in production

### Rate Limiting

#### Multi-Tier Rate Limiting
```typescript
interface RateLimitTiers {
  AUTH_ENDPOINTS: 20 requests per 15 minutes
  PASSWORD_RESET: 10 requests per 15 minutes
  REGULAR_API: 100 requests per 15 minutes
  DEBUG_ENDPOINTS: 200 requests per 15 minutes
}
```

#### Implementation Features
- **In-Memory Storage**: Fast access with automatic cleanup
- **IP and User Tracking**: Dual identification system
- **Standard Headers**: X-RateLimit-* headers in responses
- **Graceful Degradation**: Proper 429 responses with retry information

### Input Validation

#### Zod Schema Validation
- **Type Safety**: Runtime type checking
- **Custom Validators**: Email, password strength, etc.
- **Error Messages**: User-friendly validation errors
- **Sanitization**: Input cleaning and normalization

### Error Handling

#### Custom Error Classes
```typescript
class AppError extends Error {
  statusCode: number
  isOperational: boolean
}

class ValidationError extends AppError // 400
class AuthenticationError extends AppError // 401
class AuthorizationError extends AppError // 403
class NotFoundError extends AppError // 404
class RateLimitError extends AppError // 429
```

## Email Architecture

### Email Service Integration

#### Resend Integration
- **API-Based**: RESTful email sending
- **Template System**: HTML email templates
- **Delivery Tracking**: Email ID tracking
- **Error Handling**: Comprehensive error logging

#### Email Types and Triggers

1. **Welcome Email**: User registration
2. **Issue Creation**: New issue created
3. **Issue Update**: Issue status/priority changed
4. **Profile Update**: User profile modified
5. **Password Reset**: Password reset requested

#### Email Templates

All emails use professional HTML templates with:
- **Responsive Design**: Mobile-friendly layouts
- **Brand Consistency**: ApniSec styling and colors
- **Security Features**: Unsubscribe links, security notices
- **Call-to-Action**: Clear buttons and links

### Email Configuration

#### Development Setup
```env
FROM_EMAIL="onboarding@resend.dev"  # Testing only
RESEND_API_KEY="re_test_key"
```

#### Production Setup
```env
FROM_EMAIL="info@apnisec.com"       # Requires domain verification
RESEND_API_KEY="re_production_key"
```

## Performance Architecture

### Frontend Performance

#### Optimization Strategies
- **Code Splitting**: Automatic route-based splitting
- **Image Optimization**: Next.js Image component
- **Static Generation**: Pre-rendered pages where possible
- **Caching**: Browser and CDN caching strategies

#### Bundle Optimization
- **Tree Shaking**: Unused code elimination
- **Minification**: Production build optimization
- **Compression**: Gzip/Brotli compression
- **Lazy Loading**: Component-level lazy loading

### Backend Performance

#### Database Optimization
- **Connection Pooling**: Prisma connection management
- **Query Optimization**: Efficient database queries
- **Indexing**: Proper database indexes
- **Caching**: In-memory caching for frequently accessed data

#### API Performance
- **Rate Limiting**: Prevents API abuse
- **Compression**: Response compression
- **Efficient Serialization**: Optimized JSON responses
- **Error Handling**: Fast error responses

## Scalability Architecture

### Horizontal Scaling

#### Frontend Scaling
- **CDN Distribution**: Global content delivery
- **Static Asset Optimization**: Optimized asset delivery
- **Edge Computing**: Edge-side rendering capabilities
- **Load Balancing**: Multiple frontend instances

#### Backend Scaling
- **Stateless Design**: No server-side session storage
- **Database Scaling**: Read replicas and sharding
- **Microservices Ready**: Modular OOP architecture
- **Container Support**: Docker-ready deployment

### Monitoring & Observability

#### Logging Strategy
- **Structured Logging**: JSON-formatted logs
- **Error Tracking**: Comprehensive error logging
- **Performance Metrics**: Response time tracking
- **User Activity**: Authentication and API usage logs

#### Health Monitoring
- **API Health Checks**: Endpoint availability monitoring
- **Database Health**: Connection and query monitoring
- **Email Service**: Delivery success tracking
- **Rate Limiting**: Usage pattern monitoring

## Deployment Architecture

### Development Environment
```
Frontend: http://localhost:3000 (Next.js dev server)
Backend:  http://localhost:3001 (Express.js server)
Database: Supabase PostgreSQL (cloud)
Email:    Resend (onboarding@resend.dev)
```

### Production Environment
```
Frontend: Vercel/Netlify (Static deployment)
Backend:  Railway/Heroku (Container deployment)
Database: Supabase/AWS RDS (Managed PostgreSQL)
Email:    Resend (info@apnisec.com with verified domain)
```

### Environment Configuration

#### Development
- **Hot Reloading**: Automatic code updates
- **Debug Logging**: Verbose logging for development
- **Test Data**: Sample data for testing
- **Local Database**: Optional local PostgreSQL

#### Production
- **Optimized Builds**: Minified and compressed
- **Environment Variables**: Secure configuration
- **SSL/TLS**: HTTPS encryption
- **Monitoring**: Production monitoring and alerting

## Testing Architecture

### Frontend Testing
- **Unit Tests**: Component testing with Jest
- **Integration Tests**: Page-level testing
- **E2E Tests**: Full user flow testing
- **Visual Testing**: UI consistency testing

### Backend Testing
- **Unit Tests**: Individual class testing
- **Integration Tests**: API endpoint testing
- **Database Tests**: Repository layer testing
- **Email Tests**: Email service testing

### Test Scripts
```bash
test-api.js           # API endpoint testing
test-email-debug.js   # Email functionality testing
test-rate-limit.js    # Rate limiting testing
test-registration.js  # Registration flow testing
```

## Security Considerations

### Data Protection
- **Encryption**: Data encryption at rest and in transit
- **Input Sanitization**: XSS and injection prevention
- **CORS Configuration**: Proper cross-origin settings
- **Headers**: Security headers implementation

### Authentication Security
- **Token Expiration**: Short-lived access tokens
- **Refresh Rotation**: Refresh token rotation
- **Brute Force Protection**: Rate limiting on auth endpoints
- **Password Policies**: Strong password requirements

### API Security
- **Rate Limiting**: Comprehensive rate limiting
- **Input Validation**: Strict input validation
- **Error Handling**: Secure error messages
- **Logging**: Security event logging

## Future Architecture Considerations

### Planned Enhancements
- **Redis Integration**: Distributed caching and rate limiting
- **Microservices**: Service decomposition for scaling
- **Event-Driven Architecture**: Asynchronous processing
- **Advanced Monitoring**: APM and observability tools

### Scalability Improvements
- **Database Sharding**: Horizontal database scaling
- **Message Queues**: Asynchronous task processing
- **CDN Integration**: Global content delivery
- **Auto-scaling**: Dynamic resource allocation

This architecture provides a solid foundation for a scalable, secure, and maintainable cybersecurity application while following modern development best practices and OOP principles.