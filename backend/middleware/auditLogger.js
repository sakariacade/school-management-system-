const db = require('../config/database');

async function logAudit({
  user = null,
  action = 'UPDATE',
  entity_type = 'system',
  entity_id = null,
  summary = '',
  old_values = null,
  new_values = null,
  ip_address = '127.0.0.1',
}) {
  if (!global.dbConnected) return;
  try {
    await db.query(
      `INSERT INTO audit_logs (user_id, username, role, action, entity_type, entity_id, summary, old_values, new_values, ip_address)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        user?.id || null,
        user?.username || 'system',
        user?.role || 'system',
        action,
        entity_type,
        entity_id !== null && entity_id !== undefined ? String(entity_id) : null,
        summary || `${action} ${entity_type}`,
        old_values ? JSON.stringify(old_values) : null,
        new_values ? JSON.stringify(new_values) : null,
        ip_address,
      ]
    );
  } catch (err) {
    console.warn('Audit log write skipped:', err.message);
  }
}

module.exports = { logAudit };
