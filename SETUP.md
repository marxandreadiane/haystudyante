# Setup Guide - HayStudyante

This guide will walk you through setting up the HayStudyante school task manager dashboard.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (version 18 or higher) - [Download here](https://nodejs.org/)
- **MySQL** (version 8.0 or higher) - [Download here](https://dev.mysql.com/downloads/mysql/)
- **npm** (comes with Node.js)
- **Git** (optional, but recommended)

## Step 1: Database Setup

### 1.1 Create MySQL Database

Open MySQL command line or MySQL Workbench and create a new database:

```sql
CREATE DATABASE haystudyante;
```

### 1.2 Create Database User (Optional)

For better security, create a dedicated user:

```sql
CREATE USER 'haystudyante_user'@'localhost' IDENTIFIED BY 'your_secure_password';
GRANT ALL PRIVILEGES ON haystudyante.* TO 'haystudyante_user'@'localhost';
FLUSH PRIVILEGES;
```

## Step 2: Backend Setup

### 2.1 Navigate to Backend Directory

```bash
cd backend
```

### 2.2 Install Dependencies

```bash
npm install
```

### 2.3 Configure Environment Variables

Create a `.env` file in the backend directory:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database - Update with your MySQL credentials
DATABASE_URL="mysql://haystudyante_user:your_secure_password@localhost:3306/haystudyante"

# JWT Authentication - Change this to a random secure string
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d

# Canvas LMS Integration (Optional - can be set later per user)
CANVAS_API_URL=https://your-institution.instructure.com/api/v1
CANVAS_API_TOKEN=your-canvas-api-token

# CORS
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### 2.4 Run Database Migrations

```bash
npx prisma migrate dev --name init
```

This will create all necessary database tables.

### 2.5 Generate Prisma Client

```bash
npx prisma generate
```

### 2.6 Start the Backend Server

```bash
npm run dev
```

The backend server should now be running on `http://localhost:3000`

You can verify by visiting:
- Health check: `http://localhost:3000/health`
- API Documentation: `http://localhost:3000/api-docs`

## Step 3: Frontend Setup

### 3.1 Open a New Terminal

Keep the backend server running in one terminal and open a new terminal.

### 3.2 Navigate to Frontend Directory

```bash
cd frontend
```

### 3.3 Install Dependencies

```bash
npm install
```

### 3.4 Configure Environment Variables

Create a `.env` file in the frontend directory:

```bash
cp .env.example .env
```

The default configuration should work:

```env
VITE_API_URL=http://localhost:3000/api
```

### 3.5 Start the Frontend Development Server

```bash
npm run dev
```

The frontend should now be running on `http://localhost:5173`

## Step 4: First Time Setup

### 4.1 Create Your Account

1. Open your browser and navigate to `http://localhost:5173`
2. Click on "Register here" 
3. Fill in your details:
   - First Name
   - Last Name
   - Email
   - Password (minimum 6 characters)
4. Click "Register"

### 4.2 Configure Canvas Integration (Optional)

If you want to sync tasks from Canvas LMS:

1. Get your Canvas API token:
   - Log into your Canvas LMS
   - Go to Account → Settings
   - Scroll down to "Approved Integrations"
   - Click "+ New Access Token"
   - Give it a purpose (e.g., "HayStudyante Integration")
   - Copy the generated token

2. In the backend `.env` file, update:
   ```env
   CANVAS_API_URL=https://your-institution.instructure.com/api/v1
   ```

3. After logging into HayStudyante, you can set your personal Canvas token through the API or store it in the database.

## Step 5: Using the Dashboard

### 5.1 Dashboard Overview

Once logged in, you'll see:

- **Stats Cards**: Quick overview of tasks due today, this week, overdue, and total
- **Filters**: Filter tasks by course, status, source, and date
- **Task List**: All your tasks displayed as cards

### 5.2 Creating Manual Tasks

1. Click the "+ Add Task" button
2. Fill in the task details:
   - Title (required)
   - Description
   - Due Date (required)
   - Course (optional)
   - Personal Notes
3. Click "Create Task"

### 5.3 Syncing Canvas Tasks

1. Click the "Sync Canvas" button
2. Wait for the sync to complete
3. Your Canvas assignments will appear with the Canvas badge

### 5.4 Filtering Tasks

Use the filter panel to narrow down your tasks:
- **Course**: Show tasks from specific courses
- **Status**: Filter by Not Started, In Progress, Submitted, or Overdue
- **Source**: Show only Canvas or Manual tasks
- **Date Range**: Filter by due date

## Troubleshooting

### Database Connection Issues

If you get database connection errors:

1. Verify MySQL is running:
   ```bash
   # Windows
   net start MySQL80
   
   # macOS/Linux
   sudo service mysql status
   ```

2. Check your `DATABASE_URL` in `.env`
3. Ensure the database and user exist
4. Test connection with MySQL Workbench or mysql CLI

### Port Already in Use

If port 3000 or 5173 is already in use:

**Backend**: Change `PORT` in `backend/.env`
**Frontend**: The port will be automatically incremented, or you can modify `vite.config.ts`

### Canvas Sync Issues

If Canvas sync fails:

1. Verify your Canvas API URL is correct
2. Check that your Canvas token is valid
3. Ensure you have active courses in Canvas
4. Check backend logs for detailed error messages

### Build Errors

If you encounter TypeScript or build errors:

1. Delete `node_modules` and reinstall:
   ```bash
   rm -rf node_modules
   npm install
   ```

2. Clear TypeScript cache:
   ```bash
   # Backend
   rm -rf dist
   
   # Frontend
   rm -rf dist
   ```

## Production Deployment

For production deployment:

### Backend

1. Update environment variables for production
2. Build the TypeScript code:
   ```bash
   npm run build
   ```
3. Start with:
   ```bash
   npm start
   ```

### Frontend

1. Build the production bundle:
   ```bash
   npm run build
   ```
2. Serve the `dist` folder with a web server (nginx, Apache, etc.)

### Recommended Deployment Platforms

- **Backend**: Heroku, Railway, Render, DigitalOcean
- **Frontend**: Vercel, Netlify, Cloudflare Pages
- **Database**: PlanetScale, Railway MySQL, AWS RDS, DigitalOcean MySQL

## Next Steps

Now that your dashboard is set up:

1. Create your first tasks
2. Sync with Canvas if available
3. Explore the filtering options
4. Check the API documentation at `http://localhost:3000/api-docs`

## Getting Help

If you encounter issues:

1. Check the terminal logs for error messages
2. Review the troubleshooting section above
3. Verify all prerequisites are correctly installed
4. Check that all environment variables are properly configured

## Future Features

Coming soon:
- 📅 Calendar view
- 💰 Finance tracking
- 🔔 Notifications
- 📊 Analytics and insights
