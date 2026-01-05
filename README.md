# HayStudyante - School Task Manager Dashboard

A scalable school task management system with Canvas LMS integration, designed for students to manage their academic workload efficiently.

## Features

### Current
- **Task Management**: Track tasks from Canvas LMS and manually added tasks
- **Rich Task Details**: Title, course, due date, status, notes, and source tracking
- **Dashboard Overview**: Quick view of tasks due today, this week, and overdue items
- **Advanced Filtering**: Filter by course, status, and date range
- **Modern UI**: Clean, responsive design built with React and Tailwind CSS

### Planned
- 📅 Calendar view for tasks and events
- 💰 Finance tracking (tuition, expenses, subscriptions)
- 🔔 Smart notifications and reminders
- 📊 Analytics and productivity insights

## Tech Stack

### Backend
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: JWT
- **API Documentation**: Swagger/OpenAPI

### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **HTTP Client**: Axios
- **Routing**: React Router v6

## Project Structure

```
haystudyante/
├── backend/                 # Backend API
│   ├── src/
│   │   ├── config/         # Configuration files
│   │   ├── controllers/    # Route controllers
│   │   ├── middleware/     # Express middleware
│   │   ├── models/         # Database models
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   ├── types/          # TypeScript types
│   │   └── utils/          # Utility functions
│   ├── prisma/             # Database schema
│   └── package.json
│
├── frontend/               # React frontend
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── features/      # Feature-based modules
│   │   ├── hooks/         # Custom React hooks
│   │   ├── pages/         # Page components
│   │   ├── services/      # API services
│   │   ├── store/         # State management
│   │   ├── styles/        # Global styles
│   │   ├── types/         # TypeScript types
│   │   └── utils/         # Utility functions
│   └── package.json
│
└── README.md
```

## Getting Started

### Prerequisites
- Node.js 18+ and npm
- MySQL 8.0+
- Canvas LMS API token (for Canvas integration)

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
npm install
```

2. Create `.env` file:
```env
DATABASE_URL="mysql://user:password@localhost:3306/haystudyante"
JWT_SECRET="your-secret-key"
CANVAS_API_URL="https://your-institution.instructure.com/api/v1"
PORT=3000
```

3. Run database migrations:
```bash
npx prisma migrate dev
```

4. Start the server:
```bash
npm run dev
```

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
npm install
```

2. Create `.env` file:
```env
VITE_API_URL=http://localhost:3000/api
```

3. Start the development server:
```bash
npm run dev
```

## API Documentation

Once the backend is running, visit `http://localhost:3000/api-docs` for interactive API documentation.

## Architecture Decisions

### Modularity
The project is structured with clear separation between backend and frontend, allowing independent scaling and deployment.

### Database Design
MySQL provides ACID compliance, excellent performance, and broad hosting support, making it ideal for analytics and reporting features.

### Type Safety
TypeScript is used throughout the stack to catch errors early and improve developer experience.

### Scalability Considerations
- **Microservices-ready**: Services are modular and can be extracted into separate services
- **Caching layer**: Redis can be added for frequently accessed data
- **Load balancing**: Stateless API design allows horizontal scaling
- **Database optimization**: Indexed queries and prepared statements

## Canvas LMS Integration

The system integrates with Canvas LMS to automatically pull:
- Assignments and their due dates
- Course information
- Submission status

Users can also add manual tasks for non-Canvas activities.

## Contributing

This is a personal project. For major changes, please open an issue first to discuss what you would like to change.

## License

MIT

## Roadmap

### Phase 1 (Current)
- ✅ Core task management
- ✅ Canvas LMS integration
- ✅ Dashboard with filters

### Phase 2
- 📅 Calendar view
- 🔔 Notifications system
- 📊 Basic analytics

### Phase 3
- 💰 Finance tracking
- 📈 Advanced analytics
- 📱 Mobile app

## Contact

For questions or suggestions, please open an issue on GitHub.
