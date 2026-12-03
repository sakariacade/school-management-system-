const express = require('express');
const router = express.Router();
const db = require('../config/database');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

// All routes require auth and admin
router.use(auth, roleCheck('admin'));

// GET /api/classes/sections/by-class/:classId - Simple sections list for dropdowns
router.get('/sections/by-class/:classId', async (req, res, next) => {
  try {
    const { classId } = req.params;
    const [sections] = await db.query(
      'SELECT id, class_id, name, capacity FROM sections WHERE class_id = ? ORDER BY name ASC',
      [classId]
    );

    return res.json({
      success: true,
      message: 'Sections retrieved successfully',
      data: sections
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/classes/sections/:id - Update section
router.put('/sections/:id', async (req, res, next) => {
  try {
    const sectionId = req.params.id;
    const { name, capacity } = req.body;

    const [existing] = await db.query('SELECT id FROM sections WHERE id = ?', [sectionId]);
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Section not found'
      });
    }

    await db.query(
      'UPDATE sections SET name = COALESCE(?, name), capacity = COALESCE(?, capacity) WHERE id = ?',
      [name !== undefined ? name : null, capacity !== undefined ? capacity : null, sectionId]
    );

    const [updated] = await db.query('SELECT * FROM sections WHERE id = ?', [sectionId]);

    return res.json({
      success: true,
      message: 'Section updated successfully',
      data: updated[0]
    });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/classes/sections/:id - Delete section
router.delete('/sections/:id', async (req, res, next) => {
  try {
    const sectionId = req.params.id;
    const [existing] = await db.query('SELECT id FROM sections WHERE id = ?', [sectionId]);
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Section not found'
      });
    }

    await db.query('DELETE FROM sections WHERE id = ?', [sectionId]);

    return res.json({
      success: true,
      message: 'Section deleted successfully'
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/classes - All classes with section_count and student_count
router.get('/', async (req, res, next) => {
  try {
    const query = `
      SELECT 
        c.*,
        (SELECT COUNT(*) FROM sections s WHERE s.class_id = c.id) as section_count,
        (SELECT COUNT(*) FROM students st WHERE st.class_id = c.id) as student_count
      FROM classes c
      ORDER BY c.numeric_value ASC, c.name ASC
    `;

    const [classes] = await db.query(query);

    return res.json({
      success: true,
      message: 'Classes retrieved successfully',
      data: classes
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/classes/:id - Get class details with sections
router.get('/:id', async (req, res, next) => {
  try {
    const classId = req.params.id;
    const [classes] = await db.query('SELECT * FROM classes WHERE id = ?', [classId]);

    if (classes.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Class not found'
      });
    }

    const classData = classes[0];

    const [sections] = await db.query(`
      SELECT 
        s.*,
        (SELECT COUNT(*) FROM students st WHERE st.section_id = s.id) as student_count
      FROM sections s
      WHERE s.class_id = ?
      ORDER BY s.name ASC
    `, [classId]);

    classData.sections = sections;

    return res.json({
      success: true,
      message: 'Class details retrieved successfully',
      data: classData
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/classes - Create class + optional sections array
router.post('/', async (req, res, next) => {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    const { name, numeric_value, sections } = req.body;

    if (!name) {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: 'Class name is required'
      });
    }

    const [result] = await connection.query(
      'INSERT INTO classes (name, numeric_value) VALUES (?, ?)',
      [name.trim(), numeric_value || null]
    );

    const classId = result.insertId;

    if (Array.isArray(sections) && sections.length > 0) {
      for (const sec of sections) {
        const secName = typeof sec === 'object' ? sec.name : sec;
        const capacity = typeof sec === 'object' && sec.capacity ? sec.capacity : 40;
        if (secName) {
          await connection.query(
            'INSERT INTO sections (class_id, name, capacity) VALUES (?, ?, ?)',
            [classId, secName.trim(), capacity]
          );
        }
      }
    }

    await connection.commit();

    const [newClass] = await db.query('SELECT * FROM classes WHERE id = ?', [classId]);
    const [createdSections] = await db.query('SELECT * FROM sections WHERE class_id = ?', [classId]);

    return res.status(201).json({
      success: true,
      message: 'Class created successfully',
      data: {
        ...newClass[0],
        sections: createdSections
      }
    });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
});

// PUT /api/classes/:id - Update class
router.put('/:id', async (req, res, next) => {
  try {
    const classId = req.params.id;
    const { name, numeric_value } = req.body;

    const [existing] = await db.query('SELECT id FROM classes WHERE id = ?', [classId]);
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Class not found'
      });
    }

    await db.query(
      'UPDATE classes SET name = COALESCE(?, name), numeric_value = COALESCE(?, numeric_value) WHERE id = ?',
      [name !== undefined ? name : null, numeric_value !== undefined ? numeric_value : null, classId]
    );

    const [updated] = await db.query('SELECT * FROM classes WHERE id = ?', [classId]);

    return res.json({
      success: true,
      message: 'Class updated successfully',
      data: updated[0]
    });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/classes/:id - Delete class (CASCADE)
router.delete('/:id', async (req, res, next) => {
  try {
    const classId = req.params.id;
    const [existing] = await db.query('SELECT id FROM classes WHERE id = ?', [classId]);
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Class not found'
      });
    }

    await db.query('DELETE FROM classes WHERE id = ?', [classId]);

    return res.json({
      success: true,
      message: 'Class and associated sections deleted successfully'
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/classes/:id/sections - Sections with student_count
router.get('/:id/sections', async (req, res, next) => {
  try {
    const classId = req.params.id;
    const [sections] = await db.query(`
      SELECT 
        s.*,
        (SELECT COUNT(*) FROM students st WHERE st.section_id = s.id) as student_count
      FROM sections s
      WHERE s.class_id = ?
      ORDER BY s.name ASC
    `, [classId]);

    return res.json({
      success: true,
      message: 'Class sections retrieved successfully',
      data: sections
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/classes/:id/sections - Add section
router.post('/:id/sections', async (req, res, next) => {
  try {
    const classId = req.params.id;
    const { name, capacity = 40 } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Section name is required'
      });
    }

    const [classCheck] = await db.query('SELECT id FROM classes WHERE id = ?', [classId]);
    if (classCheck.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Class not found'
      });
    }

    const [result] = await db.query(
      'INSERT INTO sections (class_id, name, capacity) VALUES (?, ?, ?)',
      [classId, name.trim(), capacity]
    );

    const [newSection] = await db.query('SELECT * FROM sections WHERE id = ?', [result.insertId]);

    return res.status(201).json({
      success: true,
      message: 'Section added successfully',
      data: newSection[0]
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
