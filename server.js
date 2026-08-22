const express = require('express');
const cookieParser = require('cookie-parser');
const jwt = require('jsonwebtoken');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(express.json());
app.use(cookieParser());

// CORS setup
app.use(cors({
  origin: ['https://tyroo.pages.dev', 'http://localhost:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Get credentials from environment variables
const ADMIN_USERNAME = process.env.ADMIN_USERNAME;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const JWT_SECRET = process.env.JWT_SECRET;

console.log('Backend started');
console.log('Username from env:', ADMIN_USERNAME ? 'SET' : 'NOT SET');
console.log('Password from env:', ADMIN_PASSWORD ? 'SET' : 'NOT SET');
console.log('JWT_SECRET from env:', JWT_SECRET ? 'SET' : 'NOT SET');

// POST /api/admin-login
app.post('/api/admin-login', (req, res) => {
  const { username, password } = req.body;
  
  console.log('Login attempt:', username);
  console.log('Expected username:', ADMIN_USERNAME);
  console.log('Passwords match:', password === ADMIN_PASSWORD);

  if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
    const token = jwt.sign({ username }, JWT_SECRET, { expiresIn: '24h' });
    
    res.cookie('auth_token', token, {
      httpOnly: true,
      secure: true,
      sameSite: 'strict',
      maxAge: 86400000
    });

    return res.json({ success: true, message: 'Logged in' });
  }

  console.log('Login failed for:', username);
  res.status(401).json({ success: false, error: 'Invalid credentials' });
});

// POST /api/admin-verify
app.post('/api/admin-verify', (req, res) => {
  const token = req.cookies.auth_token || req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ valid: false });
  }

  try {
    jwt.verify(token, JWT_SECRET);
    return res.json({ valid: true });
  } catch (err) {
    return res.status(401).json({ valid: false });
  }
});

// POST /api/admin-logout
app.post('/api/admin-logout', (req, res) => {
  res.clearCookie('auth_token');
  res.json({ success: true });
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Tyroo backend running on port ${PORT}`);
});
