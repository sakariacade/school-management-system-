const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

// GET /api/timetable - Get timetable grid
router.get('/', auth, async (req, res) => {
  try {
    const { class_id, section_id, teacher_id } = req.query;
    let query = `SELECT t.*, c.class_name, sec.section_name, sub.subject_name, sub.subject_code,
        CONCAT(te.first_name,' ',te.last_name) as teacher_name
       FROM timetable t
       LEFT JOIN classes c ON t.class_id = c.id
       LEFT JOIN sections sec ON t.section_id = sec.id
       LEFT JOIN subjects sub ON t.subject_id = sub.id
       LEFT JOIN teachers te ON t.teacher_id = te.id
       WHERE 1=1`;
    const params = [];
    if (class_id) { query += ' AND t.class_id=?'; params.push(class_id); }
    if (section_id) { query += ' AND t.section_id=?'; params.push(section_id); }
    if (teacher_id) { query += ' AND t.teacher_id=?'; params.push(teacher_id); }
    query += ' ORDER BY FIELD(t.day,"Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"), t.start_time';

    const [rows] = await pool.query(query, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/timetable - Create entry with conflict check
router.post('/', auth, roleCheck('admin'), async (req, res) => {
  try {
    const { class_id, section_id, subject_id, teacher_id, day, start_time, end_time, room } = req.body;
    if (!class_id || !subject_id || !teacher_id || !day || !start_time || !end_time) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    // Check teacher conflict
    const [teacherConflict] = await pool.query(
      `SELECT t.*, sub.subject_name, c.class_name FROM timetable t
       JOIN subjects sub ON t.subject_id=sub.id JOIN classes c ON t.class_id=c.id
       WHERE t.teacher_id=? AND t.day=?
       AND ((t.start_time < ? AND t.end_time > ?) OR (t.start_time < ? AND t.end_time > ?) OR (t.start_time >= ? AND t.end_time <= ?))`,
      [teacher_id, day, end_time, start_time, start_time, start_time, start_time, end_time]
    );
    if (teacherConflict.length > 0) {
      return res.status(409).json({ success: false, message: `Teacher conflict: already teaching ${teacherConflict[0].subject_name} in ${teacherConflict[0].class_name} at this time` });
    }

    // Check class conflict
    const [classConflict] = await pool.query(
      `SELECT t.*, sub.subject_name FROM timetable t JOIN subjects sub ON t.subject_id=sub.id
       WHERE t.class_id=? AND t.section_id=? AND t.day=?
       AND ((t.start_time < ? AND t.end_time > ?) OR (t.start_time < ? AND t.end_time > ?) OR (t.start_time >= ? AND t.end_time <= ?))`,
      [class_id, section_id || null, day, end_time, start_time, start_time, start_time, start_time, end_time]
    );
    if (classConflict.length > 0) {
      return res.status(409).json({ success: false, message: `Class conflict: ${classConflict[0].subject_name} already scheduled at this time` });
    }

    const [result] = await pool.query(
      'INSERT INTO timetable (class_id, section_id, subject_id, teacher_id, day, start_time, end_time, room) VALUES (?,?,?,?,?,?,?,?)',
      [class_id, section_id || null, subject_id, teacher_id, day, start_time, end_time, room || null]
    );
    const [[entry]] = await pool.query(
      `SELECT t.*, sub.subject_name, CONCAT(te.first_name,' ',te.last_name) as teacher_name, c.class_name
       FROM timetable t JOIN subjects sub ON t.subject_id=sub.id
       JOIN teachers te ON t.teacher_id=te.id JOIN classes c ON t.class_id=c.id
       WHERE t.id=?`, [result.insertId]
    );
    res.status(201).json({ success: true, data: entry, message: 'Timetable entry created' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/timetable/:id - Update with conflict check
router.put('/:id', auth, roleCheck('admin'), async (req, res) => {
  try {
    const { class_id, section_id, subject_id, teacher_id, day, start_time, end_time, room } = req.body;
    const id = req.params.id;

    const [teacherConflict] = await pool.query(
      `SELECT id FROM timetable WHERE teacher_id=? AND day=? AND id!=?
       AND ((start_time < ? AND end_time > ?) OR (start_time < ? AND end_time > ?) OR (start_time >= ? AND end_time <= ?))`,
      [teacher_id, day, id, end_time, start_time, start_time, start_time, start_time, end_time]
    );
    if (teacherConflict.length > 0) return res.status(409).json({ success: false, message: 'Teacher schedule conflict' });

    await pool.query(
      'UPDATE timetable SET class_id=?, section_id=?, subject_id=?, teacher_id=?, day=?, start_time=?, end_time=?, room=? WHERE id=?',
      [class_id, section_id || null, subject_id, teacher_id, day, start_time, end_time, room || null, id]
    );
    res.json({ success: true, message: 'Timetable entry updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/timetable/:id
router.delete('/:id', auth, roleCheck('admin'), async (req, res) => {
  try {
    await pool.query('DELETE FROM timetable WHERE id=?', [req.params.id]);
    res.json({ success: true, message: 'Timetable entry deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/timetable/teacher/:teacherId
router.get('/teacher/:teacherId', auth, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT t.*, c.class_name, sec.section_name, sub.subject_name
       FROM timetable t
       LEFT JOIN classes c ON t.class_id=c.id
       LEFT JOIN sections sec ON t.section_id=sec.id
       LEFT JOIN subjects sub ON t.subject_id=sub.id
       WHERE t.teacher_id=?
       ORDER BY FIELD(t.day,"Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"), t.start_time`,
      [req.params.teacherId]
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
