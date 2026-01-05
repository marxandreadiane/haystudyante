# Architecture Overview - HayStudyante

## System Design

HayStudyante is designed as a **modern, scalable full-stack application** with clear separation between frontend and backend, enabling independent scaling and deployment.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────┐
│                    Client Browser                        │
│  ┌───────────────────────────────────────────────────┐  │
│  │         React 18 + TypeScript Frontend            │  │
│  │  ┌──────────┐  ┌──────────┐  ┌───────────────┐   │  │
│  │  │  Pages   │  │Components│  │  State Mgmt   │   │  │
│  │  │          │  │          │  │   (Zustand)   │   │  │
│  │  └──────────┘  └──────────┘  └───────────────┘   │  │
│  │         ▲                              │           │  │
│  │         │         Axios HTTP           │           │  │
│  │         └──────────────────────────────┘           │  │
│  └──────────────────────┬───────────────────────────┘  │
└─────────────────────────┼───────────────────────────────┘
                          │ HTTPS/REST API
                          ▼
┌─────────────────────────────────────────────────────────┐
│                Backend API Server                        │
│  ┌───────────────────────────────────────────────────┐  │
│  │       Express.js + TypeScript Backend            │  │
│  │  ┌──────────┐  ┌──────────┐  ┌───────────────┐   │  │
│  │  │  Routes  │─▶│Controllers│─▶│   Services    │   │  │
│  │  └──────────┘  └──────────┘  └───────┬───────┘   │  │
│  │                                       │           │  │
│  │  ┌──────────────────────────────┐    │           │  │
│  │  │     Middleware Layer         │    │           │  │
│  │  │ • Authentication (JWT)       │    │           │  │
│  │  │ • Error Handling             │    │           │  │
│  │  │ • CORS                       │    │           │  │
│  │  └──────────────────────────────┘    │           │  │
│  └───────────────────────────────────────┼──────────┘  │
└─────────────────────────────────────────┼──────────────┘
                                          │
                          ┌───────────────┴──────────────┐
                          │                              │
                          ▼                              ▼
              ┌────────────────────┐       ┌─────────────────────┐
              │    MySQL DB        │       │   Canvas LMS API    │
              │  ┌──────────────┐  │       │   (External)        │
              │  │    Users     │  │       └─────────────────────┘
              │  │   Courses    │  │
              │  │    Tasks     │  │
              │  └──────────────┘  │
              │   Prisma ORM       │
              └────────────────────┘
```

## Technology Stack

### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite (fast development and optimized builds)
- **Styling**: Tailwind CSS (utility-first, responsive)
- **State Management**: Zustand (lightweight, simple)
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **UI Components**: Custom components with Lucide icons
- **Notifications**: React Hot Toast

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL 14+
- **ORM**: Prisma (type-safe database access)
- **Authentication**: JWT (JSON Web Tokens)
- **API Documentation**: Swagger/OpenAPI
- **Security**: Helmet, CORS, bcrypt for passwords

## Design Patterns

### 1. Repository Pattern
Services abstract database operations, making it easy to change data sources.

```
Controller → Service → Prisma → Database
```

### 2. Middleware Chain
Express middleware for cross-cutting concerns:
- Authentication
- Error handling
- Request validation
- Logging

### 3. State Management
Zustand stores for global state:
- **Auth Store**: User authentication state
- **Task Store**: Tasks and filters state

### 4. Service Layer
Business logic separated from controllers:
- **AuthService**: User authentication
- **TaskService**: Task CRUD operations
- **CanvasService**: External API integration

## Database Schema

### Users Table
```sql
- id (UUID, Primary Key)
- email (String, Unique)
- password (String, Hashed)
- firstName (String)
- lastName (String)
- canvasToken (String, Optional)
- createdAt (DateTime)
- updatedAt (DateTime)
```

### Courses Table
```sql
- id (UUID, Primary Key)
- name (String)
- code (String, Optional)
- color (String, Optional)
- canvasId (String, Unique, Optional)
- userId (UUID, Foreign Key → Users)
- createdAt (DateTime)
- updatedAt (DateTime)
```

### Tasks Table
```sql
- id (UUID, Primary Key)
- title (String)
- description (String, Optional)
- dueDate (DateTime)
- status (Enum: NOT_STARTED, IN_PROGRESS, SUBMITTED, OVERDUE)
- source (Enum: CANVAS, MANUAL)
- notes (String, Optional)
- priority (Integer)
- canvasId (String, Unique, Optional)
- canvasUrl (String, Optional)
- points (Float, Optional)
- courseId (UUID, Foreign Key → Courses)
- userId (UUID, Foreign Key → Users)
- createdAt (DateTime)
- updatedAt (DateTime)

Indexes:
- (userId, dueDate)
- (userId, status)
- (courseId)
```

## API Architecture

### RESTful Design
- **GET** /api/tasks - List tasks
- **POST** /api/tasks - Create task
- **GET** /api/tasks/:id - Get task
- **PUT** /api/tasks/:id - Update task
- **DELETE** /api/tasks/:id - Delete task

### Authentication Flow
1. User registers/logs in
2. Backend validates credentials
3. JWT token generated and returned
4. Frontend stores token in localStorage
5. Token included in Authorization header for protected routes
6. Backend middleware validates token on each request

### Canvas Integration
1. User provides Canvas API token
2. Backend stores token securely
3. On sync request:
   - Fetch courses from Canvas
   - Fetch assignments for each course
   - Create/update courses in database
   - Create/update tasks with Canvas source
   - Map Canvas status to internal status

## Security Features

### Authentication
- JWT tokens with configurable expiration
- Passwords hashed with bcrypt (10 rounds)
- Token validation on protected routes

### Data Protection
- Helmet.js for security headers
- CORS configured for allowed origins
- SQL injection prevention via Prisma
- XSS protection via React's default escaping

### Rate Limiting
- 100 requests per 15 minutes per IP
- Prevents abuse and DDoS attacks

## Scalability Considerations

### Current Architecture
- **Vertical Scaling**: Increase server resources
- **Database Indexing**: Optimized queries for large datasets
- **Stateless API**: Enables horizontal scaling

### Future Enhancements

#### Caching Layer
```
Redis Cache
├── User sessions
├── Dashboard stats
└── Frequently accessed courses
```

#### Microservices
Split into separate services:
- **Auth Service**: Authentication only
- **Task Service**: Task management
- **Integration Service**: Canvas and future LMS integrations
- **Notification Service**: Email, push notifications

#### Message Queue
```
RabbitMQ / Redis Queue
├── Canvas sync jobs
├── Notification jobs
└── Analytics processing
```

#### CDN & File Storage
- Static assets via CDN
- User uploads to S3/Cloud Storage

## Deployment Architecture

### Development
```
localhost:5173 (Frontend) → localhost:3000 (Backend) → localhost:3306 (MySQL)
```

### Production
```
┌─────────────┐
│   Vercel    │ ← Frontend (Static)
└──────┬──────┘
       │ API calls
       ▼
┌─────────────┐
│   Railway   │ ← Backend + MySQL
│   / Heroku  │
└─────────────┘
```

### Recommended Setup
- **Frontend**: Vercel, Netlify, Cloudflare Pages
- **Backend**: Railway, Render, Heroku
- **Database**: Managed MySQL (PlanetScale, Railway, AWS RDS)

## Monitoring & Observability

### Logging
- Express Morgan for HTTP logging
- Console logs for errors (can be extended to Winston/Bunyan)

### Future Additions
- **Application Monitoring**: New Relic, Datadog
- **Error Tracking**: Sentry
- **Analytics**: Google Analytics, Mixpanel
- **Uptime Monitoring**: Pingdom, UptimeRobot

## Performance Optimization

### Frontend
- Code splitting via React.lazy()
- Vite's optimized bundling
- Image optimization
- Lazy loading for lists

### Backend
- Database connection pooling via Prisma
- Query optimization with indexes
- Pagination for large datasets
- Caching frequently accessed data

### Database
- Indexed columns for common queries
- Efficient relationship queries
- Regular VACUUM and ANALYZE

## Extension Points

The architecture is designed for easy extension:

### New Features
1. **Calendar View**: Add new frontend route + components
2. **Finance Tracking**: Add new tables + services
3. **Notifications**: Add notification service + scheduler
4. **Analytics**: Add analytics service + dashboard

### New Integrations
1. Create new service (e.g., `MoodleService`)
2. Implement sync methods
3. Add new routes/controllers
4. Update UI to show source

### Mobile App
- Backend API is already REST-compliant
- Can reuse same endpoints
- Add React Native or Flutter frontend

## Code Organization

### Backend Structure
```
backend/
├── src/
│   ├── config/         # Configuration files
│   ├── controllers/    # Route handlers
│   ├── middleware/     # Express middleware
│   ├── routes/         # API routes
│   ├── services/       # Business logic
│   ├── types/          # TypeScript types
│   └── index.ts        # Entry point
└── prisma/
    └── schema.prisma   # Database schema
```

### Frontend Structure
```
frontend/
├── src/
│   ├── components/     # Reusable UI components
│   ├── pages/          # Page components
│   ├── services/       # API client services
│   ├── store/          # Zustand state stores
│   ├── types/          # TypeScript types
│   ├── App.tsx         # Main app component
│   └── main.tsx        # Entry point
└── public/             # Static assets
```

## Best Practices Implemented

1. **Type Safety**: TypeScript throughout the stack
2. **Separation of Concerns**: Clear layers (routes, controllers, services)
3. **DRY Principle**: Reusable components and services
4. **Error Handling**: Centralized error middleware
5. **Environment Configuration**: .env files for all environments
6. **API Documentation**: Auto-generated Swagger docs
7. **Code Quality**: ESLint configuration
8. **Database Migrations**: Prisma migration system
