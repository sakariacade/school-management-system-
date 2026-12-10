const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000', 'http://127.0.0.1:5173'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ─── AUTO DATABASE SETUP ──────────────────────────────────────────────────────
async function setupDatabase() {
  const mysql = require('mysql2/promise');

  const connConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    multipleStatements: true,
    connectTimeout: 10000
  };

  let conn;
  try {
    console.log('🔌 Connecting to MySQL...');
    conn = await mysql.createConnection(connConfig);

    // 1. Create DB if not exists
    await conn.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME || 'school_management'}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    console.log(`✅ Database '${process.env.DB_NAME || 'school_management'}' ready`);

    // 2. Use DB
    await conn.query(`USE \`${process.env.DB_NAME || 'school_management'}\``);

    // 3. Check if users table exists (means schema already imported)
    const [tables] = await conn.query("SHOW TABLES LIKE 'users'");
    if (tables.length === 0) {
      console.log('📦 First run — importing schema...');
      const schemaPath = path.join(__dirname, 'database', 'schema.sql');
      if (fs.existsSync(schemaPath)) {
        const schema = fs.readFileSync(schemaPath, 'utf8');
        await conn.query(schema);
        console.log('✅ Schema imported successfully!');
      } else {
        console.warn('⚠️  schema.sql not found — skipping auto-import');
      }
    } else {
      console.log('✅ Schema already exists — skipping import');
    }

    // 4. Run pending SQL migrations
    const { runMySqlMigrations } = require('./database/migrator');
    const migRes = await runMySqlMigrations(conn);
    if (migRes.appliedCount > 0) {
      console.log(`✅ Applied ${migRes.appliedCount} database migration(s): ${migRes.newlyApplied.join(', ')}`);
    } else {
      console.log(`✅ Database migrations up to date (${migRes.totalFiles} files)`);
    }

    await conn.end();
    return true;
  } catch (err) {
    if (conn) await conn.end().catch(() => {});
    if (err.code === 'ECONNREFUSED') {
      console.error('❌ MySQL is not running! Using Local Store Mode.');
    } else if (err.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('❌ MySQL access denied! Check DB_USER and DB_PASS in .env file');
    } else {
      console.error('❌ Database setup error:', err.message);
    }
    return false;
  }
}

// ─── ROUTES ───────────────────────────────────────────────────────────────────
const createFallbackRouter = require('./fallbackStore');
const authRoutes       = require('./routes/auth');
const dashboardRoutes  = require('./routes/dashboard');
const studentsRoutes   = require('./routes/students');
const teachersRoutes   = require('./routes/teachers');
const classesRoutes    = require('./routes/classes');
const attendanceRoutes = require('./routes/attendance');
const examinationsRoutes = require('./routes/examinations');
const feesRoutes       = require('./routes/fees');
const feeTypesRoutes   = require('./routes/feeTypes');
const parentsRoutes    = require('./routes/parents');
const timetableRoutes  = require('./routes/timetable');
const reportsRoutes    = require('./routes/reports');
const enterpriseRoutes = require('./routes/enterprise');

const auth = require('./middleware/auth');
const { enforcePermissionMiddleware } = require('./middleware/permissionCheck');
const mysqlPermCheck = enforcePermissionMiddleware();

app.use('/api/auth',         authRoutes);
app.use('/api',              createFallbackRouter());
app.use('/api', (req, res, next) => {
  if (req.path.startsWith('/auth') || req.path === '/health') return next();
  return auth(req, res, () => mysqlPermCheck(req, res, next));
});
app.use('/api/dashboard',    dashboardRoutes);
app.use('/api/students',     studentsRoutes);
app.use('/api/teachers',     teachersRoutes);
app.use('/api/classes',      classesRoutes);
app.use('/api/attendance',   attendanceRoutes);
app.use('/api/examinations', examinationsRoutes);
app.use('/api/fees',         feesRoutes);
app.use('/api/fee-types',    feeTypesRoutes);
app.use('/api/parents',      parentsRoutes);
app.use('/api/timetable',    timetableRoutes);
app.use('/api/reports',      reportsRoutes);
app.use('/api',              enterpriseRoutes);

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Dugsi Academy API running', dbConnected: !!global.dbConnected, timestamp: new Date() });
});

// Serve built React frontend when available (makes http://localhost:5000 work standalone)
const frontendDist = path.join(__dirname, '..', 'frontend', 'dist');
if (fs.existsSync(path.join(frontendDist, 'index.html'))) {
  app.use(express.static(frontendDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next();
    return res.sendFile(path.join(frontendDist, 'index.html'));
  });
}

// 404
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Cannot ${req.method} ${req.originalUrl}` });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err.message);
  res.status(err.statusCode || 500).json({ success: false, message: err.message || 'Internal Server Error' });
});

// ─── START ────────────────────────────────────────────────────────────────────
async function startServer() {
  // Try DB setup (non-fatal if it fails)
  const dbOk = await setupDatabase().catch(() => false);
  global.dbConnected = dbOk;

  app.listen(PORT, () => {
    console.log('');
    console.log('══════════════════════════════════════════════════');
    console.log('  🏫  DUGSI ACADEMY — School Management System');
    console.log('══════════════════════════════════════════════════');
    console.log(`  🚀  Server   : http://localhost:${PORT}`);
    console.log(`  🗄️  Database : ${dbOk ? '✅ MySQL Connected' : '✅ Local Store Mode (No MySQL needed!)'}`);
    console.log(`  🔐  Security : Bcrypt + Rate Limit + Dynamic RBAC`);
    console.log('══════════════════════════════════════════════════');
    console.log('');
  }).on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`❌ Port ${PORT} is already in use. Kill the other process first.`);
    } else {
      console.error('Server error:', err.message);
    }
    process.exit(1);
  });
}


if (require.main === module) {
  startServer();
}

module.exports = app;
