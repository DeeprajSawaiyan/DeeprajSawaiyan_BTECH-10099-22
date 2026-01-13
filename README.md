# Task Management System

A full-stack Task Management System built with the MERN stack (MongoDB, Express, React, Node.js) and Supabase. This application allows users to create, manage, and organize their tasks efficiently with a Kanban-style drag-and-drop interface.

## 🚀 Tech Stack

### Frontend
- **React 18** - Modern UI library
- **Vite** - Fast build tool and development server
- **React Router DOM** - Client-side routing
- **Axios** - HTTP client for API requests
- **Tailwind CSS** - Utility-first CSS framework
- **@supabase/supabase-js** - Supabase client library for authentication
- **@dnd-kit** - Drag and drop functionality for Kanban board

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **Supabase** - PostgreSQL database and authentication service
- **CORS** - Cross-origin resource sharing middleware
- **Morgan** - HTTP request logger middleware
- **Dotenv** - Environment variable management

### Database & Auth
- **Supabase (PostgreSQL)** - Database and authentication
- **Row Level Security (RLS)** - Database-level security policies

### Development Tools
- **Nodemon** - Development server auto-reload
- **Vite** - Fast HMR (Hot Module Replacement)

## 📁 Project Structure

```
.
├── server/                    # Backend (Node.js/Express)
│   ├── config/
│   │   └── supabase.js        # Supabase client configuration
│   ├── controllers/
│   │   ├── taskController.js # Task CRUD operations
│   │   └── authController.js # (Legacy - not used with Supabase)
│   ├── middleware/
│   │   └── auth.js           # JWT authentication middleware
│   ├── routes/
│   │   ├── taskRoutes.js     # Task API routes
│   │   └── profileRoutes.js  # Profile management routes
│   ├── index.js              # Server entry point
│   ├── package.json
│   └── .env                   # Environment variables (create from .env.example)
├── client/                    # Frontend (React + Vite)
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx # Kanban board with drag-and-drop
│   │   │   └── Profile.jsx   # User profile management
│   │   ├── App.jsx           # Main app component
│   │   ├── main.jsx          # React entry point
│   │   └── index.css         # Tailwind CSS imports
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── package.json
│   └── .env                   # Environment variables (create from .env.example)
├── schema.sql                 # Database schema and RLS policies
├── .gitignore
└── README.md
```

## 🛠️ Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
- **npm** or **yarn** - Package manager
- **Supabase Account** - [Sign up](https://supabase.com/) (free tier available)
- **Git** - Version control

## 📦 Installation

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd <repository-name>
   ```

2. **Install server dependencies:**
   ```bash
   cd server
   npm install
   ```

3. **Install client dependencies:**
   ```bash
   cd ../client
   npm install
   ```

## ⚙️ Environment Setup

### Server Environment Variables

1. Navigate to the `server` directory:
   ```bash
   cd server
   ```

2. Create a `.env` file:
   ```bash
   touch .env
   ```

3. Open `.env` and add the following (replace with your actual values):
   ```env
   # Server Port
   PORT=5000

   # Supabase Configuration
   # Get these from: Supabase Dashboard → Settings → API
   SUPABASE_URL=your_supabase_project_url
   SUPABASE_SERVICE_KEY=your_supabase_service_role_key
   ```

   **Where to find these values:**
   - Go to your [Supabase Dashboard](https://app.supabase.com/)
   - Select your project
   - Go to **Settings** → **API**
   - **Project URL** = `SUPABASE_URL`
   - **service_role key** (secret) = `SUPABASE_SERVICE_KEY`

   ⚠️ **Important:** Never commit the `.env` file. The `SUPABASE_SERVICE_KEY` has admin access to your database.

### Client Environment Variables

1. Navigate to the `client` directory:
   ```bash
   cd client
   ```

2. Create a `.env` file:
   ```bash
   touch .env
   ```

3. Open `.env` and add the following (replace with your actual values):
   ```env
   # Supabase Configuration
   # Get these from: Supabase Dashboard → Settings → API
   # Note: Vite requires the VITE_ prefix for environment variables
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

   **Where to find these values:**
   - Go to your [Supabase Dashboard](https://app.supabase.com/)
   - Select your project
   - Go to **Settings** → **API**
   - **Project URL** = `VITE_SUPABASE_URL`
   - **anon/public key** = `VITE_SUPABASE_ANON_KEY`

## 🗄️ Database Setup

### Step 1: Create Supabase Project

1. Go to [Supabase Dashboard](https://app.supabase.com/)
2. Click **New Project**
3. Fill in project details:
   - **Name**: Your project name
   - **Database Password**: Choose a strong password (save it!)
   - **Region**: Choose closest to your users
4. Click **Create new project**
5. Wait for the project to be set up (2-3 minutes)

### Step 2: Run Database Schema

1. In your Supabase Dashboard, go to **SQL Editor**
2. Click **New Query**
3. Open the `schema.sql` file from the root of this project
4. Copy the entire contents of `schema.sql`
5. Paste it into the SQL Editor
6. Click **Run** (or press `Ctrl/Cmd + Enter`)

This will create:
- ✅ `profiles` table with RLS policies
- ✅ `tasks` table with RLS policies
- ✅ Automatic profile creation trigger
- ✅ Helper functions for task statistics

### Step 3: Verify Tables

1. Go to **Table Editor** in Supabase Dashboard
2. You should see:
   - `profiles` table
   - `tasks` table

### Step 4: Enable Authentication (if not already enabled)

1. Go to **Authentication** → **Providers** in Supabase Dashboard
2. Ensure **Email** provider is enabled
3. Configure email templates if needed

## 🚀 Running the Application

### Start the Backend Server

1. Navigate to the server directory:
   ```bash
   cd server
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

   The server will start on `http://localhost:5000`

   You should see:
   ```
   Server is running on port 5000
   Supabase URL: Configured
   ```

### Start the Frontend Client

1. Open a new terminal window
2. Navigate to the client directory:
   ```bash
   cd client
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

   The client will start on `http://localhost:3000` (or the port Vite assigns)

   You should see:
   ```
   VITE v5.x.x  ready in xxx ms
   ➜  Local:   http://localhost:3000/
   ```

### Access the Application

Open your browser and navigate to:
- **Frontend**: `http://localhost:3000`
- **Backend API**: `http://localhost:5000`
- **API Health Check**: `http://localhost:5000/health`

## 📡 API Endpoints

### Authentication Required
All endpoints (except health check) require a Bearer token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

### Profile Routes
- `PUT /api/profile/update` - Update user email or password
- `DELETE /api/profile/delete` - Delete user account and all tasks

### Task Routes
- `GET /api/tasks` - Get all tasks for logged-in user
- `GET /api/tasks?status=pending` - Get tasks filtered by status
- `POST /api/tasks` - Create a new task
- `PUT /api/tasks/:id` - Update a task
- `DELETE /api/tasks/:id` - Delete a task

### Health Check
- `GET /` - API welcome message
- `GET /health` - Server health status

## 🎯 Features

### Task Management
- ✅ Create, read, update, and delete tasks
- ✅ Filter tasks by status (Pending, In Progress, Completed)
- ✅ Drag-and-drop Kanban board interface
- ✅ Task details: title, description, status, due date
- ✅ Optimistic UI updates for better UX

### User Management
- ✅ Supabase authentication (email/password)
- ✅ Profile management
- ✅ Update email or password
- ✅ Delete account with cascade task deletion

### Security
- ✅ Row Level Security (RLS) policies
- ✅ JWT token authentication
- ✅ User data isolation (users can only access their own tasks)
- ✅ Secure password hashing (handled by Supabase)

## 🧪 Development

### Server Scripts
```bash
npm start      # Start production server
npm run dev    # Start development server with nodemon
```

### Client Scripts
```bash
npm run dev    # Start development server
npm run build  # Build for production
npm run preview # Preview production build
```

## 🐛 Troubleshooting

### Server Issues

**Error: Missing Supabase environment variables**
- Ensure `.env` file exists in `server/` directory
- Check that `SUPABASE_URL` and `SUPABASE_SERVICE_KEY` are set correctly

**Error: Cannot connect to Supabase**
- Verify your Supabase project is active
- Check your internet connection
- Verify the `SUPABASE_URL` is correct

### Client Issues

**Error: VITE_SUPABASE_URL is not defined**
- Ensure `.env` file exists in `client/` directory
- Restart the Vite dev server after creating/updating `.env`

**CORS Errors**
- Ensure the backend server is running
- Check that the proxy is configured correctly in `vite.config.js`

### Database Issues

**Tables not found**
- Run the `schema.sql` file in Supabase SQL Editor
- Verify tables exist in Table Editor

**RLS Policy Errors**
- Ensure RLS policies are created (included in `schema.sql`)
- Check that user is authenticated before making requests

## 📝 Notes

- The `SUPABASE_SERVICE_KEY` should **never** be exposed to the client
- Always use the `anon` key in the client-side code
- The service key is only used server-side for admin operations
- RLS policies ensure users can only access their own data

## 📄 License

ISC

## 👥 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 🙏 Acknowledgments

- [Supabase](https://supabase.com/) for the amazing backend-as-a-service
- [dnd-kit](https://dndkit.com/) for the drag-and-drop functionality
- [Tailwind CSS](https://tailwindcss.com/) for the utility-first CSS framework
