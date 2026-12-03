const express = require('express');
const router = express.Router();
const db = require('../config/database');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

// All routes require auth and admin
router.use(auth, roleCheck('admin'));

// Helper function to generate receipt number RCP-YYYY-NNN
const generateReceiptNo = async () => {
  const currentYear = new Date().getFullYear();
  const prefix = `RCP-${currentYear}-`;
  const [rows] = await db.query(
    'SELECT receipt_no FROM fees WHERE receipt_no LIKE ? ORDER BY id DESC LIMIT 1',
    [`${prefix}%`]
  );

  let nextNum = 1;
  if (rows.length > 0 && rows[0].receipt_no) {
    const parts = rows[0].receipt_no.split('-');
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

// Helper function to determine fee status
const determineFeeStatus = (amount, paidAmount, dueDate) => {
  const total = Number(amount);
  const paid = Number(paidAmount);
  if (paid >= total && total > 0) return 'paid';
  if (paid > 0) return 'partial';
  if (dueDate) {
    const due = new Date(dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (due < today) return 'overdue';
  }
  return 'unpaid';
};

// GET /api/fees - Paginated, filter student/class/status/date, with summary
router.get('/', async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.max(1, parseInt(req.query.limit) || 10);
    const offset = (page - 1) * limit;

    const { student_id, class_id, status, start_date, end_date, search } = req.query;

    const conditions = [];
    const params = [];

    if (search) {
      conditions.push('(f.receipt_no LIKE ? OR s.first_name LIKE ? OR s.last_name LIKE ? OR s.admission_no LIKE ?)');
      const sp = `%${search.trim()}%`;
      params.push(sp, sp, sp, sp);
    }

    if (student_id) {
      conditions.push('f.student_id = ?');
      params.push(student_id);
    }

    if (class_id) {
      conditions.push('s.class_id = ?');
      params.push(class_id);
    }

    if (status) {
      conditions.push('f.status = ?');
      params.push(status);
    }

    if (start_date && end_date) {
      conditions.push('f.due_date BETWEEN ? AND ?');
      params.push(start_date, end_date);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Overall summary query (independent of pagination)
    const summarySql = `
      SELECT 
        COALESCE(SUM(f.amount), 0) as total_amount,
        COALESCE(SUM(f.paid_amount), 0) as total_collected,
        COALESCE(SUM(f.amount - f.paid_amount), 0) as total_pending,
        SUM(CASE WHEN f.status = 'overdue' OR (f.status != 'paid' AND f.due_date < CURDATE()) THEN 1 ELSE 0 END) as overdue_count
      FROM fees f
      JOIN students s ON f.student_id = s.id
      ${whereClause}
    `;
    const [[summary]] = await db.query(summarySql, params);

    // Total count query for pagination
    const countSql = `
      SELECT COUNT(*) as total 
      FROM fees f 
      JOIN students s ON f.student_id = s.id 
      ${whereClause}
    `;
    const [[countResult]] = await db.query(countSql, params);
    const total = countResult ? countResult.total : 0;
    const pages = Math.ceil(total / limit) || 1;

    // Data query
    const dataSql = `
      SELECT 
        f.*,
        s.admission_no,
        CONCAT(s.first_name, ' ', s.last_name) as student_name,
        c.name as class_name,
        sec.name as section_name,
        ft.name as fee_type_name
      FROM fees f
      JOIN students s ON f.student_id = s.id
      LEFT JOIN classes c ON s.class_id = c.id
      LEFT JOIN sections sec ON s.section_id = sec.id
      JOIN fee_types ft ON f.fee_type_id = ft.id
      ${whereClause}
      ORDER BY f.id DESC
      LIMIT ? OFFSET ?
    `;

    const [fees] = await db.query(dataSql, [...params, limit, offset]);

    return res.json({
      success: true,
      message: 'Fees retrieved successfully',
      data: fees,
      summary: {
        totalAmount: Number(summary ? summary.total_amount : 0),
        totalCollected: Number(summary ? summary.total_collected : 0),
        totalPending: Number(summary ? summary.total_pending : 0),
        overdueCount: Number(summary ? summary.overdue_count : 0)
      },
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

// GET /api/fees/:id/receipt - Full receipt data with JOINs
router.get('/:id/receipt', async (req, res, next) => {
  try {
    const feeId = req.params.id;

    const [fees] = await db.query(`
      SELECT 
        f.*,
        s.admission_no,
        s.first_name,
        s.last_name,
        CONCAT(s.first_name, ' ', s.last_name) as student_name,
        s.phone as student_phone,
        c.name as class_name,
        sec.name as section_name,
        p.first_name as parent_first_name,
        p.last_name as parent_last_name,
        p.phone as parent_phone,
        ft.name as fee_type_name,
        ft.description as fee_type_description,
        ay.name as academic_year_name
      FROM fees f
      JOIN students s ON f.student_id = s.id
      LEFT JOIN classes c ON s.class_id = c.id
      LEFT JOIN sections sec ON s.section_id = sec.id
      LEFT JOIN parents p ON s.parent_id = p.id
      JOIN fee_types ft ON f.fee_type_id = ft.id
      LEFT JOIN academic_years ay ON f.academic_year_id = ay.id
      WHERE f.id = ?
    `, [feeId]);

    if (fees.length === 0) {
      return res.status(404).json({ success: false, message: 'Fee record not found' });
    }

    const [settingsRows] = await db.query('SELECT setting_key, setting_value FROM settings');
    const settings = {};
    settingsRows.forEach(row => {
      settings[row.setting_key] = row.setting_value;
    });

    return res.json({
      success: true,
      message: 'Fee receipt retrieved successfully',
      data: {
        receipt: fees[0],
        school_info: settings
      }
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/fees - Create fee
router.post('/', async (req, res, next) => {
  try {
    const {
      student_id,
      fee_type_id,
      academic_year_id,
      amount,
      paid_amount = 0,
      due_date,
      paid_date,
      payment_method = 'cash',
      remarks
    } = req.body;

    if (!student_id || !fee_type_id || amount === undefined || !due_date) {
      return res.status(400).json({
        success: false,
        message: 'student_id, fee_type_id, amount, and due_date are required'
      });
    }

    const receipt_no = await generateReceiptNo();
    const finalPaidAmount = Number(paid_amount) || 0;
    const finalAmount = Number(amount);
    const status = determineFeeStatus(finalAmount, finalPaidAmount, due_date);
    const finalPaidDate = finalPaidAmount > 0 ? (paid_date || new Date().toISOString().slice(0, 10)) : null;

    const [result] = await db.query(`
      INSERT INTO fees (
        receipt_no, student_id, fee_type_id, academic_year_id,
        amount, paid_amount, due_date, paid_date, status, payment_method, remarks
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      receipt_no,
      student_id,
      fee_type_id,
      academic_year_id || null,
      finalAmount,
      finalPaidAmount,
      due_date,
      finalPaidDate,
      status,
      payment_method,
      remarks || null
    ]);

    const [newFee] = await db.query(`
      SELECT f.*, s.admission_no, CONCAT(s.first_name, ' ', s.last_name) as student_name, ft.name as fee_type_name
      FROM fees f
      JOIN students s ON f.student_id = s.id
      JOIN fee_types ft ON f.fee_type_id = ft.id
      WHERE f.id = ?
    `, [result.insertId]);

    return res.status(201).json({
      success: true,
      message: 'Fee entry created successfully',
      data: newFee[0]
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/fees/:id/pay - Payment update
router.put('/:id/pay', async (req, res, next) => {
  try {
    const feeId = req.params.id;
    const { amount, payment_method = 'cash', remarks } = req.body;

    if (!amount || Number(amount) <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Valid payment amount greater than 0 is required'
      });
    }

    const [existing] = await db.query('SELECT * FROM fees WHERE id = ?', [feeId]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Fee record not found' });
    }

    const fee = existing[0];
    const newPaidAmount = Number(fee.paid_amount) + Number(amount);
    const status = determineFeeStatus(fee.amount, newPaidAmount, fee.due_date);
    const paidDate = new Date().toISOString().slice(0, 10);

    await db.query(`
      UPDATE fees SET
        paid_amount = ?,
        status = ?,
        paid_date = ?,
        payment_method = ?,
        remarks = COALESCE(?, remarks)
      WHERE id = ?
    `, [newPaidAmount, status, paidDate, payment_method, remarks || null, feeId]);

    const [updated] = await db.query(`
      SELECT f.*, s.admission_no, CONCAT(s.first_name, ' ', s.last_name) as student_name, ft.name as fee_type_name
      FROM fees f
      JOIN students s ON f.student_id = s.id
      JOIN fee_types ft ON f.fee_type_id = ft.id
      WHERE f.id = ?
    `, [feeId]);

    return res.json({
      success: true,
      message: 'Payment recorded successfully',
      data: updated[0]
    });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/fees/:id - Delete fee
router.delete('/:id', async (req, res, next) => {
  try {
    const feeId = req.params.id;
    const [existing] = await db.query('SELECT id FROM fees WHERE id = ?', [feeId]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Fee record not found' });
    }

    await db.query('DELETE FROM fees WHERE id = ?', [feeId]);

    return res.json({
      success: true,
      message: 'Fee record deleted successfully'
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
