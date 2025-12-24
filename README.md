# ApniSec - Full-Stack Cybersecurity Application

A comprehensive Next.js application with authentication, rate limiting, email integration, and issue management built for ApniSec cybersecurity services.

## 🚀 Features

### 🔐 Authentication System
- **Custom JWT-based authentication** (no third-party services)
- User registration and login with secure password hashing
- **Refresh token mechanism** for enhanced security
- **Protected routes** with middleware
- **Password reset functionality** with email verification
- **Rate limiting** on authentication endpoints (20 requests/15 minutes)

### 🏗️ Backend Architecture (OOP)
- **Object-Oriented Programming** structure throughout
- **Standalone Express server** (port 3001) for API endpoints
- **Next.js frontend** (port 3000) for user interface
- **Separation of concerns** with handlers, services, and repositories
- **Custom error handling** with proper HTTP status codes

### 📊 Issue Management System
- **CRUD operations** for security issues
- **Three issue types**:
  - 🌩️ **Cloud Security** - Cloud infrastructure security assessments
  - 🔍 **Reteam Assessment** - Security team evaluation requests  
  - 🛡️ **VAPT** - Vulnerability Assessment and Penetration Testing
- **Priority levels**: Low, Medium, High, Critical
- **Status tracking**: Open, In Progress, Resolved, Closed
- **Real-time updates** with email notifications

### 🚦 Advanced Rate Limiting
- **Custom OOP rate limiter** implementation
- **Multiple rate limits** for different endpoint types:
  - 🔐 **Auth endpoints**: 20 requests per 15 minutes
  - 🔑 **Password reset**: 10 requests per 15 minutes  
  - 📊 **Regular API**: 100 requests per 15 minutes
  - 🧪 **Debug endpoints**: 200 requests per 15 minutes
- **Standard HTTP headers**: X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Reset
- **Proper 429 responses** with retry information
- **IP and user-based tracking**

### 📧 Email Integration (Resend)
- **Professional HTML email templates** for all notifications
- **Automated email sending** for:
  - ✅ **Welcome emails** on user registration
  - 🎯 **Issue creation** notifications with full details
  - 📝 **Issue updates** when status/priority changes
  - 👤 **Profile updates** confirmation emails
  - 🔑 **Password reset** emails with secure tokens
- **Email service configuration** with fallback options
- **Domain verification support** for production use

### 🎨 Frontend Features
- **Modern, responsive design** with Tailwind CSS
- **Dark theme** with professional color scheme (slate-900/800)
- **Minimal and classy UI** design
- **Real-time loading states** and error handling
- **Protected route system** with authentication checks
- **Dashboard with statistics** showing user activity
- **Issue management interface** with create, edit, delete functionality

### 📈 User Dashboard
- **Issue statistics** with real-time counts
- **Issue breakdown by type** (Cloud Security, Reteam, VAPT)
- **Status overview** (Active vs Resolved issues)
- **Recent activity** display
- **Quick actions** for common tasks

## 🛠 Tech Stack

### Frontend
- **Next.js 15+** with App Router
- **React 19+** with modern hooks
- **TypeScript** for type safety
- **Tailwind CSS** for styling
- **Lucide React** for icons
- **Custom UI components**

### Backend
- **Express.js** standalone server
- **Object-Oriented Programming** architecture
- **Prisma ORM** for database operations
- **PostgreSQL** database
- **JWT** for authentication
- **bcryptjs** for password hashing
- **Zod** for input validation
- **Custom rate limiting** implementation

### Services & Infrastructure
- **Resend** for email services
- **Supabase PostgreSQL** (recommended database)
- **Custom email templates** with HTML/CSS
- **Environment-based configuration**

## 📁 Project Structure

```
apnisec-app/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── api/               # API routes (legacy, using Express now)
│   │   ├── dashboard/         # Protected dashboard page
│   │   ├── login/            # Authentication page
│   │   ├── register/         # User registration page
│   │   ├── profile/          # User profile management
│   │   ├── forgot-password/  # Password reset request
│   │   └── reset-password/   # Password reset form
│   ├── components/            # React components
│   │   ├── ui/               # Reusable UI components
│   │   ├── Navbar.tsx        # Navigation with auth state
│   │   └── ProtectedRoute.tsx # Route protection wrapper
│   ├── contexts/             # React contexts
│   │   └── AuthContext.tsx   # Authentication state management
│   └── lib/                  # Core business logic (OOP)
│       ├── errors/           # Custom error classes
│       ├── handlers/         # Request handlers
│       ├── repositories/     # Data access layer
│       ├── services/         # Business logic services
│       ├── utils/            # Utility classes (JWT, Password, RateLimit)
│       ├── validators/       # Input validation classes
│       └── types.ts          # TypeScript type definitions
├── prisma/
│   ├── schema.prisma         # Database schema
│   └── migrations/           # Database migrations
├── server.js                 # Standalone Express API server
├── test-*.js                 # Comprehensive test scripts
├── *.md                      # Documentation files
└── package.json              # Dependencies and scripts
```

## 🏗 OOP Architecture

The backend follows strict Object-Oriented Programming principles:

### 🎯 Core Classes
- **🔧 Handlers**: Request/response handling
  - `AuthHandler` - Authentication endpoints
  - `UserHandler` - User profile management  
  - `IssueHandler` - Issue CRUD operations

- **⚙️ Services**: Business logic implementation
  - `AuthService` - Authentication logic
  - `IssueService` - Issue management logic
  - `EmailService` - Email sending with templates

- **🗄️ Repositories**: Data access layer
  - `UserRepository` - User database operations
  - `IssueRepository` - Issue database operations

- **✅ Validators**: Input validation
  - `AuthValidator` - Authentication data validation
  - `IssueValidator` - Issue data validation

- **🛠️ Utils**: Utility classes
  - `RateLimiter` - Rate limiting implementation
  - `JWTUtils` - JWT token management
  - `PasswordUtils` - Password hashing/verification

- **❌ Errors**: Custom error handling
  - `AppError` - Base error class
  - `ValidationError`, `AuthenticationError`, `RateLimitError`, etc.

## 🚀 Getting Started

### Prerequisites
- **Node.js 18+** 
- **PostgreSQL database** (Supabase recommended)
- **Resend account** for email services

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd apnisec-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Update the `.env` file with your actual values:
   ```env
   # Database
   DATABASE_URL="postgresql://username:password@localhost:5432/apnisec_db"
   
   # JWT Secrets (use strong, unique values)
   JWT_SECRET="your-super-secret-jwt-key-32-characters-minimum"
   JWT_REFRESH_SECRET="your-super-secret-refresh-key-32-characters-minimum"
   
   # Resend Email
   RESEND_API_KEY="re_your_actual_api_key_here"
   FROM_EMAIL="onboarding@resend.dev"  # For testing
   # FROM_EMAIL="info@apnisec.com"     # For production (requires domain verification)
   
   # App Configuration
   NEXTAUTH_URL="http://localhost:3000"
   NEXTAUTH_SECRET="your-nextauth-secret-32-characters-minimum"
   ```

4. **Set up the database**
   ```bash
   npx prisma migrate dev --name init
   npx prisma generate
   ```

5. **Start the backend server**
   ```bash
   node server.js
   ```
   The API server will run on `http://localhost:3001`

6. **Start the frontend** (in another terminal)
   ```bash
   npm run dev
   ```
   The frontend will run on `http://localhost:3000`

7. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📧 Email Setup (Resend)

### Quick Setup (Testing)
1. **Get Resend API Key**
   - Go to [https://resend.com](https://resend.com)
   - Sign up for a free account
   - Create an API key (starts with `re_`)

2. **Configure Environment**
   ```env
   RESEND_API_KEY="re_your_actual_api_key_here"
   FROM_EMAIL="onboarding@resend.dev"
   ```

3. **Test Email Functionality**
   ```bash
   # Start the backend server
   node server.js
   
   # Test email sending
   node test-email-debug.js
   ```

### Production Setup (Custom Domain)
For production use with your own domain (`info@apnisec.com`):

1. **Follow the domain verification guide**: `DOMAIN_VERIFICATION_GUIDE.md`
2. **Verify your domain** in Resend dashboard
3. **Update configuration**:
   ```env
   FROM_EMAIL="info@apnisec.com"
   ```

**Note**: With `onboarding@resend.dev`, emails are only delivered to your account email. For sending to any email address, domain verification is required.

## 🗄 Database Setup

### Using Supabase (Recommended)
1. **Sign up** at [https://supabase.com](https://supabase.com)
2. **Create a new project**
3. **Get your PostgreSQL connection string** from Settings → Database
4. **Update `DATABASE_URL`** in `.env`
5. **Run migrations**:
   ```bash
   npx prisma migrate dev
   ```

### Using Local PostgreSQL
1. **Install PostgreSQL** locally
2. **Create a database**:
   ```sql
   CREATE DATABASE apnisec_db;
   ```
3. **Update the connection string** in `.env`
4. **Run migrations**:
   ```bash
   npx prisma migrate dev
   ```

## 🔐 API Endpoints

### 🔑 Authentication (Rate Limited: 20 req/15min)
- `POST /api/auth/register` - User registration (📧 sends welcome email)
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user (protected)

### 🔒 Password Reset (Rate Limited: 10 req/15min)
- `POST /api/auth/forgot-password` - Request password reset (📧 sends reset email)
- `POST /api/auth/reset-password` - Reset password with token

### 👤 User Profile (Rate Limited: 100 req/15min)
- `GET /api/users/profile` - Get user profile (protected)
- `PUT /api/users/profile` - Update user profile (protected, 📧 sends confirmation)
- `GET /api/users/stats` - Get user statistics (protected)

### 🎯 Issues Management (Rate Limited: 100 req/15min)
- `GET /api/issues` - List user issues (protected)
- `POST /api/issues` - Create new issue (protected, 📧 sends notification)
- `GET /api/issues/[id]` - Get single issue (protected)
- `PUT /api/issues/[id]` - Update issue (protected, 📧 sends update notification)
- `DELETE /api/issues/[id]` - Delete issue (protected)

### 🧪 Debug Endpoints (Rate Limited: 200 req/15min)
- `POST /api/debug/email` - Test email functionality
- `DELETE /api/test-delete` - Test DELETE endpoint

## 🎨 Frontend Pages

- **🏠 Landing Page** (`/`) - SEO-optimized homepage with services showcase
- **🔐 Login** (`/login`) - User authentication with "Forgot Password" link
- **📝 Register** (`/register`) - User registration with email verification
- **📊 Dashboard** (`/dashboard`) - Protected dashboard with issue management and statistics
- **👤 Profile** (`/profile`) - Protected profile management with statistics
- **🔑 Forgot Password** (`/forgot-password`) - Password reset request
- **🔄 Reset Password** (`/reset-password`) - Password reset form with token

## 🔒 Security Features

- **🛡️ JWT-based authentication** with access and refresh tokens
- **🔐 Password hashing** with bcrypt (12 rounds)
- **✅ Input validation** with Zod schemas
- **🚦 Advanced rate limiting** with multiple tiers
- **🔒 Protected routes** with authentication middleware
- **🌐 CORS configuration** for cross-origin requests
- **💉 SQL injection prevention** with Prisma ORM
- **🔑 Secure password reset** with time-limited tokens
- **📧 Email verification** for sensitive operations

## 🧪 Testing the Application

### 🚀 Quick Start Testing
1. **Start both servers**:
   ```bash
   # Terminal 1: Backend API
   node server.js
   
   # Terminal 2: Frontend
   npm run dev
   ```

2. **Test the flow**:
   - Visit `http://localhost:3000`
   - Register a new user
   - Check email for welcome message
   - Login and explore the dashboard
   - Create and manage issues

### 📧 Email Testing Scripts
```bash
# Test email configuration
node test-email-debug.js

# Test registration emails
node test-registration-email.js

# Test multiple email addresses
node test-multiple-emails.js

# Test email restrictions
node test-email-restriction.js
```

### 🚦 Rate Limiting Testing
```bash
# Test rate limiting functionality
node test-rate-limit.js
```

### 🔧 API Testing Scripts
```bash
# Test all API endpoints
node test-api.js

# Test database connection
node test-db.js

# Test frontend functionality
node test-frontend.js

# Test specific features
node test-edit.js
node test-delete.js
```

### 📊 Manual Testing Checklist

#### Authentication Flow
- [ ] User registration with email verification
- [ ] User login with proper error handling
- [ ] Password reset functionality
- [ ] Protected route access
- [ ] JWT token refresh

#### Issue Management
- [ ] Create issues of different types
- [ ] Edit existing issues
- [ ] Delete issues with confirmation
- [ ] View issue statistics
- [ ] Filter and search functionality

#### Email Notifications
- [ ] Welcome email on registration
- [ ] Issue creation notifications
- [ ] Issue update notifications
- [ ] Profile update confirmations
- [ ] Password reset emails

#### Rate Limiting
- [ ] Authentication endpoint limits (20/15min)
- [ ] Password reset limits (10/15min)
- [ ] Regular API limits (100/15min)
- [ ] Proper 429 responses with retry information

## 📈 Performance & Monitoring

### Rate Limiting Metrics
- **Auth endpoints**: 20 requests per 15 minutes
- **Password reset**: 10 requests per 15 minutes
- **Regular API**: 100 requests per 15 minutes
- **Debug endpoints**: 200 requests per 15 minutes

### Email Delivery Tracking
- All email sends are logged with unique IDs
- Failed email attempts are logged with error details
- Email templates are optimized for deliverability

### Database Performance
- Optimized Prisma queries with proper indexing
- Connection pooling for better performance
- Efficient data relationships and joins

## 🚀 Deployment

### Environment Variables for Production
```env
# Use strong, unique secrets
JWT_SECRET="production-jwt-secret-64-characters-minimum-for-security"
JWT_REFRESH_SECRET="production-refresh-secret-64-characters-minimum"

# Production database
DATABASE_URL="postgresql://user:pass@production-db:5432/apnisec"

# Production email (requires domain verification)
FROM_EMAIL="info@apnisec.com"
RESEND_API_KEY="re_production_api_key"

# Production URLs
NEXTAUTH_URL="https://yourdomain.com"
```

### Build and Deploy
```bash
# Build the application
npm run build

# Start production server
npm start

# Or deploy to your preferred platform
# (Vercel, Netlify, Railway, etc.)
```

### Domain Email Setup for Production
1. Follow `DOMAIN_VERIFICATION_GUIDE.md`
2. Verify your domain in Resend
3. Update `FROM_EMAIL` to your domain
4. Test email delivery

## 📚 Documentation Files

- **📖 README.md** - This comprehensive guide
- **⚙️ SETUP.md** - Detailed setup instructions
- **✨ FEATURES.md** - Complete feature documentation
- **🚀 DEPLOYMENT.md** - Deployment guide
- **📧 EMAIL_SETUP.md** - Email configuration guide
- **🌐 DOMAIN_VERIFICATION_GUIDE.md** - Domain verification for emails
- **🚦 RATE_LIMITING.md** - Rate limiting implementation details
- **📧 FINAL-EMAIL-STATUS.md** - Email functionality status

## 🤝 Contributing

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature/amazing-feature`
3. **Make your changes** following the OOP architecture
4. **Add tests** for new functionality
5. **Commit your changes**: `git commit -m 'Add amazing feature'`
6. **Push to the branch**: `git push origin feature/amazing-feature`
7. **Submit a pull request**

### Development Guidelines
- Follow the existing OOP architecture
- Add proper TypeScript types
- Include error handling
- Write comprehensive tests
- Update documentation

## 🆘 Support & Troubleshooting

### Common Issues

#### Email Not Working
- Check `FINAL-EMAIL-STATUS.md` for current status
- Verify Resend API key is correct
- Check spam folder for emails
- For production, ensure domain is verified

#### Rate Limiting Issues
- Check `RATE_LIMITING.md` for details
- Wait for rate limit reset (15 minutes)
- Use different IP or user for testing

#### Database Connection Issues
- Verify `DATABASE_URL` is correct
- Check database server is running
- Run `npx prisma migrate dev` to sync schema

#### Authentication Problems
- Check JWT secrets are set
- Verify token expiration times
- Clear browser localStorage/cookies

### Getting Help
- **📧 Email**: support@apnisec.com
- **📖 Documentation**: Check the comprehensive `.md` files
- **🐛 Issues**: Create a GitHub issue for bugs
- **💡 Features**: Submit feature requests via GitHub

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Next.js** team for the amazing framework
- **Prisma** for the excellent ORM
- **Resend** for reliable email services
- **Tailwind CSS** for the utility-first CSS framework
- **Supabase** for the PostgreSQL hosting

---

**Built with ❤️ for ApniSec - Your Cybersecurity Partner**
