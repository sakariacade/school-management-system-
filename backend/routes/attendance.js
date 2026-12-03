const express = require('express');
const router = express.Router();
const db = require('../config/database');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

// All attendance routes accessible by admin and teacher
router.use(auth, roleCheck('admin', 'teacher'));

// GET /api/attendance/today-stats - Today's present/absent/late/not_marked counts
router.get('/today-stats', async (req, res, next) => {
  try {
    const today = new Date().toISOString().slice(0, 10);

    const [[studentsCount]] = await db.query(
      'SELECT COUNT(*) as count FROM students WHERE status = "active"'
    );
    const totalStudents = Number(studentsCount.count || 0);

    const [rows] = await db.query(`
      SELECT 
        SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) as present,
        SUM(CASE WHEN status = 'absent' THEN 1 ELSE 0 END) as absent,
        SUM(CASE WHEN status = 'late' THEN 1 ELSE 0 END) as late,
        SUM(CASE WHEN status = 'excused' THEN 1 ELSE 0 END) as excused
      FROM attendance
      WHERE date = ?
    `, [today]);

    const stat = rows[0] || {};
    const present = Number(stat.present || 0);
    const absent = Number(stat.absent || 0);
    const late = Number(stat.late || 0);
    const excused = Number(stat.excused || 0);
    const markedTotal = present + absent + late + excused;
    const notMarked = Math.max(0, totalStudents - markedTotal);

    return res.json({
      success: true,
      message: 'Today attendance statistics retrieved successfully',
      data: {
        date: today,
        total_students: totalStudents,
        marked_total: markedTotal,
        present,
        absent,
        late,
        excused,
        not_marked: notMarked
      }
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/attendance/report - Summary by class/section/date range
router.get('/report', async (req, res, next) => {
  try {
    const { class_id, section_id, start_date, end_date } = req.query;

    const startDate = start_date || new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().slice(0, 10);
    const endDate = end_date || new Date().toISOString().slice(0, 10);

    const conditions = ['s.status = "active"'];
    const params = [startDate, endDate];

    if (class_id) {
      conditions.push('s.class_id = ?');
      params.push(class_id);
    }
    if (section_id) {
      conditions.push('s.section_id = ?');
      params.push(section_id);
    }

    const whereClause = conditions.join(' AND ');

    const query = `
      SELECT 
        s.id as student_id,
        s.admission_no,
        CONCAT(s.first_name, ' ', s.last_name) as student_name,
        c.name as class_name,
        sec.name as section_name,
        COUNT(a.id) as total_recorded,
        SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) as present,
        SUM(CASE WHEN a.status = 'absent' THEN 1 ELSE 0 END) as absent,
        SUM(CASE WHEN a.status = 'late' THEN 1 ELSE 0 END) as late,
        SUM(CASE WHEN a.status = 'excused' THEN 1 ELSE 0 END) as excused
      FROM students s
      LEFT JOIN classes c ON s.class_id = c.id
      LEFT JOIN sections sec ON s.section_id = sec.id
      LEFT JOIN attendance a ON a.student_id = s.id AND a.date >= ? AND a.date <= ?
      WHERE ${whereClause}
      GROUP BY s.id, s.admission_no, s.first_name, s.last_name, c.name, sec.name
      ORDER BY s.first_name ASC
    `;

    const [records] = await db.query(query, params);

    const report = records.map(r => {
      const totalDays = Number(r.total_recorded || 0);
      const presentDays = Number(r.present || 0);
      const percentage = totalDays > 0 ? Number(((presentDays / totalDays) * 100).toFixed(1)) : 0;
      return {
        student_id: r.student_id,
        admission_no: r.admission_no,
        student_name: r.student_name,
        class_name: r.class_name,
        section_name: r.section_name,
        total_days: totalDays,
        present: presentDays,
        absent: Number(r.absent || 0),
        late: Number(r.late || 0),
        excused: Number(r.excused || 0),
        percentage
      };
    });

    return res.json({
      success: true,
      message: 'Attendance report generated successfully',
      data: {
        date_range: { start_date: startDate, end_date: endDate },
        students: report
      }
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/attendance - Records by class_id, section_id, date. LEFT JOIN students.
router.get('/', async (req, res, next) => {
  try {
    const { class_id, section_id, date } = req.query;
    const targetDate = date || new Date().toISOString().slice(0, 10);

    const conditions = ['s.status = "active"'];
    const params = [targetDate];

    if (class_id) {
      conditions.push('s.class_id = ?');
      params.push(class_id);
    }

    if (section_id) {
      conditions.push('s.section_id = ?');
      params.push(section_id);
    }

    const whereClause = conditions.join(' AND ');

    const sql = `
      SELECT 
        s.id as student_id,
        s.admission_no,
        s.first_name,
        s.last_name,
        CONCAT(s.first_name, ' ', s.last_name) as full_name,
        s.gender,
        s.profile_image,
        s.class_id,
        s.section_id,
        c.name as class_name,
        sec.name as section_name,
        a.id as attendance_id,
        COALESCE(a.status, 'not_marked') as status,
        a.remarks,
        ? as date
      FROM students s
      LEFT JOIN classes c ON s.class_id = c.id
      LEFT JOIN sections sec ON s.section_id = sec.id
      LEFT JOIN attendance a ON a.student_id = s.id AND a.date = ?
      WHERE ${whereClause}
      ORDER BY s.first_name ASC, s.last_name ASC
    `;

    const [records] = await db.query(sql, [targetDate, ...params]);

    return res.json({
      success: true,
      message: 'Attendance records retrieved successfully',
      data: records
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/attendance - Save attendance with INSERT ON DUPLICATE KEY UPDATE
router.post('/', async (req, res, next) => {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    const { date, class_id, section_id, records } = req.body;

    if (!date || !class_id || !Array.isArray(records) || records.length === 0) {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: 'Date, class_id, and records array are required'
      });
    }

    const recordedBy = req.user ? req.user.id : null;

    const upsertSql = `
      INSERT INTO attendance (
        student_id, class_id, section_id, date, status, remarks, recorded_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        status = VALUES(status),
        remarks = VALUES(remarks),
        recorded_by = VALUES(recorded_by),
        updated_at = CURRENT_TIMESTAMP
    `;

    for (const record of records) {
      if (record.student_id && record.status) {
        await connection.query(upsertSql, [
          record.student_id,
          class_id,
          section_id || record.section_id || null,
          date,
          record.status,
          record.remarks || null,
          recordedBy
        ]);
      }
    }

    await connection.commit();

    return res.json({
      success: true,
      message: `Attendance marked successfully for ${records.length} students`
    });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
});

module.exports = router;
