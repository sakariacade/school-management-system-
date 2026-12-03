const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const bcrypt = require('bcryptjs');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

// GET /api/parents - List parents with children count
router.get('/', auth, roleCheck('admin'), async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    const offset = (page - 1) * limit;
    const searchParam = `%${search}%`;

    const [rows] = await pool.query(
      `SELECT p.*, COUNT(s.id) as children_count,
        u.username, u.status as account_status
       FROM parents p
       LEFT JOIN students s ON s.parent_id = p.id
       LEFT JOIN users u ON u.id = p.user_id
       WHERE p.first_name LIKE ? OR p.last_name LIKE ? OR p.phone LIKE ? OR p.email LIKE ?
       GROUP BY p.id
       ORDER BY p.created_at DESC
       LIMIT ? OFFSET ?`,
      [searchParam, searchParam, searchParam, searchParam, parseInt(limit), offset]
    );

    const [[{ total }]] = await pool.query(
      `SELECT COUNT(DISTINCT p.id) as total FROM parents p
       WHERE p.first_name LIKE ? OR p.last_name LIKE ? OR p.phone LIKE ? OR p.email LIKE ?`,
      [searchParam, searchParam, searchParam, searchParam]
    );

    res.json({
      success: true,
      data: rows,
      pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit), limit: parseInt(limit) }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/parents - Create parent
router.post('/', auth, roleCheck('admin'), async (req, res) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const { first_name, last_name, relation, phone, email, address, occupation, create_account } = req.body;
    if (!first_name || !last_name || !phone) {
      return res.status(400).json({ success: false, message: 'First name, last name and phone are required' });
    }
    let user_id = null;
    if (create_account) {
      const username = `${first_name.toLowerCase()}.${last_name.toLowerCase()}`.replace(/\s+/g, '');
      const hashedPassword = await bcrypt.hash('parent123', 10);
      const [userResult] = await conn.query(
        'INSERT INTO users (username, password, role, email, full_name) VALUES (?, ?, ?, ?, ?)',
        [username, hashedPassword, 'parent', email || null, `${first_name} ${last_name}`]
      );
      user_id = userResult.insertId;
    }
    const [result] = await conn.query(
      'INSERT INTO parents (first_name, last_name, relation, phone, email, address, occupation, user_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [first_name, last_name, relation || 'Father', phone, email || null, address || null, occupation || null, user_id]
    );
    await conn.commit();
    const [[parent]] = await pool.query('SELECT * FROM parents WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, data: parent, message: 'Parent created successfully' });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ success: false, message: err.message });
  } finally {
    conn.release();
  }
});

// GET /api/parents/portal/my-children - Parent portal
router.get('/portal/my-children', auth, roleCheck('parent'), async (req, res) => {
  try {
    const [[parent]] = await pool.query('SELECT * FROM parents WHERE user_id = ?', [req.user.id]);
    if (!parent) return res.status(404).json({ success: false, message: 'Parent record not found' });

    const [children] = await pool.query(
      `SELECT s.*, c.class_name, sec.section_name
       FROM students s
       LEFT JOIN classes c ON s.class_id = c.id
       LEFT JOIN sections sec ON s.section_id = sec.id
       WHERE s.parent_id = ?`,
      [parent.id]
    );

    const enriched = await Promise.all(children.map(async (child) => {
      const [[attSummary]] = await pool.query(
        `SELECT
          SUM(CASE WHEN status='Present' THEN 1 ELSE 0 END) as present,
          SUM(CASE WHEN status='Absent' THEN 1 ELSE 0 END) as absent,
          SUM(CASE WHEN status='Late' THEN 1 ELSE 0 END) as late,
          COUNT(*) as total
         FROM attendance WHERE student_id = ?`,
        [child.id]
      );
      const percentage = attSummary.total > 0
        ? Math.round((attSummary.present / attSummary.total) * 100)
        : 0;

      const [recentResults] = await pool.query(
        `SELECT er.*, sub.subject_name, ex.exam_name
         FROM exam_results er
         JOIN subjects sub ON er.subject_id = sub.id
         JOIN examinations ex ON er.exam_id = ex.id
         WHERE er.student_id = ?
         ORDER BY er.created_at DESC LIMIT 10`,
        [child.id]
      );

      const [unpaidFees] = await pool.query(
        `SELECT f.*, ft.name as fee_type_name
         FROM fees f JOIN fee_types ft ON f.fee_type_id = ft.id
         WHERE f.student_id = ? AND f.status IN ('Unpaid','Overdue','Partial')`,
        [child.id]
      );

      return {
        ...child,
        attendance: { ...attSummary, percentage },
        recent_results: recentResults,
        unpaid_fees: unpaidFees
      };
    }));

    res.json({ success: true, data: { parent, children: enriched } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/parents/:id - Get parent with children
router.get('/:id', auth, roleCheck('admin'), async (req, res) => {
  try {
    const [[parent]] = await pool.query(
      `SELECT p.*, u.username, u.status as account_status
       FROM parents p LEFT JOIN users u ON u.id = p.user_id
       WHERE p.id = ?`,
      [req.params.id]
    );
    if (!parent) return res.status(404).json({ success: false, message: 'Parent not found' });

    const [children] = await pool.query(
      `SELECT s.*, c.class_name, sec.section_name
       FROM students s
       LEFT JOIN classes c ON s.class_id = c.id
       LEFT JOIN sections sec ON s.section_id = sec.id
       WHERE s.parent_id = ?`,
      [req.params.id]
    );

    res.json({ success: true, data: { ...parent, children } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/parents/:id - Update parent
router.put('/:id', auth, roleCheck('admin'), async (req, res) => {
  try {
    const { first_name, last_name, relation, phone, email, address, occupation } = req.body;
    await pool.query(
      'UPDATE parents SET first_name=?, last_name=?, relation=?, phone=?, email=?, address=?, occupation=? WHERE id=?',
      [first_name, last_name, relation, phone, email || null, address || null, occupation || null, req.params.id]
    );
    const [[updated]] = await pool.query('SELECT * FROM parents WHERE id=?', [req.params.id]);
    res.json({ success: true, data: updated, message: 'Parent updated successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/parents/:id - Delete parent + user account
router.delete('/:id', auth, roleCheck('admin'), async (req, res) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [[parent]] = await conn.query('SELECT user_id FROM parents WHERE id=?', [req.params.id]);
    if (!parent) return res.status(404).json({ success: false, message: 'Parent not found' });
    await conn.query('DELETE FROM parents WHERE id=?', [req.params.id]);
    if (parent.user_id) await conn.query('DELETE FROM users WHERE id=?', [parent.user_id]);
    await conn.commit();
    res.json({ success: true, message: 'Parent deleted successfully' });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ success: false, message: err.message });
  } finally {
    conn.release();
  }
});

module.exports = router;
