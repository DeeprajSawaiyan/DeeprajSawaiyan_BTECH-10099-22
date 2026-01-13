# Task Management System

## Project Overview

A full-stack Task Management System built with React, Node.js, Express, and Supabase. This application allows users to create, manage, and organize their tasks efficiently with drag-and-drop functionality.

## Tech Stack

### Frontend
- **React** - UI library
- **Vite** - Build tool and development server
- **React Router DOM** - Client-side routing
- **Axios** - HTTP client for API requests
- **Tailwind CSS** - Utility-first CSS framework
- **@supabase/supabase-js** - Supabase client library
- **@dnd-kit** - Drag and drop functionality

### Backend
- **Node.js** - JavaScript runtime
- **Express** - Web framework
- **Supabase** - PostgreSQL database and authentication
- **CORS** - Cross-origin resource sharing
- **Morgan** - HTTP request logger
- **Dotenv** - Environment variable management

### Development Tools
- **Nodemon** - Development server auto-reload

## Project Structure

```
.
├── server/          # Backend (Node.js/Express)
│   ├── index.js     # Entry point
│   └── package.json
├── client/          # Frontend (React + Vite)
│   ├── src/
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Supabase account and project

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd <repository-name>
   ```

2. Install server dependencies:
   ```bash
   cd server
   npm install
   ```

3. Install client dependencies:
   ```bash
   cd ../client
   npm install
   ```

### Running the Application

1. Start the backend server:
   ```bash
   cd server
   npm run dev
   ```
   Server will run on `http://localhost:5000`

2. Start the frontend development server:
   ```bash
   cd client
   npm run dev
   ```
   Client will run on `http://localhost:3000` (or the port Vite assigns)

## Environment Variables

Create a `.env` file in the `server` directory:
```
PORT=5000
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key
```

Create a `.env` file in the `client` directory (if needed):
```
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## License

ISC
