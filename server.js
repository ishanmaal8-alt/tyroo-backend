const express = require('express');
const jwt = require('jsonwebtoken');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(express.json());

// Better CORS setup
app.use(cors({
  origin: ['https://tyroo.pages.dev', 'http://localhost:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'AvVyYyYy@8274#ironveil98@@@@.gshot';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'AvVyAG926490cintro';
const JWT_SECRET = process.env.JWT_SECRET || 'default-secret-key';

app.post('/api/admin-login', (req, res) => {
  const { username, password } = req.body;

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

  res.status(401).json({ success: false, error: 'Invalid credentials' });
});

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

app.post('/api/admin-logout', (req, res) => {
  res.clearCookie('auth_token');
  res.json({ success: true });
});

app.get('/health', (req, res) => {
  res.json({ status: 'OK' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
