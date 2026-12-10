const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

// GET /api/reports/students
router.get('/students', auth, roleCheck('admin'), async (req, res) => {
  try {
    const { class_id, section_id, status, gender } = req.query;
    let query = `SELECT s.*, c.class_name, sec.section_name,
        CONCAT(p.first_name,' ',p.last_name) as parent_name, p.phone as parent_phone
       FROM students s
       LEFT JOIN classes c ON s.class_id=c.id
       LEFT JOIN sections sec ON s.section_id=sec.id
       LEFT JOIN parents p ON s.parent_id=p.id
       WHERE 1=1`;
    const params = [];
    if (class_id) { query += ' AND s.class_id=?'; params.push(class_id); }
    if (section_id) { query += ' AND s.section_id=?'; params.push(section_id); }
    if (status) { query += ' AND s.status=?'; params.push(status); }
    if (gender) { query += ' AND s.gender=?'; params.push(gender); }
    query += ' ORDER BY c.numeric_name, s.first_name';
    const [rows] = await pool.query(query, params);
    res.json({ success: true, data: rows, total: rows.length });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/reports/attendance
router.get('/attendance', auth, roleCheck('admin', 'teacher'), async (req, res) => {
  try {
    const { class_id, section_id, from_date, to_date } = req.query;
    if (!from_date || !to_date) return res.status(400).json({ success: false, message: 'Date range required' });

    let query = `SELECT s.id, CONCAT(s.first_name,' ',s.last_name) as student_name,
        s.admission_no, c.class_name, sec.section_name,
        SUM(CASE WHEN a.status='Present' THEN 1 ELSE 0 END) as present,
        SUM(CASE WHEN a.status='Absent' THEN 1 ELSE 0 END) as absent,
        SUM(CASE WHEN a.status='Late' THEN 1 ELSE 0 END) as late,
        SUM(CASE WHEN a.status='Excused' THEN 1 ELSE 0 END) as excused,
        COUNT(a.id) as total_days
       FROM students s
       LEFT JOIN attendance a ON a.student_id=s.id AND a.date BETWEEN ? AND ?
       LEFT JOIN classes c ON s.class_id=c.id
       LEFT JOIN sections sec ON s.section_id=sec.id
       WHERE 1=1`;
    const params = [from_date, to_date];
    if (class_id) { query += ' AND s.class_id=?'; params.push(class_id); }
    if (section_id) { query += ' AND s.section_id=?'; params.push(section_id); }
    query += ' GROUP BY s.id ORDER BY c.numeric_name, s.first_name';

    const [rows] = await pool.query(query, params);
    const data = rows.map(r => ({
      ...r,
      percentage: r.total_days > 0 ? Math.round((r.present / r.total_days) * 100) : 0
    }));
    const avgRate = data.length > 0 ? Math.round(data.reduce((s, r) => s + r.percentage, 0) / data.length) : 0;
    res.json({ success: true, data, averageRate: avgRate });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/reports/examination
router.get('/examination', auth, roleCheck('admin', 'teacher'), async (req, res) => {
  try {
    const { exam_id } = req.query;
    if (!exam_id) return res.status(400).json({ success: false, message: 'exam_id required' });

    const [[exam]] = await pool.query(
      `SELECT e.*, c.class_name FROM examinations e JOIN classes c ON e.class_id=c.id WHERE e.id=?`, [exam_id]
    );
    if (!exam) return res.status(404).json({ success: false, message: 'Exam not found' });

    const [subjects] = await pool.query('SELECT * FROM subjects WHERE class_id=?', [exam.class_id]);
    const [students] = await pool.query(
      'SELECT id, CONCAT(first_name," ",last_name) as name, admission_no FROM students WHERE class_id=? AND status="Active"',
      [exam.class_id]
    );
    const [results] = await pool.query('SELECT * FROM exam_results WHERE exam_id=?', [exam_id]);

    const studentsWithResults = students.map(st => {
      const stResults = {};
      let total = 0, maxTotal = 0;
      subjects.forEach(sub => {
        const r = results.find(r => r.student_id === st.id && r.subject_id === sub.id);
        stResults[sub.id] = r || null;
        if (r) { total += parseFloat(r.marks_obtained); maxTotal += parseFloat(r.max_marks); }
      });
      const pct = maxTotal > 0 ? Math.round((total / maxTotal) * 100) : 0;
      let grade = 'F';
      if (pct >= 90) grade = 'A+'; else if (pct >= 80) grade = 'A';
      else if (pct >= 70) grade = 'B+'; else if (pct >= 60) grade = 'B';
      else if (pct >= 50) grade = 'C+'; else if (pct >= 40) grade = 'C';
      return { ...st, results: stResults, total, max_total: maxTotal, percentage: pct, grade };
    }).sort((a, b) => b.total - a.total).map((st, i) => ({ ...st, rank: i + 1 }));

    // Subject analysis
    const subjectAnalysis = subjects.map(sub => {
      const subResults = results.filter(r => r.subject_id === sub.id).map(r => parseFloat(r.marks_obtained));
      const avg = subResults.length ? Math.round(subResults.reduce((a, b) => a + b, 0) / subResults.length) : 0;
      const highest = subResults.length ? Math.max(...subResults) : 0;
      const lowest = subResults.length ? Math.min(...subResults) : 0;
      const passed = subResults.filter(m => m >= 40).length;
      return { ...sub, average: avg, highest, lowest, pass_rate: subResults.length ? Math.round((passed / subResults.length) * 100) : 0 };
    });

    // Grade distribution
    const gradeDist = { 'A+': 0, A: 0, 'B+': 0, B: 0, 'C+': 0, C: 0, F: 0 };
    studentsWithResults.forEach(s => { if (gradeDist[s.grade] !== undefined) gradeDist[s.grade]++; });

    res.json({ success: true, data: { exam, subjects, students: studentsWithResults, subjectAnalysis, gradeDistribution: gradeDist } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/reports/fees
router.get('/fees', auth, roleCheck('admin'), async (req, res) => {
  try {
    const { class_id, from_date, to_date, status } = req.query;
    let baseWhere = ' WHERE 1=1';
    const params = [];
    if (class_id) { baseWhere += ' AND s.class_id=?'; params.push(class_id); }
    if (status) { baseWhere += ' AND f.status=?'; params.push(status); }
    if (from_date) { baseWhere += ' AND f.created_at >= ?'; params.push(from_date); }
    if (to_date) { baseWhere += ' AND f.created_at <= ?'; params.push(to_date + ' 23:59:59'); }

    // Summary
    const [[summary]] = await pool.query(
      `SELECT SUM(f.amount) as total_charged, SUM(f.paid_amount) as total_collected,
        SUM(f.amount - f.paid_amount) as total_outstanding,
        COUNT(CASE WHEN f.status='Overdue' THEN 1 END) as overdue_count
       FROM fees f JOIN students s ON f.student_id=s.id ${baseWhere}`, params
    );

    // By fee type
    const [byType] = await pool.query(
      `SELECT ft.name, SUM(f.amount) as charged, SUM(f.paid_amount) as collected,
        SUM(f.amount - f.paid_amount) as outstanding
       FROM fees f JOIN fee_types ft ON f.fee_type_id=ft.id JOIN students s ON f.student_id=s.id
       ${baseWhere} GROUP BY ft.id ORDER BY ft.name`, params
    );

    // By student
    const [byStudent] = await pool.query(
      `SELECT CONCAT(s.first_name,' ',s.last_name) as student_name, s.admission_no,
        c.class_name, SUM(f.amount) as total, SUM(f.paid_amount) as paid,
        SUM(f.amount - f.paid_amount) as balance,
        CASE WHEN SUM(f.paid_amount) >= SUM(f.amount) THEN 'Paid'
             WHEN SUM(f.paid_amount) > 0 THEN 'Partial' ELSE 'Unpaid' END as status
       FROM fees f JOIN students s ON f.student_id=s.id
       LEFT JOIN classes c ON s.class_id=c.id
       ${baseWhere} GROUP BY s.id ORDER BY s.first_name`, params
    );

    // By payment method
    const [byMethod] = await pool.query(
      `SELECT f.payment_method, SUM(f.paid_amount) as total_paid, COUNT(*) as count
       FROM fees f JOIN students s ON f.student_id=s.id
       ${baseWhere} AND f.paid_amount > 0 GROUP BY f.payment_method`, params
    );

    res.json({ success: true, data: { summary, byType, byStudent, byMethod } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/reports/teachers
router.get('/teachers', auth, roleCheck('admin'), async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT t.*, COUNT(DISTINCT sub.id) as subject_count, COUNT(DISTINCT tt.id) as schedule_count
       FROM teachers t
       LEFT JOIN subjects sub ON sub.teacher_id=t.id
       LEFT JOIN timetable tt ON tt.teacher_id=t.id
       GROUP BY t.id ORDER BY t.first_name`
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/reports/advanced
router.get('/advanced', auth, roleCheck('admin'), async (req, res) => {
  try {
    const [classPerformance] = await pool.query(
      `SELECT c.name as class_name,
        COUNT(DISTINCT s.id) as student_count,
        COALESCE(SUM(f.paid_amount), 0) as collected_fees,
        COALESCE(SUM(f.amount - f.paid_amount), 0) as pending_fees
       FROM classes c
       LEFT JOIN students s ON s.class_id = c.id
       LEFT JOIN fees f ON f.student_id = s.id
       GROUP BY c.id ORDER BY c.numeric_value ASC`
    );
    const [teacherWorkload] = await pool.query(
      `SELECT CONCAT(t.first_name, ' ', t.last_name) as teacher_name,
        t.qualification, COUNT(DISTINCT sub.id) as subjects, COUNT(DISTINCT tt.id) as weekly_lessons
       FROM teachers t
       LEFT JOIN subjects sub ON sub.teacher_id = t.id
       LEFT JOIN timetable tt ON tt.teacher_id = t.id
       GROUP BY t.id ORDER BY weekly_lessons DESC`
    );
    const [examSummary] = await pool.query(
      `SELECT e.name as exam_name, AVG(er.marks_obtained) as avg_score, COUNT(er.id) as entries
       FROM examinations e
       LEFT JOIN exam_results er ON er.exam_id = e.id
       GROUP BY e.id`
    );
    res.json({ success: true, data: { classPerformance, teacherWorkload, examSummary } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
