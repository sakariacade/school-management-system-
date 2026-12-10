const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/database');
const auth = require('../middleware/auth');
const { getJwtSecret } = require('../config/security');
const { logAudit } = require('../middleware/auditLogger');
const fallback = require('../fallbackStore');
require('dotenv').config();

// In-memory brute-force rate limiter: max 5 failed logins per 15 min per IP + username
const loginAttempts = new Map();
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

function checkRateLimit(key) {
  const now = Date.now();
  const rec = loginAttempts.get(key);
  if (!rec) return { blocked: false };
  if (now - rec.firstAt > WINDOW_MS) {
    loginAttempts.delete(key);
    return { blocked: false };
  }
  if (rec.count >= MAX_ATTEMPTS) {
    const retryAfterSec = Math.ceil((WINDOW_MS - (now - rec.firstAt)) / 1000);
    return { blocked: true, retryAfterSec };
  }
  return { blocked: false };
}

function recordFailure(key) {
  const now = Date.now();
  const rec = loginAttempts.get(key);
  if (!rec || now - rec.firstAt > WINDOW_MS) {
    loginAttempts.set(key, { count: 1, firstAt: now });
  } else {
    rec.count += 1;
  }
}

function clearFailures(key) {
  loginAttempts.delete(key);
}

function signUserResponse(user, message = 'Login successful') {
  const token = jwt.sign(
    {
      id: user.id,
      username: user.username,
      role: user.role,
      full_name: user.full_name || user.name || user.username,
    },
    getJwtSecret(),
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
        must_change_password: Boolean(user.must_change_password),
        avatar: user.avatar || null,
      },
    },
  };
}

// POST /api/auth/login - Bcrypt-verified + rate-limited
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

    const rateKey = `${req.ip || 'local'}:${username.toLowerCase()}`;
    const rate = checkRateLimit(rateKey);
    if (rate.blocked) {
      return res.status(429).json({
        success: false,
        message: `Too many failed login attempts. Try again in ${Math.ceil(rate.retryAfterSec / 60)} minute(s).`,
      });
    }

    if (global.dbConnected) {
      let dbUser = null;
      try {
        const [users] = await db.query(
          'SELECT * FROM users WHERE (username = ? OR email = ?) LIMIT 1',
          [username, username]
        );
        if (users.length > 0) dbUser = users[0];
      } catch (dbErr) {
        console.warn('DB login query failed:', dbErr.message);
      }

      if (!dbUser) {
        recordFailure(rateKey);
        return res.status(401).json({ success: false, message: 'Invalid username or password' });
      }
      if (dbUser.status !== 'active') {
        return res.status(403).json({ success: false, message: 'Account is inactive. Please contact administrator.' });
      }

      const isMatch = await bcrypt.compare(password, dbUser.password || '');
      if (!isMatch) {
        recordFailure(rateKey);
        await logAudit({ user: { id: dbUser.id, username: dbUser.username, role: dbUser.role }, action: 'LOGIN', entity_type: 'auth', summary: 'Failed login attempt', ip_address: req.ip });
        return res.status(401).json({ success: false, message: 'Invalid username or password' });
      }

      clearFailures(rateKey);
      try {
        await db.query('UPDATE users SET last_login = NOW() WHERE id = ?', [dbUser.id]);
      } catch {}
      await logAudit({ user: dbUser, action: 'LOGIN', entity_type: 'auth', summary: 'User logged in', ip_address: req.ip });
      return res.json(signUserResponse(dbUser));
    }

    // Local store mode — uses bcrypt hashes stored in store.json
    const store = fallback.loadStore();
    const localUser = (store.users || []).find(
      (u) =>
        u.username.toLowerCase() === username.toLowerCase() ||
        (u.email && u.email.toLowerCase() === username.toLowerCase())
    );

    if (!localUser || localUser.status !== 'active') {
      recordFailure(rateKey);
      return res.status(401).json({ success: false, message: 'Invalid username or password' });
    }

    const isMatch = await bcrypt.compare(password, localUser.password || '');
    if (!isMatch) {
      recordFailure(rateKey);
      fallback.appendAudit(store, { user: { id: localUser.id, username: localUser.username, role: localUser.role } }, 'LOGIN', 'auth', localUser.id, 'Failed login attempt');
      fallback.saveStore(store);
      return res.status(401).json({ success: false, message: 'Invalid username or password' });
    }

    clearFailures(rateKey);
    localUser.last_login = new Date().toISOString();
    fallback.appendAudit(store, { user: localUser }, 'LOGIN', 'auth', localUser.id, 'User logged in');
    fallback.saveStore(store);
    return res.json(signUserResponse(localUser));
  } catch (err) {
    console.error('Login error:', err.message);
    return res.status(500).json({ success: false, message: 'Server error: ' + err.message });
  }
});

// POST /api/auth/change-password - Enforce strong password change
router.post('/change-password', auth, async (req, res) => {
  try {
    const { current_password, new_password } = req.body || {};
    if (!current_password || !new_password) {
      return res.status(400).json({ success: false, message: 'Current and new passwords are required' });
    }
    if (new_password.length < 8 || !/[A-Za-z]/.test(new_password) || !/[0-9]/.test(new_password)) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 8 characters and include letters and numbers',
      });
    }

    const newHash = await bcrypt.hash(new_password, 10);

    if (global.dbConnected) {
      const [rows] = await db.query('SELECT * FROM users WHERE id = ? LIMIT 1', [req.user.id]);
      if (rows.length === 0) return res.status(404).json({ success: false, message: 'User not found' });
      const ok = await bcrypt.compare(current_password, rows[0].password || '');
      if (!ok) return res.status(401).json({ success: false, message: 'Current password is incorrect' });
      await db.query('UPDATE users SET password = ? WHERE id = ?', [newHash, req.user.id]);
      await logAudit({ user: req.user, action: 'UPDATE', entity_type: 'auth', entity_id: req.user.id, summary: 'User changed password', ip_address: req.ip });
      return res.json({ success: true, message: 'Password updated successfully' });
    }

    const store = fallback.loadStore();
    const user = (store.users || []).find((u) => u.id === req.user.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    const ok = await bcrypt.compare(current_password, user.password || '');
    if (!ok) return res.status(401).json({ success: false, message: 'Current password is incorrect' });

    user.password = newHash;
    user.must_change_password = false;
    fallback.appendAudit(store, req, 'UPDATE', 'auth', user.id, 'User changed password');
    fallback.saveStore(store);
    return res.json({ success: true, message: 'Password updated successfully' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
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
      const store = fallback.loadStore();
      const local = (store.users || []).find((u) => u.id === req.user.id);
      if (local) {
        userData = {
          id: local.id,
          username: local.username,
          full_name: local.full_name,
          name: local.full_name,
          email: local.email,
          role: local.role,
          status: local.status,
          must_change_password: Boolean(local.must_change_password),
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
