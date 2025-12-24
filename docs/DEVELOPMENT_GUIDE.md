# ApniSec Development Guide

## Overview

This guide provides comprehensive information for developers working on the ApniSec application. It covers development setup, coding standards, testing procedures, and contribution guidelines.

## Table of Contents

1. [Development Environment Setup](#development-environment-setup)
2. [Project Structure](#project-structure)
3. [Coding Standards](#coding-standards)
4. [Development Workflow](#development-workflow)
5. [Testing Guidelines](#testing-guidelines)
6. [Debugging](#debugging)
7. [Performance Optimization](#performance-optimization)
8. [Security Best Practices](#security-best-practices)
9. [Deployment](#deployment)
10. [Troubleshooting](#troubleshooting)

## Development Environment Setup

### Prerequisites

Ensure you have the following installed:

- **Node.js 18+** (LTS recommended)
- **npm** or **yarn** package manager
- **Git** for version control
- **PostgreSQL** (local) or **Supabase** account
- **Resend** account for email services
- **Code Editor** (VS Code recommended)

### Recommended VS Code Extensions

```json
{
  "recommendations": [
    "bradlc.vscode-tailwindcss",
    "esbenp.prettier-vscode",
    "ms-vscode.vscode-typescript-next",
    "prisma.prisma",
    "ms-vscode.vscode-json",
    "formulahendry.auto-rename-tag",
    "christian-kohler.path-intellisense"
  ]
}
```

### Environment Configuration

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd apnisec-app
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   ```bash
   cp .env.example .env
   ```

4. **Configure your `.env` file**:
   ```env
   # Database
   DATABASE_URL="postgresql://username:password@localhost:5432/apnisec_dev"
   
   # JWT Secrets (generate strong secrets)
   JWT_SECRET="your-super-secret-jwt-key-minimum-32-characters"
   JWT_REFRESH_SECRET="your-super-secret-refresh-key-minimum-32-characters"
   
   # Resend Email
   RESEND_API_KEY="re_your_resend_api_key"
   FROM_EMAIL="onboarding@resend.dev"  # For development
   
   # App Configuration
   NEXTAUTH_URL="http://localhost:3000"
   NEXTAUTH_SECRET="your-nextauth-secret-minimum-32-characters"
   ```

5. **Set up the database**:
   ```bash
   npx prisma migrate dev --name init
   npx prisma generate
   ```

6. **Start development servers**:
   ```bash
   # Terminal 1: Backend API server
   node server.js
   
   # Terminal 2: Frontend development server
   npm run dev
   ```

### Development Tools Setup

#### Prisma Studio (Database GUI)
```bash
npx prisma studio
```
Access at: http://localhost:5555

#### Database Seeding (Optional)
Create a seed script for development data:

```typescript
// prisma/seed.ts
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Create test users and issues
  const testUser = await prisma.user.create({
    data: {
      name: 'Test User',
      email: 'test@example.com',
      password: '$2a$12$hashed_password_here'
    }
  })
  
  await prisma.issue.create({
    data: {
      type: 'VAPT',
      title: 'Test Security Issue',
      description: 'This is a test issue for development',
      priority: 'MEDIUM',
      userId: testUser.id
    }
  })
}

main()
  .catch((e) => console.error(e))
  .finally(async () => await prisma.$disconnect())
```

Run seeding:
```bash
npx prisma db seed
```

## Project Structure

### Directory Organization

```
apnisec-app/
├── docs/                   # Documentation files
│   ├── API_DOCUMENTATION.md
│   ├── ARCHITECTURE.md
│   └── DEVELOPMENT_GUIDE.md
├── src/                    # Frontend source code
│   ├── app/               # Next.js App Router
│   │   ├── (auth)/        # Authentication pages group
│   │   ├── dashboard/     # Dashboard page
│   │   ├── profile/       # Profile page
│   │   ├── globals.css    # Global styles
│   │   ├── layout.tsx     # Root layout
│   │   └── page.tsx       # Landing page
│   ├── components/        # React components
│   │   ├── ui/           # Base UI components
│   │   ├── Navbar.tsx    # Navigation component
│   │   └── ProtectedRoute.tsx
│   ├── contexts/         # React contexts
│   │   └── AuthContext.tsx
│   └── lib/              # Utility functions
│       └── utils.ts
├── prisma/               # Database schema and migrations
│   ├── migrations/       # Database migrations
│   └── schema.prisma     # Database schema
├── server.js             # Express.js API server
├── test-*.js            # Test scripts
├── *.md                 # Documentation files
├── package.json         # Dependencies and scripts
├── tailwind.config.ts   # Tailwind CSS configuration
├── tsconfig.json        # TypeScript configuration
└── next.config.ts       # Next.js configuration
```

### File Naming Conventions

- **Components**: PascalCase (`UserProfile.tsx`)
- **Pages**: lowercase with hyphens (`forgot-password/page.tsx`)
- **Utilities**: camelCase (`authUtils.ts`)
- **Constants**: UPPER_SNAKE_CASE (`API_ENDPOINTS.ts`)
- **Types**: PascalCase with `.types.ts` suffix (`User.types.ts`)

## Coding Standards

### TypeScript Guidelines

#### Type Definitions
```typescript
// Define interfaces for all data structures
interface User {
  id: string
  name: string
  email: string
  createdAt: Date
  updatedAt: Date
}

// Use enums for fixed values
enum IssueType {
  CLOUD_SECURITY = 'CLOUD_SECURITY',
  RETEAM_ASSESSMENT = 'RETEAM_ASSESSMENT',
  VAPT = 'VAPT'
}

// Use generic types for reusable components
interface ApiResponse<T> {
  success: boolean
  data?: T
  message?: string
  error?: string
}
```

#### Function Signatures
```typescript
// Always specify return types
async function createUser(userData: CreateUserData): Promise<User> {
  // Implementation
}

// Use proper error handling
async function handleApiCall<T>(
  apiCall: () => Promise<T>
): Promise<ApiResponse<T>> {
  try {
    const data = await apiCall()
    return { success: true, data }
  } catch (error) {
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    }
  }
}
```

### React Component Guidelines

#### Component Structure
```typescript
// Use functional components with TypeScript
interface UserProfileProps {
  userId: string
  onUpdate?: (user: User) => void
}

export default function UserProfile({ userId, onUpdate }: UserProfileProps) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Custom hooks for logic separation
  const { updateUser } = useUserOperations()

  // Effect hooks
  useEffect(() => {
    fetchUser()
  }, [userId])

  // Event handlers
  const handleUpdate = async (userData: UpdateUserData) => {
    try {
      const updatedUser = await updateUser(userId, userData)
      setUser(updatedUser)
      onUpdate?.(updatedUser)
    } catch (error) {
      setError('Failed to update user')
    }
  }

  // Render logic
  if (loading) return <LoadingSpinner />
  if (error) return <ErrorMessage message={error} />
  if (!user) return <NotFound />

  return (
    <div className="user-profile">
      {/* Component JSX */}
    </div>
  )
}
```

#### Custom Hooks
```typescript
// Create custom hooks for reusable logic
function useUserOperations() {
  const { user } = useAuth()

  const updateUser = async (userId: string, data: UpdateUserData) => {
    const response = await fetch(`/api/users/${userId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${user?.token}`
      },
      body: JSON.stringify(data)
    })

    if (!response.ok) {
      throw new Error('Failed to update user')
    }

    return response.json()
  }

  return { updateUser }
}
```

### Backend OOP Guidelines

#### Class Structure
```typescript
// Follow single responsibility principle
class UserService {
  private userRepository: UserRepository
  private emailService: EmailService

  constructor(
    userRepository: UserRepository,
    emailService: EmailService
  ) {
    this.userRepository = userRepository
    this.emailService = emailService
  }

  async createUser(userData: CreateUserData): Promise<User> {
    // Validate input
    const validatedData = UserValidator.validateCreation(userData)
    
    // Check if user exists
    const existingUser = await this.userRepository.findByEmail(validatedData.email)
    if (existingUser) {
      throw new ValidationError('User already exists')
    }

    // Hash password
    const hashedPassword = await PasswordUtils.hash(validatedData.password)
    
    // Create user
    const user = await this.userRepository.create({
      ...validatedData,
      password: hashedPassword
    })

    // Send welcome email
    await this.emailService.sendWelcomeEmail(user.email, user.name)

    return user
  }
}
```

#### Error Handling
```typescript
// Custom error classes
class AppError extends Error {
  public statusCode: number
  public isOperational: boolean

  constructor(message: string, statusCode: number = 500) {
    super(message)
    this.statusCode = statusCode
    this.isOperational = true
    Error.captureStackTrace(this, this.constructor)
  }
}

class ValidationError extends AppError {
  constructor(message: string) {
    super(message, 400)
  }
}

// Error handling middleware
const errorHandler = (error: Error, req: Request, res: Response, next: NextFunction) => {
  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      success: false,
      error: error.message
    })
  }

  // Log unexpected errors
  console.error('Unexpected error:', error)
  
  res.status(500).json({
    success: false,
    error: 'Internal server error'
  })
}
```

### CSS/Styling Guidelines

#### Tailwind CSS Best Practices
```tsx
// Use semantic class groupings
<div className={`
  // Layout
  flex flex-col items-center justify-center
  // Spacing
  p-6 m-4
  // Sizing
  w-full max-w-md h-screen
  // Colors
  bg-slate-900 text-white
  // Effects
  rounded-lg shadow-lg
  // Responsive
  md:p-8 lg:max-w-lg
`}>
  <h1 className="text-2xl font-bold mb-4">Title</h1>
  <p className="text-slate-300 text-center">Description</p>
</div>

// Create reusable component classes
const buttonVariants = {
  primary: 'bg-blue-600 hover:bg-blue-700 text-white',
  secondary: 'bg-slate-600 hover:bg-slate-700 text-white',
  danger: 'bg-red-600 hover:bg-red-700 text-white'
}
```

## Development Workflow

### Git Workflow

#### Branch Naming Convention
```
feature/user-authentication
bugfix/email-validation-error
hotfix/security-vulnerability
refactor/database-queries
docs/api-documentation
```

#### Commit Message Format
```
type(scope): description

feat(auth): add password reset functionality
fix(email): resolve template rendering issue
docs(api): update endpoint documentation
refactor(database): optimize user queries
test(auth): add unit tests for login flow
```

#### Pull Request Process
1. Create feature branch from `main`
2. Implement changes with tests
3. Update documentation if needed
4. Create pull request with description
5. Request code review
6. Address review feedback
7. Merge after approval

### Development Scripts

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint . --ext .ts,.tsx",
    "lint:fix": "eslint . --ext .ts,.tsx --fix",
    "type-check": "tsc --noEmit",
    "db:migrate": "prisma migrate dev",
    "db:generate": "prisma generate",
    "db:studio": "prisma studio",
    "db:seed": "prisma db seed",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage"
  }
}
```

### Code Quality Tools

#### ESLint Configuration
```json
{
  "extends": [
    "next/core-web-vitals",
    "@typescript-eslint/recommended"
  ],
  "rules": {
    "@typescript-eslint/no-unused-vars": "error",
    "@typescript-eslint/explicit-function-return-type": "warn",
    "prefer-const": "error",
    "no-var": "error"
  }
}
```

#### Prettier Configuration
```json
{
  "semi": false,
  "trailingComma": "es5",
  "singleQuote": true,
  "tabWidth": 2,
  "useTabs": false,
  "printWidth": 80
}
```

## Testing Guidelines

### Testing Strategy

#### Unit Tests
Test individual functions and components in isolation.

```typescript
// Component testing
import { render, screen, fireEvent } from '@testing-library/react'
import { LoginForm } from '../LoginForm'

describe('LoginForm', () => {
  it('should submit form with valid credentials', async () => {
    const mockOnSubmit = jest.fn()
    render(<LoginForm onSubmit={mockOnSubmit} />)
    
    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'test@example.com' }
    })
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: 'password123' }
    })
    fireEvent.click(screen.getByRole('button', { name: /login/i }))
    
    expect(mockOnSubmit).toHaveBeenCalledWith({
      email: 'test@example.com',
      password: 'password123'
    })
  })
})

// Service testing
import { UserService } from '../UserService'
import { UserRepository } from '../UserRepository'

describe('UserService', () => {
  let userService: UserService
  let mockUserRepository: jest.Mocked<UserRepository>

  beforeEach(() => {
    mockUserRepository = {
      create: jest.fn(),
      findByEmail: jest.fn(),
    } as any
    userService = new UserService(mockUserRepository)
  })

  it('should create user successfully', async () => {
    const userData = {
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123'
    }

    mockUserRepository.findByEmail.mockResolvedValue(null)
    mockUserRepository.create.mockResolvedValue({ id: '1', ...userData })

    const result = await userService.createUser(userData)

    expect(result).toHaveProperty('id')
    expect(mockUserRepository.create).toHaveBeenCalled()
  })
})
```

#### Integration Tests
Test API endpoints and database operations.

```typescript
// API endpoint testing
import request from 'supertest'
import { app } from '../server'

describe('POST /api/auth/register', () => {
  it('should register a new user', async () => {
    const userData = {
      name: 'John Doe',
      email: 'john@example.com',
      password: 'SecurePassword123!'
    }

    const response = await request(app)
      .post('/api/auth/register')
      .send(userData)
      .expect(201)

    expect(response.body.success).toBe(true)
    expect(response.body.data.user.email).toBe(userData.email)
    expect(response.body.data.accessToken).toBeDefined()
  })

  it('should return error for duplicate email', async () => {
    // First registration
    await request(app)
      .post('/api/auth/register')
      .send({
        name: 'John Doe',
        email: 'john@example.com',
        password: 'SecurePassword123!'
      })

    // Duplicate registration
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Jane Doe',
        email: 'john@example.com',
        password: 'AnotherPassword123!'
      })
      .expect(400)

    expect(response.body.success).toBe(false)
    expect(response.body.error).toContain('already exists')
  })
})
```

#### End-to-End Tests
Test complete user workflows.

```typescript
// E2E testing with Playwright
import { test, expect } from '@playwright/test'

test('user registration and login flow', async ({ page }) => {
  // Navigate to registration page
  await page.goto('/register')

  // Fill registration form
  await page.fill('[data-testid="name-input"]', 'John Doe')
  await page.fill('[data-testid="email-input"]', 'john@example.com')
  await page.fill('[data-testid="password-input"]', 'SecurePassword123!')

  // Submit form
  await page.click('[data-testid="register-button"]')

  // Should redirect to dashboard
  await expect(page).toHaveURL('/dashboard')
  await expect(page.locator('h1')).toContainText('Dashboard')

  // Logout
  await page.click('[data-testid="logout-button"]')

  // Should redirect to home
  await expect(page).toHaveURL('/')

  // Login with same credentials
  await page.goto('/login')
  await page.fill('[data-testid="email-input"]', 'john@example.com')
  await page.fill('[data-testid="password-input"]', 'SecurePassword123!')
  await page.click('[data-testid="login-button"]')

  // Should be back in dashboard
  await expect(page).toHaveURL('/dashboard')
})
```

### Test Scripts Usage

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Run specific test file
npm test -- UserService.test.ts

# Run E2E tests
npx playwright test
```

## Debugging

### Frontend Debugging

#### React Developer Tools
Install the React Developer Tools browser extension for component inspection and state debugging.

#### Console Debugging
```typescript
// Use structured logging
console.group('User Authentication')
console.log('User data:', userData)
console.log('Token:', token)
console.groupEnd()

// Use conditional logging
const DEBUG = process.env.NODE_ENV === 'development'

if (DEBUG) {
  console.log('Debug info:', debugData)
}
```

#### Error Boundaries
```typescript
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true }
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return <h1>Something went wrong.</h1>
    }

    return this.props.children
  }
}
```

### Backend Debugging

#### Logging Strategy
```typescript
// Structured logging
const logger = {
  info: (message: string, data?: any) => {
    console.log(`[INFO] ${new Date().toISOString()} - ${message}`, data || '')
  },
  error: (message: string, error?: Error) => {
    console.error(`[ERROR] ${new Date().toISOString()} - ${message}`, error || '')
  },
  debug: (message: string, data?: any) => {
    if (process.env.NODE_ENV === 'development') {
      console.log(`[DEBUG] ${new Date().toISOString()} - ${message}`, data || '')
    }
  }
}

// Usage in services
class UserService {
  async createUser(userData: CreateUserData): Promise<User> {
    logger.info('Creating new user', { email: userData.email })
    
    try {
      const user = await this.userRepository.create(userData)
      logger.info('User created successfully', { userId: user.id })
      return user
    } catch (error) {
      logger.error('Failed to create user', error)
      throw error
    }
  }
}
```

#### Database Query Debugging
```typescript
// Enable Prisma query logging
const prisma = new PrismaClient({
  log: ['query', 'info', 'warn', 'error'],
})

// Custom query logging
prisma.$use(async (params, next) => {
  const before = Date.now()
  const result = await next(params)
  const after = Date.now()
  
  console.log(`Query ${params.model}.${params.action} took ${after - before}ms`)
  return result
})
```

### Debugging Tools

#### VS Code Debug Configuration
```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Debug Next.js",
      "type": "node",
      "request": "launch",
      "program": "${workspaceFolder}/node_modules/.bin/next",
      "args": ["dev"],
      "console": "integratedTerminal",
      "skipFiles": ["<node_internals>/**"]
    },
    {
      "name": "Debug Express Server",
      "type": "node",
      "request": "launch",
      "program": "${workspaceFolder}/server.js",
      "console": "integratedTerminal",
      "skipFiles": ["<node_internals>/**"]
    }
  ]
}
```

## Performance Optimization

### Frontend Performance

#### Code Splitting
```typescript
// Route-based code splitting
import dynamic from 'next/dynamic'

const DynamicComponent = dynamic(() => import('../components/HeavyComponent'), {
  loading: () => <p>Loading...</p>,
  ssr: false
})

// Component-based code splitting
const LazyModal = lazy(() => import('./Modal'))

function App() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <LazyModal />
    </Suspense>
  )
}
```

#### Image Optimization
```typescript
import Image from 'next/image'

// Optimized images
<Image
  src="/hero-image.jpg"
  alt="Hero image"
  width={800}
  height={600}
  priority // For above-the-fold images
  placeholder="blur"
  blurDataURL="data:image/jpeg;base64,..."
/>
```

#### Memoization
```typescript
// Memoize expensive calculations
const expensiveValue = useMemo(() => {
  return heavyCalculation(data)
}, [data])

// Memoize callback functions
const handleClick = useCallback((id: string) => {
  onItemClick(id)
}, [onItemClick])

// Memoize components
const MemoizedComponent = React.memo(({ data }) => {
  return <div>{data.name}</div>
})
```

### Backend Performance

#### Database Optimization
```typescript
// Use select to limit fields
const users = await prisma.user.findMany({
  select: {
    id: true,
    name: true,
    email: true
  }
})

// Use include for relations
const userWithIssues = await prisma.user.findUnique({
  where: { id: userId },
  include: {
    issues: {
      select: {
        id: true,
        title: true,
        status: true
      }
    }
  }
})

// Use pagination
const issues = await prisma.issue.findMany({
  skip: (page - 1) * limit,
  take: limit,
  orderBy: { createdAt: 'desc' }
})
```

#### Caching Strategy
```typescript
// In-memory caching
const cache = new Map()

class UserService {
  async getUserById(id: string): Promise<User> {
    const cacheKey = `user:${id}`
    
    if (cache.has(cacheKey)) {
      return cache.get(cacheKey)
    }
    
    const user = await this.userRepository.findById(id)
    cache.set(cacheKey, user)
    
    // Set expiration
    setTimeout(() => cache.delete(cacheKey), 5 * 60 * 1000) // 5 minutes
    
    return user
  }
}
```

## Security Best Practices

### Input Validation
```typescript
// Always validate input data
import { z } from 'zod'

const CreateUserSchema = z.object({
  name: z.string().min(2).max(50),
  email: z.string().email(),
  password: z.string().min(8).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
})

// Validate in handlers
app.post('/api/users', async (req, res) => {
  try {
    const validatedData = CreateUserSchema.parse(req.body)
    // Process validated data
  } catch (error) {
    return res.status(400).json({ error: 'Invalid input data' })
  }
})
```

### Authentication Security
```typescript
// Secure token generation
import crypto from 'crypto'

const generateSecureToken = (): string => {
  return crypto.randomBytes(32).toString('hex')
}

// Password hashing
import bcrypt from 'bcryptjs'

const hashPassword = async (password: string): Promise<string> => {
  const saltRounds = 12
  return bcrypt.hash(password, saltRounds)
}

const verifyPassword = async (password: string, hash: string): Promise<boolean> => {
  return bcrypt.compare(password, hash)
}
```

### Environment Security
```typescript
// Validate environment variables
const requiredEnvVars = [
  'DATABASE_URL',
  'JWT_SECRET',
  'RESEND_API_KEY'
]

requiredEnvVars.forEach(envVar => {
  if (!process.env[envVar]) {
    throw new Error(`Missing required environment variable: ${envVar}`)
  }
})

// Use strong secrets
const isStrongSecret = (secret: string): boolean => {
  return secret.length >= 32 && /[A-Za-z]/.test(secret) && /[0-9]/.test(secret)
}

if (!isStrongSecret(process.env.JWT_SECRET!)) {
  console.warn('JWT_SECRET should be at least 32 characters with mixed case and numbers')
}
```

## Deployment

### Build Process
```bash
# Frontend build
npm run build

# Type checking
npm run type-check

# Linting
npm run lint

# Testing
npm test
```

### Environment Configuration
```bash
# Production environment variables
NODE_ENV=production
DATABASE_URL="postgresql://prod_user:prod_pass@prod_host:5432/apnisec_prod"
JWT_SECRET="production-jwt-secret-64-characters-minimum"
RESEND_API_KEY="re_production_api_key"
FROM_EMAIL="info@apnisec.com"
```

### Docker Configuration
```dockerfile
# Dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3000 3001

CMD ["npm", "start"]
```

## Troubleshooting

### Common Issues

#### Database Connection Issues
```bash
# Check database connection
npx prisma db pull

# Reset database
npx prisma migrate reset

# Generate Prisma client
npx prisma generate
```

#### Email Not Working
```bash
# Test email configuration
node test-email-debug.js

# Check Resend dashboard for delivery logs
# Verify API key is correct
# Check spam folder
```

#### Rate Limiting Issues
```bash
# Test rate limiting
node test-rate-limit.js

# Clear rate limit cache (restart server)
# Check rate limit headers in responses
```

#### Authentication Problems
```bash
# Clear browser storage
localStorage.clear()
sessionStorage.clear()

# Check JWT token expiration
# Verify JWT secrets are correct
```

### Debug Commands
```bash
# Check environment variables
node -e "console.log(process.env)"

# Test database connection
node -e "const { PrismaClient } = require('@prisma/client'); const prisma = new PrismaClient(); prisma.$connect().then(() => console.log('Connected')).catch(console.error)"

# Test API endpoints
curl -X GET http://localhost:3001/api/auth/me

# Check server logs
tail -f server.log
```

This development guide provides a comprehensive foundation for working on the ApniSec application. Follow these guidelines to maintain code quality, security, and performance standards.