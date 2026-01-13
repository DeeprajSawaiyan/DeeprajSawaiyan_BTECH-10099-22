# Task Management System

## Project Overview

A full-stack Task Management System built with the MERN stack (MongoDB, Express, React, Node.js). This application allows users to create, manage, and organize their tasks efficiently.

## Tech Stack

### Frontend
- **React** - UI library
- **Vite** - Build tool and development server
- **React Router DOM** - Client-side routing
- **Axios** - HTTP client for API requests
- **Tailwind CSS** - Utility-first CSS framework
- **React Icons** - Icon library

### Backend
- **Node.js** - JavaScript runtime
- **Express** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **CORS** - Cross-origin resource sharing
- **Cookie Parser** - Cookie parsing middleware
- **Dotenv** - Environment variable management

### Development Tools
- **Nodemon** - Development server auto-reload

## Project Structure

```
.
├── server/          # Backend (Node.js/Express)
│   ├── server.js    # Entry point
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
- MongoDB (local or cloud instance)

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
   Client will run on `http://localhost:3000`

## Environment Variables

Create a `.env` file in the `server` directory:
```
PORT=5000
MONGODB_URI=your_mongodb_connection_string
```

## License

ISC
