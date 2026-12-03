const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const db = require('../config/database');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

// All routes require auth and admin role
router.use(auth, roleCheck('admin'));

// Helper function to generate employee ID EMP-NNN
const generateEmployeeId = async () => {
  const [rows] = await db.query(
    'SELECT employee_id FROM teachers WHERE employee_id LIKE "EMP-%" ORDER BY id DESC LIMIT 1'
  );

  let nextNum = 1;
  if (rows.length > 0 && rows[0].employee_id) {
    const parts = rows[0].employee_id.split('-');
    if (parts.length === 2) {
      const lastNum = parseInt(parts[1], 10);
      if (!isNaN(lastNum)) {
        nextNum = lastNum + 1;
      }
    }
  }

  const paddedNum = String(nextNum).padStart(3, '0');
  return `EMP-${paddedNum}`;
};

// Helper function to create unique username
const generateUniqueUsername = async (firstName, lastName) => {
  const cleanFirst = firstName.toLowerCase().replace(/[^a-z0-9]/g, '');
  const cleanLast = lastName.toLowerCase().replace(/[^a-z0-9]/g, '');
  const baseUsername = `${cleanFirst}.${cleanLast}` || 'teacher';

  let username = baseUsername;
  let counter = 1;

  while (true) {
    const [existing] = await db.query('SELECT id FROM users WHERE username = ? LIMIT 1', [username]);
    if (existing.length === 0) {
      return username;
    }
    username = `${baseUsername}${counter}`;
    counter++;
  }
};

// GET /api/teachers - Paginated with search and filter
router.get('/', async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.max(1, parseInt(req.query.limit) || 10);
    const offset = (page - 1) * limit;

    const { search, status, department } = req.query;

    const conditions = [];
    const params = [];

    if (search) {
      conditions.push('(t.first_name LIKE ? OR t.last_name LIKE ? OR t.employee_id LIKE ? OR t.email LIKE ? OR t.phone LIKE ? OR t.department LIKE ?)');
      const searchParam = `%${search.trim()}%`;
      params.push(searchParam, searchParam, searchParam, searchParam, searchParam, searchParam);
    }

    if (status) {
      conditions.push('t.status = ?');
      params.push(status);
    }

    if (department) {
      conditions.push('t.department = ?');
      params.push(department);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const countSql = `SELECT COUNT(*) as total FROM teachers t ${whereClause}`;
    const [[countResult]] = await db.query(countSql, params);
    const total = countResult ? countResult.total : 0;
    const pages = Math.ceil(total / limit) || 1;

    const dataSql = `
      SELECT 
        t.*,
        CONCAT(t.first_name, ' ', t.last_name) as full_name,
        u.username,
        (SELECT COUNT(*) FROM subjects WHERE teacher_id = t.id) as subject_count
      FROM teachers t
      LEFT JOIN users u ON t.user_id = u.id
      ${whereClause}
      ORDER BY t.id DESC
      LIMIT ? OFFSET ?
    `;

    const [teachers] = await db.query(dataSql, [...params, limit, offset]);

    return res.json({
      success: true,
      message: 'Teachers retrieved successfully',
      data: teachers,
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

// GET /api/teachers/:id - Teacher with subjects & timetable
router.get('/:id', async (req, res, next) => {
  try {
    const teacherId = req.params.id;

    const [teachers] = await db.query(`
      SELECT 
        t.*,
        CONCAT(t.first_name, ' ', t.last_name) as full_name,
        u.username,
        u.last_login
      FROM teachers t
      LEFT JOIN users u ON t.user_id = u.id
      WHERE t.id = ?
      LIMIT 1
    `, [teacherId]);

    if (teachers.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Teacher not found'
      });
    }

    const teacher = teachers[0];

    // Subjects taught
    const [subjects] = await db.query(`
      SELECT s.*, c.name as class_name
      FROM subjects s
      LEFT JOIN classes c ON s.class_id = c.id
      WHERE s.teacher_id = ?
    `, [teacherId]);
    teacher.subjects = subjects;

    // Timetable schedule
    const [timetable] = await db.query(`
      SELECT 
        tt.*,
        c.name as class_name,
        sec.name as section_name,
        sub.name as subject_name
      FROM timetable tt
      JOIN classes c ON tt.class_id = c.id
      JOIN sections sec ON tt.section_id = sec.id
      JOIN subjects sub ON tt.subject_id = sub.id
      WHERE tt.teacher_id = ?
      ORDER BY FIELD(tt.day_of_week, 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'), tt.start_time ASC
    `, [teacherId]);
    teacher.timetable = timetable;

    return res.json({
      success: true,
      message: 'Teacher details retrieved successfully',
      data: teacher
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/teachers - Create teacher and user account
router.post('/', async (req, res, next) => {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    const {
      first_name,
      last_name,
      gender,
      dob,
      blood_group,
      qualification,
      designation = 'Teacher',
      department,
      email,
      phone,
      address,
      joining_date,
      salary = 0,
      status = 'active',
      profile_image
    } = req.body;

    if (!first_name || !last_name || !gender) {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: 'First name, last name, and gender are required'
      });
    }

    // 1. Generate employee_id
    const employee_id = await generateEmployeeId();

    // 2. Generate username and hash default password
    const username = await generateUniqueUsername(first_name, last_name);
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('teacher123', salt);
    const fullName = `${first_name.trim()} ${last_name.trim()}`;

    // 3. Create user account
    const [userResult] = await connection.query(
      `INSERT INTO users (username, password, full_name, email, phone, role, status)
       VALUES (?, ?, ?, ?, ?, 'teacher', ?)`,
      [username, hashedPassword, fullName, email || null, phone || null, status]
    );
    const userId = userResult.insertId;

    // 4. Create teacher profile
    const [teacherResult] = await connection.query(
      `INSERT INTO teachers (
        employee_id, user_id, first_name, last_name, gender, dob, blood_group,
        qualification, designation, department, email, phone, address,
        joining_date, salary, status, profile_image
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        employee_id,
        userId,
        first_name.trim(),
        last_name.trim(),
        gender,
        dob || null,
        blood_group || null,
        qualification || null,
        designation,
        department || null,
        email || null,
        phone || null,
        address || null,
        joining_date || new Date().toISOString().slice(0, 10),
        salary,
        status,
        profile_image || null
      ]
    );

    await connection.commit();

    const [newTeacher] = await db.query(`
      SELECT t.*, u.username
      FROM teachers t
      JOIN users u ON t.user_id = u.id
      WHERE t.id = ?
    `, [teacherResult.insertId]);

    return res.status(201).json({
      success: true,
      message: 'Teacher registered successfully with user account',
      data: {
        ...newTeacher[0],
        default_password: 'teacher123'
      }
    });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
});

// PUT /api/teachers/:id - Update teacher
router.put('/:id', async (req, res, next) => {
  try {
    const teacherId = req.params.id;
    const {
      first_name,
      last_name,
      gender,
      dob,
      blood_group,
      qualification,
      designation,
      department,
      email,
      phone,
      address,
      joining_date,
      salary,
      status,
      profile_image
    } = req.body;

    const [existing] = await db.query('SELECT * FROM teachers WHERE id = ?', [teacherId]);
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Teacher not found'
      });
    }

    const teacher = existing[0];

    const updateSql = `
      UPDATE teachers SET
        first_name = COALESCE(?, first_name),
        last_name = COALESCE(?, last_name),
        gender = COALESCE(?, gender),
        dob = COALESCE(?, dob),
        blood_group = COALESCE(?, blood_group),
        qualification = COALESCE(?, qualification),
        designation = COALESCE(?, designation),
        department = COALESCE(?, department),
        email = COALESCE(?, email),
        phone = COALESCE(?, phone),
        address = COALESCE(?, address),
        joining_date = COALESCE(?, joining_date),
        salary = COALESCE(?, salary),
        status = COALESCE(?, status),
        profile_image = COALESCE(?, profile_image)
      WHERE id = ?
    `;

    await db.query(updateSql, [
      first_name !== undefined ? first_name : null,
      last_name !== undefined ? last_name : null,
      gender !== undefined ? gender : null,
      dob !== undefined ? dob : null,
      blood_group !== undefined ? blood_group : null,
      qualification !== undefined ? qualification : null,
      designation !== undefined ? designation : null,
      department !== undefined ? department : null,
      email !== undefined ? email : null,
      phone !== undefined ? phone : null,
      address !== undefined ? address : null,
      joining_date !== undefined ? joining_date : null,
      salary !== undefined ? salary : null,
      status !== undefined ? status : null,
      profile_image !== undefined ? profile_image : null,
      teacherId
    ]);

    // Also update users table if user_id exists and name/email/phone/status changed
    if (teacher.user_id) {
      const newFirst = first_name || teacher.first_name;
      const newLast = last_name || teacher.last_name;
      await db.query(`
        UPDATE users SET
          full_name = ?,
          email = COALESCE(?, email),
          phone = COALESCE(?, phone),
          status = COALESCE(?, status)
        WHERE id = ?
      `, [
        `${newFirst} ${newLast}`,
        email !== undefined ? email : null,
        phone !== undefined ? phone : null,
        status !== undefined ? status : null,
        teacher.user_id
      ]);
    }

    const [updated] = await db.query('SELECT * FROM teachers WHERE id = ?', [teacherId]);

    return res.json({
      success: true,
      message: 'Teacher updated successfully',
      data: updated[0]
    });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/teachers/:id - Delete teacher + user
router.delete('/:id', async (req, res, next) => {
  try {
    const teacherId = req.params.id;
    const [existing] = await db.query('SELECT id, user_id FROM teachers WHERE id = ?', [teacherId]);
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Teacher not found'
      });
    }

    const userId = existing[0].user_id;

    await db.query('DELETE FROM teachers WHERE id = ?', [teacherId]);
    if (userId) {
      await db.query('DELETE FROM users WHERE id = ?', [userId]);
    }

    return res.json({
      success: true,
      message: 'Teacher and associated account deleted successfully'
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
