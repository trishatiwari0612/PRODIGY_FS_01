const path = require('path');
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const session = require('express-session');
const { MongoStore } = require('connect-mongo');
const rateLimit = require('express-rate-limit');
const User = require('./models/User');

const app = express();
app.use(express.json());
app.use(express.static('public'));

// Sessions: remember who is logged in
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({ mongoUrl: process.env.MONGODB_URI }),
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 1000 // 1 hour
  }
}));

// Limit repeated sign-up and login attempts
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  message: { message: 'Too many attempts. Try again later.' }
});

// Only logged-in users can pass
function requireLogin(req, res, next) {
  if (!req.session.userId) return res.redirect('/login.html');
  next();
}

// Sign-up
app.post('/register', limiter, async (req, res) => {
  const { name, email, password } = req.body || {};
  if (typeof name !== 'string' || typeof email !== 'string' ||
      typeof password !== 'string' || !name.trim() ||
      !/^\S+@\S+\.\S+$/.test(email.trim())) {
    return res.status(400).json({ message: 'Enter a name and a valid email' });
  }
  if (password.length < 8 || Buffer.byteLength(password) > 72) {
    return res.status(400).json({ message: 'Password must be 8 to 72 characters' });
  }
  try {
    const hash = await bcrypt.hash(password, 12);
    await User.create({ name, email, password: hash });
    res.status(201).json({ message: 'Account created' });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'Email already registered' });
    }
    console.error(err);
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// Login
app.post('/login', limiter, async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ message: 'Enter email and password' });
  }
  const user = await User.findOne({ email: email.trim().toLowerCase() });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: 'Wrong email or password' });
  }
  // Give a new session ID at login, for safety
  req.session.regenerate((err) => {
    if (err) return res.status(500).json({ message: 'Something went wrong' });
    req.session.userId = user.id;
    res.json({ message: 'Logged in' });
  });
});

// Protected route
app.get('/me', requireLogin, async (req, res) => {
  const user = await User.findById(req.session.userId).select('name email role');
  res.json(user);
});
// Logout: end the session
app.post('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) return res.status(500).json({ message: 'Logout failed' });
    res.clearCookie('connect.sid');
    res.json({ message: 'Logged out' });
  });
});

// Dashboard: only for logged-in users
app.get('/dashboard', requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'dashboard.html'));
});
// Only admins can pass
async function requireAdmin(req, res, next) {
  const user = await User.findById(req.session.userId);
  if (!user || user.role !== 'admin') {
    return res.status(403).json({ message: 'Admins only' });
  }
  next();
}

// Admin-only user list
app.get('/admin/users', requireLogin, requireAdmin, async (req, res) => {
  res.json(await User.find().select('name email role'));
});
// Connect to the database first, then start the server
mongoose.connect(process.env.MONGODB_URI)
  .then(() => app.listen(3000, (err) => {
    if (err) {
      console.error('Server could not start:', err.message);
      process.exit(1);
    }
    console.log('Open http://localhost:3000');
  }))
  .catch((err) => console.error('Database connection failed:', err.message));