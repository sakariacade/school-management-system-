const express = require('express');
const router = express.Router();
const db = require('../config/database');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

// All routes require authentication
router.use(auth);

// Grading helper: A+>=90, A>=80, B+>=70, B>=60, C+>=50, C>=40, F<40
const calculateGrade = (marks, maxMarks = 100) => {
  const percentage = (Number(marks) / Number(maxMarks)) * 100;
  if (percentage >= 90) return 'A+';
  if (percentage >= 80) return 'A';
  if (percentage >= 70) return 'B+';
  if (percentage >= 60) return 'B';
  if (percentage >= 50) return 'C+';
  if (percentage >= 40) return 'C';
  return 'F';
};

// GET /api/examinations - [admin/teacher] Paginated, filter type/class/status
router.get('/', roleCheck('admin', 'teacher'), async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.max(1, parseInt(req.query.limit) || 10);
    const offset = (page - 1) * limit;

    const { exam_type, class_id, status, academic_year_id, search } = req.query;

    const conditions = [];
    const params = [];

    if (search) {
      conditions.push('(e.name LIKE ? OR e.exam_type LIKE ?)');
      params.push(`%${search.trim()}%`, `%${search.trim()}%`);
    }

    if (exam_type) {
      conditions.push('e.exam_type = ?');
      params.push(exam_type);
    }

    if (class_id) {
      conditions.push('e.class_id = ?');
      params.push(class_id);
    }

    if (status) {
      conditions.push('e.status = ?');
      params.push(status);
    }

    if (academic_year_id) {
      conditions.push('e.academic_year_id = ?');
      params.push(academic_year_id);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const countSql = `SELECT COUNT(*) as total FROM examinations e ${whereClause}`;
    const [[countResult]] = await db.query(countSql, params);
    const total = countResult ? countResult.total : 0;
    const pages = Math.ceil(total / limit) || 1;

    const dataSql = `
      SELECT 
        e.*,
        c.name as class_name,
        ay.name as academic_year_name,
        (SELECT COUNT(DISTINCT student_id) FROM exam_results WHERE exam_id = e.id) as students_appeared
      FROM examinations e
      LEFT JOIN classes c ON e.class_id = c.id
      LEFT JOIN academic_years ay ON e.academic_year_id = ay.id
      ${whereClause}
      ORDER BY e.start_date DESC, e.id DESC
      LIMIT ? OFFSET ?
    `;

    const [exams] = await db.query(dataSql, [...params, limit, offset]);

    return res.json({
      success: true,
      message: 'Examinations retrieved successfully',
      data: exams,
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

// GET /api/examinations/:id/results - [admin/teacher] All results with subjects, students, totals, grades, ranks
router.get('/:id/results', roleCheck('admin', 'teacher'), async (req, res, next) => {
  try {
    const examId = req.params.id;

    const [exams] = await db.query(`
      SELECT e.*, c.name as class_name 
      FROM examinations e 
      LEFT JOIN classes c ON e.class_id = c.id 
      WHERE e.id = ?
    `, [examId]);

    if (exams.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Examination not found'
      });
    }

    const [rows] = await db.query(`
      SELECT 
        er.id as result_id,
        er.exam_id,
        er.student_id,
        er.subject_id,
        er.marks_obtained,
        er.max_marks,
        er.grade,
        er.remarks,
        s.admission_no,
        CONCAT(s.first_name, ' ', s.last_name) as student_name,
        s.class_id,
        s.section_id,
        sec.name as section_name,
        sub.name as subject_name,
        sub.code as subject_code
      FROM exam_results er
      JOIN students s ON er.student_id = s.id
      LEFT JOIN sections sec ON s.section_id = sec.id
      JOIN subjects sub ON er.subject_id = sub.id
      WHERE er.exam_id = ?
      ORDER BY s.id ASC, sub.name ASC
    `, [examId]);

    // Aggregate by student
    const studentMap = {};
    for (const r of rows) {
      if (!studentMap[r.student_id]) {
        studentMap[r.student_id] = {
          student_id: r.student_id,
          admission_no: r.admission_no,
          student_name: r.student_name,
          section_name: r.section_name,
          subjects: [],
          total_marks_obtained: 0,
          total_max_marks: 0
        };
      }
      studentMap[r.student_id].subjects.push({
        subject_id: r.subject_id,
        subject_name: r.subject_name,
        subject_code: r.subject_code,
        marks_obtained: Number(r.marks_obtained),
        max_marks: Number(r.max_marks),
        grade: r.grade,
        remarks: r.remarks
      });
      studentMap[r.student_id].total_marks_obtained += Number(r.marks_obtained);
      studentMap[r.student_id].total_max_marks += Number(r.max_marks);
    }

    const studentList = Object.values(studentMap).map(s => {
      const percentage = s.total_max_marks > 0
        ? Number(((s.total_marks_obtained / s.total_max_marks) * 100).toFixed(1))
        : 0;
      return {
        ...s,
        percentage,
        overall_grade: calculateGrade(s.total_marks_obtained, s.total_max_marks)
      };
    });

    // Sort by total_marks_obtained descending to assign rank
    studentList.sort((a, b) => b.total_marks_obtained - a.total_marks_obtained);
    studentList.forEach((s, idx) => {
      s.rank = idx + 1;
    });

    return res.json({
      success: true,
      message: 'Examination results retrieved successfully',
      data: {
        examination: exams[0],
        students: studentList,
        raw_results: rows
      }
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/examinations/:id/results/:studentId - Individual results with rank
router.get('/:id/results/:studentId', async (req, res, next) => {
  try {
    const { id: examId, studentId } = req.params;

    const [exams] = await db.query('SELECT * FROM examinations WHERE id = ?', [examId]);
    if (exams.length === 0) {
      return res.status(404).json({ success: false, message: 'Examination not found' });
    }

    const [studentRows] = await db.query(`
      SELECT s.*, c.name as class_name, sec.name as section_name
      FROM students s
      LEFT JOIN classes c ON s.class_id = c.id
      LEFT JOIN sections sec ON s.section_id = sec.id
      WHERE s.id = ?
    `, [studentId]);

    if (studentRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    // Results for this student
    const [subjectResults] = await db.query(`
      SELECT 
        er.*,
        sub.name as subject_name,
        sub.code as subject_code
      FROM exam_results er
      JOIN subjects sub ON er.subject_id = sub.id
      WHERE er.exam_id = ? AND er.student_id = ?
    `, [examId, studentId]);

    // Calculate rank across all students in this exam
    const [allStudentTotals] = await db.query(`
      SELECT 
        student_id,
        SUM(marks_obtained) as total_marks
      FROM exam_results
      WHERE exam_id = ?
      GROUP BY student_id
      ORDER BY total_marks DESC
    `, [examId]);

    let rank = null;
    allStudentTotals.forEach((row, index) => {
      if (String(row.student_id) === String(studentId)) {
        rank = index + 1;
      }
    });

    const totalObtained = subjectResults.reduce((acc, r) => acc + Number(r.marks_obtained), 0);
    const totalMax = subjectResults.reduce((acc, r) => acc + Number(r.max_marks), 0);
    const percentage = totalMax > 0 ? Number(((totalObtained / totalMax) * 100).toFixed(1)) : 0;
    const overallGrade = calculateGrade(totalObtained, totalMax);

    return res.json({
      success: true,
      message: 'Student exam result retrieved successfully',
      data: {
        examination: exams[0],
        student: studentRows[0],
        subjects: subjectResults,
        summary: {
          total_marks_obtained: totalObtained,
          total_max_marks: totalMax,
          percentage,
          grade: overallGrade,
          rank: rank || 1,
          total_students: allStudentTotals.length
        }
      }
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/examinations/:id/results - [admin/teacher] Save results
router.post('/:id/results', roleCheck('admin', 'teacher'), async (req, res, next) => {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    const examId = req.params.id;
    const { subject_id, results } = req.body;

    if (!subject_id || !Array.isArray(results) || results.length === 0) {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: 'subject_id and results array are required'
      });
    }

    const upsertSql = `
      INSERT INTO exam_results (
        exam_id, student_id, subject_id, marks_obtained, max_marks, grade, remarks
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        marks_obtained = VALUES(marks_obtained),
        max_marks = VALUES(max_marks),
        grade = VALUES(grade),
        remarks = VALUES(remarks),
        updated_at = CURRENT_TIMESTAMP
    `;

    for (const r of results) {
      const marks = Number(r.marks_obtained || 0);
      const maxMarks = Number(r.max_marks || 100);
      const grade = r.grade || calculateGrade(marks, maxMarks);

      await connection.query(upsertSql, [
        examId,
        r.student_id,
        subject_id,
        marks,
        maxMarks,
        grade,
        r.remarks || null
      ]);
    }

    await connection.commit();

    return res.json({
      success: true,
      message: `Exam results recorded successfully for ${results.length} students`
    });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
});

// GET /api/examinations/:id - Single exam
router.get('/:id', roleCheck('admin', 'teacher'), async (req, res, next) => {
  try {
    const examId = req.params.id;
    const [exams] = await db.query(`
      SELECT e.*, c.name as class_name, ay.name as academic_year_name
      FROM examinations e
      LEFT JOIN classes c ON e.class_id = c.id
      LEFT JOIN academic_years ay ON e.academic_year_id = ay.id
      WHERE e.id = ?
    `, [examId]);

    if (exams.length === 0) {
      return res.status(404).json({ success: false, message: 'Examination not found' });
    }

    return res.json({
      success: true,
      message: 'Examination retrieved successfully',
      data: exams[0]
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/examinations - [admin] Create exam
router.post('/', roleCheck('admin'), async (req, res, next) => {
  try {
    const { name, exam_type = 'Term Exam', class_id, start_date, end_date, academic_year_id, status = 'upcoming' } = req.body;

    if (!name || !start_date || !end_date) {
      return res.status(400).json({
        success: false,
        message: 'Name, start_date, and end_date are required'
      });
    }

    const [result] = await db.query(`
      INSERT INTO examinations (name, exam_type, class_id, start_date, end_date, academic_year_id, status)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [name.trim(), exam_type, class_id || null, start_date, end_date, academic_year_id || null, status]);

    const [newExam] = await db.query('SELECT * FROM examinations WHERE id = ?', [result.insertId]);

    return res.status(201).json({
      success: true,
      message: 'Examination created successfully',
      data: newExam[0]
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/examinations/:id - [admin] Update exam
router.put('/:id', roleCheck('admin'), async (req, res, next) => {
  try {
    const examId = req.params.id;
    const { name, exam_type, class_id, start_date, end_date, academic_year_id, status } = req.body;

    const [existing] = await db.query('SELECT id FROM examinations WHERE id = ?', [examId]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Examination not found' });
    }

    await db.query(`
      UPDATE examinations SET
        name = COALESCE(?, name),
        exam_type = COALESCE(?, exam_type),
        class_id = COALESCE(?, class_id),
        start_date = COALESCE(?, start_date),
        end_date = COALESCE(?, end_date),
        academic_year_id = COALESCE(?, academic_year_id),
        status = COALESCE(?, status)
      WHERE id = ?
    `, [
      name !== undefined ? name : null,
      exam_type !== undefined ? exam_type : null,
      class_id !== undefined ? class_id : null,
      start_date !== undefined ? start_date : null,
      end_date !== undefined ? end_date : null,
      academic_year_id !== undefined ? academic_year_id : null,
      status !== undefined ? status : null,
      examId
    ]);

    const [updated] = await db.query('SELECT * FROM examinations WHERE id = ?', [examId]);

    return res.json({
      success: true,
      message: 'Examination updated successfully',
      data: updated[0]
    });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/examinations/:id - [admin] DELETE (CASCADE)
router.delete('/:id', roleCheck('admin'), async (req, res, next) => {
  try {
    const examId = req.params.id;
    const [existing] = await db.query('SELECT id FROM examinations WHERE id = ?', [examId]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Examination not found' });
    }

    await db.query('DELETE FROM examinations WHERE id = ?', [examId]);

    return res.json({
      success: true,
      message: 'Examination deleted successfully'
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
