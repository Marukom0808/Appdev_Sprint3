const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth');

const app = express();

// FIX: Proper CORS configuration
app.use(cors({
  origin: 'http://localhost:5173', // Your Vue.js frontend URL
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Middleware
app.use(express.json());

// Routes
app.use('/api', authRoutes);

// Basic route
app.get('/', (req, res) => {
  res.json({ message: 'Authentication API is running!' });
});

// Test route to verify CORS is working
app.get('/api/test', (req, res) => {
  res.json({ message: 'CORS is working! Backend is connected!' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`CORS enabled for: http://localhost:5173`);
});