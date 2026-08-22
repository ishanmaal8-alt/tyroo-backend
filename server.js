const express = require('express');
const jwt = require('jsonwebtoken');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(express.json());
app.use(cors({ origin: process.env.FRONTEND_URL || '*', credentials: true }));

const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'AvVyYyYy@8274#ironveil98@@@@.gshot';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'AvVyAG926490cintro';
const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-key-change-this-in-production';

app.post('/api/admin-login', (req, res) => {
  const { username, password } = req.body;

  if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
    const token = jwt.sign(
      { username, iat: Math.floor(Date.now() / 1000) },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.cookie('auth_token', token, {
      httpOnly: true,
      secure: true,
      sameSite: 'strict',
      maxAge: 86400000
    });

    return res.json({ success: true, message: 'Logged in' });
  }

  res.status(401).json({ success: false, error: 'Invalid username or password' });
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
  console.log(`Tyroo Auth Backend running on port ${PORT}`);
});
