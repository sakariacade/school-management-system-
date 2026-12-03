const express = require('express');
const router = express.Router();
const db = require('../config/database');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

// All routes require auth and admin
router.use(auth, roleCheck('admin'));

// GET /api/fee-types - List all fee types
router.get('/', async (req, res, next) => {
  try {
    const [types] = await db.query(`
      SELECT 
        ft.*,
        (SELECT COUNT(*) FROM fees WHERE fee_type_id = ft.id) as fees_assigned_count
      FROM fee_types ft
      ORDER BY ft.id ASC
    `);

    return res.json({
      success: true,
      message: 'Fee types retrieved successfully',
      data: types
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/fee-types/:id - Single fee type
router.get('/:id', async (req, res, next) => {
  try {
    const typeId = req.params.id;
    const [types] = await db.query('SELECT * FROM fee_types WHERE id = ?', [typeId]);

    if (types.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Fee type not found'
      });
    }

    return res.json({
      success: true,
      message: 'Fee type retrieved successfully',
      data: types[0]
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/fee-types - Create fee type
router.post('/', async (req, res, next) => {
  try {
    const { name, description, amount, frequency = 'monthly' } = req.body;

    if (!name || amount === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Name and amount are required'
      });
    }

    const [result] = await db.query(
      'INSERT INTO fee_types (name, description, amount, frequency) VALUES (?, ?, ?, ?)',
      [name.trim(), description || null, Number(amount), frequency]
    );

    const [newType] = await db.query('SELECT * FROM fee_types WHERE id = ?', [result.insertId]);

    return res.status(201).json({
      success: true,
      message: 'Fee type created successfully',
      data: newType[0]
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/fee-types/:id - Update fee type
router.put('/:id', async (req, res, next) => {
  try {
    const typeId = req.params.id;
    const { name, description, amount, frequency } = req.body;

    const [existing] = await db.query('SELECT id FROM fee_types WHERE id = ?', [typeId]);
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Fee type not found'
      });
    }

    await db.query(`
      UPDATE fee_types SET
        name = COALESCE(?, name),
        description = COALESCE(?, description),
        amount = COALESCE(?, amount),
        frequency = COALESCE(?, frequency)
      WHERE id = ?
    `, [
      name !== undefined ? name : null,
      description !== undefined ? description : null,
      amount !== undefined ? Number(amount) : null,
      frequency !== undefined ? frequency : null,
      typeId
    ]);

    const [updated] = await db.query('SELECT * FROM fee_types WHERE id = ?', [typeId]);

    return res.json({
      success: true,
      message: 'Fee type updated successfully',
      data: updated[0]
    });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/fee-types/:id - Delete fee type
router.delete('/:id', async (req, res, next) => {
  try {
    const typeId = req.params.id;
    const [existing] = await db.query('SELECT id FROM fee_types WHERE id = ?', [typeId]);
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Fee type not found'
      });
    }

    await db.query('DELETE FROM fee_types WHERE id = ?', [typeId]);

    return res.json({
      success: true,
      message: 'Fee type deleted successfully'
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
