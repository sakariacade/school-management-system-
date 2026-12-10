const express = require('express');
const router = express.Router();
const db = require('../config/database');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const { logAudit } = require('../middleware/auditLogger');
const { getMigrationCatalog, runMySqlMigrations } = require('../database/migrator');
const mysql = require('mysql2/promise');

router.use(auth);

// ─── SCHOOL SETTINGS ──────────────────────────────────────────────────────────
router.get('/settings', async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT * FROM school_settings WHERE id = 1');
    res.json({ success: true, data: rows[0] || {} });
  } catch (err) {
    next(err);
  }
});

router.put('/settings', roleCheck('admin'), async (req, res, next) => {
  try {
    const [before] = await db.query('SELECT * FROM school_settings WHERE id = 1');
    const { school_name, school_motto, phone, email, address, currency, currency_symbol, logo_text, attendance_pass_rate } = req.body;
    await db.query(
      `UPDATE school_settings SET
        school_name = COALESCE(?, school_name),
        school_motto = COALESCE(?, school_motto),
        phone = COALESCE(?, phone),
        email = COALESCE(?, email),
        address = COALESCE(?, address),
        currency = COALESCE(?, currency),
        currency_symbol = COALESCE(?, currency_symbol),
        logo_text = COALESCE(?, logo_text),
        attendance_pass_rate = COALESCE(?, attendance_pass_rate)
       WHERE id = 1`,
      [school_name, school_motto, phone, email, address, currency, currency_symbol, logo_text, attendance_pass_rate]
    );
    const [after] = await db.query('SELECT * FROM school_settings WHERE id = 1');
    await logAudit({ user: req.user, action: 'UPDATE', entity_type: 'school_settings', entity_id: 1, summary: 'Updated school settings', old_values: before[0], new_values: after[0], ip_address: req.ip });
    res.json({ success: true, data: after[0], message: 'Settings updated' });
  } catch (err) {
    next(err);
  }
});

// ─── ACADEMIC YEARS ───────────────────────────────────────────────────────────
router.get('/academic-years', async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT * FROM academic_years ORDER BY start_date DESC');
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
});

router.post('/academic-years', roleCheck('admin'), async (req, res, next) => {
  try {
    const { name, start_date, end_date, is_current = 0, status = 'upcoming', description = '' } = req.body;
    if (!name || !start_date || !end_date) return res.status(400).json({ success: false, message: 'Name, start date and end date required' });
    if (is_current) await db.query('UPDATE academic_years SET is_current = 0');
    const [result] = await db.query(
      'INSERT INTO academic_years (name, start_date, end_date, is_current, status, description) VALUES (?, ?, ?, ?, ?, ?)',
      [name, start_date, end_date, is_current ? 1 : 0, status, description]
    );
    const [[created]] = await db.query('SELECT * FROM academic_years WHERE id = ?', [result.insertId]);
    await logAudit({ user: req.user, action: 'CREATE', entity_type: 'academic_year', entity_id: result.insertId, summary: `Created academic year ${name}`, new_values: created, ip_address: req.ip });
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
});

router.put('/academic-years/:id', roleCheck('admin'), async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, start_date, end_date, status, description } = req.body;
    await db.query(
      'UPDATE academic_years SET name=COALESCE(?,name), start_date=COALESCE(?,start_date), end_date=COALESCE(?,end_date), status=COALESCE(?,status), description=COALESCE(?,description) WHERE id=?',
      [name, start_date, end_date, status, description, id]
    );
    const [[updated]] = await db.query('SELECT * FROM academic_years WHERE id = ?', [id]);
    await logAudit({ user: req.user, action: 'UPDATE', entity_type: 'academic_year', entity_id: id, summary: `Updated academic year ${updated?.name}`, new_values: updated, ip_address: req.ip });
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});

router.put('/academic-years/:id/activate', roleCheck('admin'), async (req, res, next) => {
  try {
    const { id } = req.params;
    await db.query('UPDATE academic_years SET is_current = 0');
    await db.query('UPDATE academic_years SET is_current = 1, status = "active" WHERE id = ?', [id]);
    const [[activated]] = await db.query('SELECT * FROM academic_years WHERE id = ?', [id]);
    await logAudit({ user: req.user, action: 'UPDATE', entity_type: 'academic_year', entity_id: id, summary: `Activated academic year ${activated?.name}`, new_values: activated, ip_address: req.ip });
    res.json({ success: true, data: activated });
  } catch (err) {
    next(err);
  }
});

router.delete('/academic-years/:id', roleCheck('admin'), async (req, res, next) => {
  try {
    await db.query('DELETE FROM academic_years WHERE id = ? AND is_current = 0', [req.params.id]);
    await logAudit({ user: req.user, action: 'DELETE', entity_type: 'academic_year', entity_id: req.params.id, summary: `Deleted academic year #${req.params.id}`, ip_address: req.ip });
    res.json({ success: true, message: 'Academic year deleted' });
  } catch (err) {
    next(err);
  }
});

// ─── USER PERMISSIONS ─────────────────────────────────────────────────────────
router.get('/permissions', roleCheck('admin'), async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT * FROM role_permissions ORDER BY role, module');
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
});

router.get('/permissions/my', async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT * FROM role_permissions WHERE role = ?', [req.user.role]);
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
});

router.put('/permissions', roleCheck('admin'), async (req, res, next) => {
  try {
    const items = Array.isArray(req.body.permissions) ? req.body.permissions : [];
    for (const item of items) {
      await db.query(
        `INSERT INTO role_permissions (role, module, can_view, can_create, can_edit, can_delete)
         VALUES (?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE can_view=VALUES(can_view), can_create=VALUES(can_create), can_edit=VALUES(can_edit), can_delete=VALUES(can_delete)`,
        [item.role, item.module, item.can_view ? 1 : 0, item.can_create ? 1 : 0, item.can_edit ? 1 : 0, item.can_delete ? 1 : 0]
      );
    }
    await logAudit({ user: req.user, action: 'PERMISSION_CHANGE', entity_type: 'permissions', summary: `Updated ${items.length} permission rules`, ip_address: req.ip });
    const [rows] = await db.query('SELECT * FROM role_permissions ORDER BY role, module');
    res.json({ success: true, data: rows, message: 'Permissions saved' });
  } catch (err) {
    next(err);
  }
});

// ─── AUDIT LOGS ───────────────────────────────────────────────────────────────
router.get('/audit-logs', roleCheck('admin'), async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.max(1, parseInt(req.query.limit) || 20);
    const offset = (page - 1) * limit;
    const { action, entity_type, search } = req.query;
    const conds = [];
    const params = [];
    if (action) { conds.push('action = ?'); params.push(action); }
    if (entity_type) { conds.push('entity_type = ?'); params.push(entity_type); }
    if (search) { conds.push('(username LIKE ? OR summary LIKE ? OR entity_type LIKE ?)'); params.push(`%${search}%`, `%${search}%`, `%${search}%`); }
    const where = conds.length ? `WHERE ${conds.join(' AND ')}` : '';
    const [[{ total }]] = await db.query(`SELECT COUNT(*) as total FROM audit_logs ${where}`, params);
    const [rows] = await db.query(`SELECT * FROM audit_logs ${where} ORDER BY id DESC LIMIT ? OFFSET ?`, [...params, limit, offset]);
    res.json({ success: true, data: rows, pagination: { total, page, pages: Math.max(1, Math.ceil(total / limit)), limit } });
  } catch (err) {
    next(err);
  }
});

// ─── NOTIFICATIONS ────────────────────────────────────────────────────────────
router.get('/notifications', async (req, res, next) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM notifications WHERE target_role = "all" OR target_role = ? ORDER BY id DESC LIMIT 50',
      [req.user.role]
    );
    const unreadCount = rows.filter((r) => !r.is_read).length;
    res.json({ success: true, data: rows, unreadCount });
  } catch (err) {
    next(err);
  }
});

router.post('/notifications', roleCheck('admin'), async (req, res, next) => {
  try {
    const { title, message, target_role = 'all', type = 'info', link = null } = req.body;
    if (!title || !message) return res.status(400).json({ success: false, message: 'Title and message are required' });
    const [result] = await db.query(
      'INSERT INTO notifications (target_role, title, message, type, link, created_by) VALUES (?, ?, ?, ?, ?, ?)',
      [target_role, title, message, type, link, req.user.username]
    );
    const [[created]] = await db.query('SELECT * FROM notifications WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
});

router.put('/notifications/read-all', async (req, res, next) => {
  try {
    await db.query('UPDATE notifications SET is_read = 1 WHERE target_role = "all" OR target_role = ?', [req.user.role]);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

router.put('/notifications/:id/read', async (req, res, next) => {
  try {
    await db.query('UPDATE notifications SET is_read = 1 WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

router.delete('/notifications/:id', roleCheck('admin'), async (req, res, next) => {
  try {
    await db.query('DELETE FROM notifications WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

// ─── BACKUP & RESTORE ─────────────────────────────────────────────────────────
const BACKUP_TABLES = ['users', 'academic_years', 'classes', 'sections', 'parents', 'teachers', 'subjects', 'students', 'attendance', 'examinations', 'exam_results', 'fee_types', 'fees', 'timetable', 'school_settings', 'role_permissions', 'notifications', 'audit_logs', 'schema_migrations'];

router.get('/backup/history', roleCheck('admin'), async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT * FROM backup_history ORDER BY id DESC LIMIT 20');
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
});

router.get('/backup/export', roleCheck('admin'), async (req, res, next) => {
  try {
    const tables = {};
    let recordsCount = 0;
    for (const t of BACKUP_TABLES) {
      try {
        const [rows] = await db.query(`SELECT * FROM \`${t}\``);
        tables[t] = rows;
        recordsCount += rows.length;
      } catch {
        tables[t] = [];
      }
    }
    const payload = {
      app: 'Dugsi Academy SMS',
      version: '2.0.0',
      exported_at: new Date().toISOString(),
      exported_by: req.user.username,
      engine: 'mysql',
      tables,
    };
    const jsonStr = JSON.stringify(payload);
    const filename = `dugsi_backup_${new Date().toISOString().slice(0, 10)}.json`;
    await db.query('INSERT INTO backup_history (filename, size_bytes, tables_count, records_count, created_by, status) VALUES (?, ?, ?, ?, ?, ?)',
      [filename, Buffer.byteLength(jsonStr, 'utf8'), Object.keys(tables).length, recordsCount, req.user.username, 'completed']);
    await logAudit({ user: req.user, action: 'BACKUP', entity_type: 'database', summary: `Exported backup (${recordsCount} records)`, ip_address: req.ip });
    res.json({ success: true, data: payload, filename });
  } catch (err) {
    next(err);
  }
});

router.post('/backup/restore', roleCheck('admin'), async (req, res, next) => {
  const conn = await db.getConnection();
  try {
    const backup = req.body.backup || req.body;
    if (!backup || !backup.tables || typeof backup.tables !== 'object') {
      return res.status(400).json({ success: false, message: 'Invalid backup JSON format' });
    }
    await conn.beginTransaction();
    await conn.query('SET FOREIGN_KEY_CHECKS = 0');
    let restoredRecords = 0;
    for (const table of [...BACKUP_TABLES].reverse()) {
      if (Array.isArray(backup.tables[table])) {
        await conn.query(`DELETE FROM \`${table}\``);
      }
    }
    for (const table of BACKUP_TABLES) {
      const rows = backup.tables[table];
      if (!Array.isArray(rows) || rows.length === 0) continue;
      for (const row of rows) {
        const keys = Object.keys(row);
        const placeholders = keys.map(() => '?').join(',');
        await conn.query(`INSERT INTO \`${table}\` (\`${keys.join('`,`')}\`) VALUES (${placeholders})`, keys.map((k) => row[k]));
        restoredRecords++;
      }
    }
    await conn.query('SET FOREIGN_KEY_CHECKS = 1');
    await conn.commit();
    await db.query('INSERT INTO backup_history (filename, size_bytes, tables_count, records_count, created_by, status) VALUES (?, ?, ?, ?, ?, ?)',
      [backup.filename || 'restored_backup.json', Buffer.byteLength(JSON.stringify(backup)), Object.keys(backup.tables).length, restoredRecords, req.user.username, 'restored']);
    await logAudit({ user: req.user, action: 'RESTORE', entity_type: 'database', summary: `Restored ${restoredRecords} records from backup`, ip_address: req.ip });
    res.json({ success: true, message: `Restored ${restoredRecords} records successfully` });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
});

// ─── DATABASE MIGRATIONS ──────────────────────────────────────────────────────
router.get('/migrations', roleCheck('admin'), async (req, res, next) => {
  try {
    const catalog = getMigrationCatalog();
    const [applied] = await db.query('SELECT version, name, applied_at FROM schema_migrations');
    const appliedMap = new Map(applied.map((a) => [a.version, a.applied_at]));
    const data = catalog.map((m) => ({
      ...m,
      status: appliedMap.has(m.version) ? 'applied' : 'pending',
      applied_at: appliedMap.get(m.version) || null,
    }));
    res.json({ success: true, engine: 'MySQL', data });
  } catch (err) {
    next(err);
  }
});

router.post('/migrations/run', roleCheck('admin'), async (req, res, next) => {
  try {
    const conn = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASS || '',
      database: process.env.DB_NAME || 'school_management',
      multipleStatements: true,
    });
    const result = await runMySqlMigrations(conn);
    await conn.end();
    await logAudit({ user: req.user, action: 'MIGRATION', entity_type: 'database', summary: `Ran ${result.appliedCount} pending migrations`, ip_address: req.ip });
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
