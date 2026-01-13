const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const morgan = require('morgan');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Basic route
app.get('/', (req, res) => {
  res.json({ message: 'Task Management System API' });
});

// Health check route
app.get('/health', (req, res) => {
  res.json({ status: 'OK', database: 'Supabase' });
});

// Routes
app.use('/api/profile', require('./routes/profileRoutes'));
app.use('/api/tasks', require('./routes/taskRoutes'));

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Supabase URL: ${process.env.SUPABASE_URL ? 'Configured' : 'Not configured'}`);
});

module.exports = app;
