const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/database');
const auth = require('../middleware/auth');
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET || 'dugsi_academy_secret_key_2024';

const LOCAL_USERS = [
  {
    id: 1,
    username: 'admin',
    password_plain: 'admin123',
    full_name: 'Maamulka Guud (Admin)',
    email: 'admin@dugsiacademy.edu',
    role: 'admin',
    status: 'active',
  },
  {
    id: 2,
    username: 'teacher1',
    password_plain: 'teacher123',
    full_name: 'Macallin Maxamed Cali',
    email: 'teacher1@dugsiacademy.edu',
    role: 'teacher',
    status: 'active',
  },
  {
    id: 3,
    username: 'parent1',
    password_plain: 'parent123',
    full_name: 'Waalid Xasan Yuusuf',
    email: 'parent1@dugsiacademy.edu',
    role: 'parent',
    status: 'active',
  },
];

function signUserResponse(user, message = 'Login successful') {
  const token = jwt.sign(
    {
      id: user.id,
      username: user.username,
      role: user.role,
      full_name: user.full_name || user.name || user.username,
    },
    JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
  );

  return {
    success: true,
    message,
    data: {
      token,
      user: {
        id: user.id,
        username: user.username,
        full_name: user.full_name,
        name: user.full_name,
        email: user.email || null,
        role: user.role,
        avatar: user.avatar || null,
      },
    },
  };
}

// POST /api/auth/login - Password required
router.post('/login', async (req, res) => {
  try {
    const username = (req.body?.username || '').trim();
    const password = req.body?.password || '';

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username and password are required',
      });
    }

    // Try MySQL if connected
    let dbUser = null;
    if (global.dbConnected) {
      try {
        const [users] = await db.query(
          'SELECT * FROM users WHERE (username = ? OR email = ?) LIMIT 1',
          [username, username]
        );
        if (users.length > 0) dbUser = users[0];
      } catch (dbErr) {
        console.warn('DB login query failed:', dbErr.message);
      }
    }

    if (dbUser) {
      if (dbUser.status !== 'active') {
        return res.status(403).json({
          success: false,
          message: 'Account is inactive. Please contact administrator.',
        });
      }

      let isMatch = false;
      try {
        isMatch = await bcrypt.compare(password, dbUser.password);
      } catch {
        isMatch = false;
      }
      if (!isMatch && password === dbUser.password) isMatch = true;

      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: 'Invalid username or password',
        });
      }

      try {
        await db.query('UPDATE users SET last_login = NOW() WHERE id = ?', [dbUser.id]);
      } catch {}

      return res.json(signUserResponse(dbUser));
    }

    // Local store fallback authentication when MySQL is unavailable
    const localUser = LOCAL_USERS.find(
      (u) =>
        u.username.toLowerCase() === username.toLowerCase() ||
        u.email.toLowerCase() === username.toLowerCase()
    );

    if (!localUser || localUser.password_plain !== password) {
      return res.status(401).json({
        success: false,
        message: 'Invalid username or password',
      });
    }

    return res.json(signUserResponse(localUser));
  } catch (err) {
    console.error('Login error:', err.message);
    return res.status(500).json({ success: false, message: 'Server error: ' + err.message });
  }
});

// GET /api/auth/me
router.get('/me', auth, async (req, res) => {
  try {
    let userData = req.user;
    if (global.dbConnected) {
      try {
        const [users] = await db.query(
          'SELECT id, username, full_name, email, phone, role, status, last_login FROM users WHERE id = ? LIMIT 1',
          [req.user.id]
        );
        if (users.length > 0) userData = users[0];
      } catch {}
    } else {
      const local = LOCAL_USERS.find((u) => u.id === req.user.id);
      if (local) {
        userData = {
          id: local.id,
          username: local.username,
          full_name: local.full_name,
          name: local.full_name,
          email: local.email,
          role: local.role,
          status: local.status,
        };
      }
    }

    return res.json({ success: true, data: userData });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/auth/logout
router.post('/logout', auth, (req, res) => {
  res.json({ success: true, message: 'Logged out successfully' });
});

module.exports = router;
