const express = require('express');
const router = express.Router();
const db = require('../config/database');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

// All routes require authentication
router.use(auth);

// Helper function to generate admission number ADM-YYYY-NNN
const generateAdmissionNo = async () => {
  const currentYear = new Date().getFullYear();
  const prefix = `ADM-${currentYear}-`;
  const [rows] = await db.query(
    'SELECT admission_no FROM students WHERE admission_no LIKE ? ORDER BY id DESC LIMIT 1',
    [`${prefix}%`]
  );

  let nextNum = 1;
  if (rows.length > 0 && rows[0].admission_no) {
    const parts = rows[0].admission_no.split('-');
    if (parts.length === 3) {
      const lastNum = parseInt(parts[2], 10);
      if (!isNaN(lastNum)) {
        nextNum = lastNum + 1;
      }
    }
  }

  const paddedNum = String(nextNum).padStart(3, '0');
  return `${prefix}${paddedNum}`;
};

// GET /api/students - Paginated list with search and filters
router.get('/', async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.max(1, parseInt(req.query.limit) || 10);
    const offset = (page - 1) * limit;

    const { search, class_id, section_id, status, gender } = req.query;

    const conditions = [];
    const params = [];

    if (search) {
      conditions.push('(s.first_name LIKE ? OR s.last_name LIKE ? OR s.admission_no LIKE ? OR s.phone LIKE ? OR s.email LIKE ?)');
      const searchParam = `%${search.trim()}%`;
      params.push(searchParam, searchParam, searchParam, searchParam, searchParam);
    }

    if (class_id) {
      conditions.push('s.class_id = ?');
      params.push(class_id);
    }

    if (section_id) {
      conditions.push('s.section_id = ?');
      params.push(section_id);
    }

    if (status) {
      conditions.push('s.status = ?');
      params.push(status);
    }

    if (gender) {
      conditions.push('s.gender = ?');
      params.push(gender);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Total count query
    const countSql = `SELECT COUNT(*) as total FROM students s ${whereClause}`;
    const [[countResult]] = await db.query(countSql, params);
    const total = countResult ? countResult.total : 0;
    const pages = Math.ceil(total / limit) || 1;

    // Data query
    const dataSql = `
      SELECT 
        s.*,
        CONCAT(s.first_name, ' ', s.last_name) as full_name,
        c.name as class_name,
        sec.name as section_name,
        p.first_name as parent_first_name,
        p.last_name as parent_last_name,
        p.phone as parent_phone
      FROM students s
      LEFT JOIN classes c ON s.class_id = c.id
      LEFT JOIN sections sec ON s.section_id = sec.id
      LEFT JOIN parents p ON s.parent_id = p.id
      ${whereClause}
      ORDER BY s.id DESC
      LIMIT ? OFFSET ?
    `;

    const [students] = await db.query(dataSql, [...params, limit, offset]);

    return res.json({
      success: true,
      message: 'Students retrieved successfully',
      data: students,
      pagination: {
        total,
        page,
        pages,
        limit
      }
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/students/:id - Individual student details with attendance summary & recent results
router.get('/:id', async (req, res, next) => {
  try {
    const studentId = req.params.id;

    const [students] = await db.query(`
      SELECT 
        s.*,
        CONCAT(s.first_name, ' ', s.last_name) as full_name,
        c.name as class_name,
        sec.name as section_name,
        p.first_name as parent_first_name,
        p.last_name as parent_last_name,
        p.phone as parent_phone,
        p.email as parent_email,
        p.relationship as parent_relationship,
        p.occupation as parent_occupation,
        p.address as parent_address
      FROM students s
      LEFT JOIN classes c ON s.class_id = c.id
      LEFT JOIN sections sec ON s.section_id = sec.id
      LEFT JOIN parents p ON s.parent_id = p.id
      WHERE s.id = ?
      LIMIT 1
    `, [studentId]);

    if (students.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    const student = students[0];

    // Attendance summary
    const [attStats] = await db.query(`
      SELECT 
        COUNT(*) as total_days,
        SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) as present,
        SUM(CASE WHEN status = 'absent' THEN 1 ELSE 0 END) as absent,
        SUM(CASE WHEN status = 'late' THEN 1 ELSE 0 END) as late,
        SUM(CASE WHEN status = 'excused' THEN 1 ELSE 0 END) as excused
      FROM attendance
      WHERE student_id = ?
    `, [studentId]);

    const att = attStats[0] || {};
    const totalDays = Number(att.total_days || 0);
    const presentDays = Number(att.present || 0);
    const percentage = totalDays > 0 ? Number(((presentDays / totalDays) * 100).toFixed(1)) : 0;

    student.attendance_summary = {
      total_days: totalDays,
      present: presentDays,
      absent: Number(att.absent || 0),
      late: Number(att.late || 0),
      excused: Number(att.excused || 0),
      percentage
    };

    // Recent examination results
    const [results] = await db.query(`
      SELECT 
        er.*,
        e.name as exam_name,
        e.exam_type,
        sub.name as subject_name,
        sub.code as subject_code
      FROM exam_results er
      JOIN examinations e ON er.exam_id = e.id
      JOIN subjects sub ON er.subject_id = sub.id
      WHERE er.student_id = ?
      ORDER BY e.start_date DESC, er.id DESC
      LIMIT 10
    `, [studentId]);

    student.recent_results = results;

    // Recent fee status
    const [fees] = await db.query(`
      SELECT 
        f.*,
        ft.name as fee_type_name
      FROM fees f
      JOIN fee_types ft ON f.fee_type_id = ft.id
      WHERE f.student_id = ?
      ORDER BY f.due_date DESC
      LIMIT 5
    `, [studentId]);

    student.recent_fees = fees;

    return res.json({
      success: true,
      message: 'Student details retrieved successfully',
      data: student
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/students - [admin] Auto-generate admission_no (ADM-YYYY-NNN) and insert
router.post('/', roleCheck('admin'), async (req, res, next) => {
  try {
    const {
      first_name,
      last_name,
      gender,
      dob,
      blood_group,
      religion,
      address,
      phone,
      email,
      admission_date,
      status = 'active',
      profile_image,
      class_id,
      section_id,
      parent_id,
      user_id
    } = req.body;

    if (!first_name || !last_name || !gender) {
      return res.status(400).json({
        success: false,
        message: 'First name, last name, and gender are required'
      });
    }

    const admission_no = await generateAdmissionNo();

    const insertSql = `
      INSERT INTO students (
        admission_no, user_id, parent_id, class_id, section_id,
        first_name, last_name, gender, dob, blood_group,
        religion, address, phone, email, admission_date,
        status, profile_image
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const [result] = await db.query(insertSql, [
      admission_no,
      user_id || null,
      parent_id || null,
      class_id || null,
      section_id || null,
      first_name.trim(),
      last_name.trim(),
      gender,
      dob || null,
      blood_group || null,
      religion || null,
      address || null,
      phone || null,
      email || null,
      admission_date || new Date().toISOString().slice(0, 10),
      status,
      profile_image || null
    ]);

    const [newStudent] = await db.query('SELECT * FROM students WHERE id = ?', [result.insertId]);

    return res.status(201).json({
      success: true,
      message: 'Student registered successfully',
      data: newStudent[0]
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/students/:id - [admin] Update student
router.put('/:id', roleCheck('admin'), async (req, res, next) => {
  try {
    const studentId = req.params.id;
    const {
      first_name,
      last_name,
      gender,
      dob,
      blood_group,
      religion,
      address,
      phone,
      email,
      admission_date,
      status,
      profile_image,
      class_id,
      section_id,
      parent_id
    } = req.body;

    const [existing] = await db.query('SELECT id FROM students WHERE id = ?', [studentId]);
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    const updateSql = `
      UPDATE students SET
        first_name = COALESCE(?, first_name),
        last_name = COALESCE(?, last_name),
        gender = COALESCE(?, gender),
        dob = COALESCE(?, dob),
        blood_group = COALESCE(?, blood_group),
        religion = COALESCE(?, religion),
        address = COALESCE(?, address),
        phone = COALESCE(?, phone),
        email = COALESCE(?, email),
        admission_date = COALESCE(?, admission_date),
        status = COALESCE(?, status),
        profile_image = COALESCE(?, profile_image),
        class_id = COALESCE(?, class_id),
        section_id = COALESCE(?, section_id),
        parent_id = COALESCE(?, parent_id)
      WHERE id = ?
    `;

    await db.query(updateSql, [
      first_name !== undefined ? first_name : null,
      last_name !== undefined ? last_name : null,
      gender !== undefined ? gender : null,
      dob !== undefined ? dob : null,
      blood_group !== undefined ? blood_group : null,
      religion !== undefined ? religion : null,
      address !== undefined ? address : null,
      phone !== undefined ? phone : null,
      email !== undefined ? email : null,
      admission_date !== undefined ? admission_date : null,
      status !== undefined ? status : null,
      profile_image !== undefined ? profile_image : null,
      class_id !== undefined ? class_id : null,
      section_id !== undefined ? section_id : null,
      parent_id !== undefined ? parent_id : null,
      studentId
    ]);

    const [updated] = await db.query(`
      SELECT s.*, c.name as class_name, sec.name as section_name
      FROM students s
      LEFT JOIN classes c ON s.class_id = c.id
      LEFT JOIN sections sec ON s.section_id = sec.id
      WHERE s.id = ?
    `, [studentId]);

    return res.json({
      success: true,
      message: 'Student updated successfully',
      data: updated[0]
    });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/students/:id - [admin] Delete student
router.delete('/:id', roleCheck('admin'), async (req, res, next) => {
  try {
    const studentId = req.params.id;
    const [existing] = await db.query('SELECT id, user_id FROM students WHERE id = ?', [studentId]);
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    const userId = existing[0].user_id;

    await db.query('DELETE FROM students WHERE id = ?', [studentId]);
    if (userId) {
      await db.query('DELETE FROM users WHERE id = ?', [userId]);
    }

    return res.json({
      success: true,
      message: 'Student deleted successfully'
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
