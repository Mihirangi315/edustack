const express = require('express');
const pool = require('../db');

const router = express.Router();

// GET /api/students/stats - Dashboard summary metrics
router.get('/stats', async (req, res) => {
  try {
    const [[summary]] = await pool.query(`
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN status = 'Active' THEN 1 ELSE 0 END) AS active,
        ROUND(AVG(gpa), 2) AS avgGpa,
        COUNT(DISTINCT department) AS departments
      FROM students
    `);
    res.json({
      total: Number(summary.total) || 0,
      active: Number(summary.active) || 0,
      avgGpa: summary.avgGpa ? Number(summary.avgGpa) : 0,
      departments: Number(summary.departments) || 0,
    });
  } catch (err) {
    console.error('Error fetching stats:', err);
    res.status(500).json({ error: 'Failed to fetch student statistics' });
  }
});

// GET /api/students - List & search students
router.get('/', async (req, res) => {
  try {
    const { q = '', department = '', status = '' } = req.query;
    const conditions = [];
    const params = [];

    if (q.trim()) {
      const like = `%${q.trim()}%`;
      conditions.push(
        '(student_id LIKE ? OR first_name LIKE ? OR last_name LIKE ? OR email LIKE ? OR department LIKE ?)'
      );
      params.push(like, like, like, like, like);
    }

    if (department && department !== 'All') {
      conditions.push('department = ?');
      params.push(department);
    }

    if (status && status !== 'All') {
      conditions.push('status = ?');
      params.push(status);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const [rows] = await pool.query(
      `SELECT * FROM students ${whereClause} ORDER BY created_at DESC, id DESC`,
      params
    );

    res.json(rows);
  } catch (err) {
    console.error('Error fetching students:', err);
    res.status(500).json({ error: 'Failed to fetch students' });
  }
});

// GET /api/students/:id - Get single student
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM students WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error('Error fetching student:', err);
    res.status(500).json({ error: 'Failed to fetch student' });
  }
});

// POST /api/students - Create student
router.post('/', async (req, res) => {
  try {
    const {
      student_id,
      first_name,
      last_name,
      email,
      phone = '',
      department,
      year_of_study = '1st Year',
      gpa = 0.0,
      status = 'Active',
      enrollment_date,
    } = req.body;

    if (!student_id || !first_name || !last_name || !email || !department || !enrollment_date) {
      return res.status(400).json({
        error: 'Missing required fields: student_id, first_name, last_name, email, department, enrollment_date',
      });
    }

    const [result] = await pool.query(
      `INSERT INTO students
        (student_id, first_name, last_name, email, phone, department, year_of_study, gpa, status, enrollment_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [student_id.trim(), first_name.trim(), last_name.trim(), email.trim(), phone.trim(), department.trim(), year_of_study, Number(gpa) || 0, status, enrollment_date]
    );

    const [created] = await pool.query('SELECT * FROM students WHERE id = ?', [result.insertId]);
    res.status(201).json(created[0]);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Student ID or Email already exists' });
    }
    console.error('Error creating student:', err);
    res.status(500).json({ error: 'Failed to create student' });
  }
});

// PUT /api/students/:id - Update student
router.put('/:id', async (req, res) => {
  try {
    const {
      student_id,
      first_name,
      last_name,
      email,
      phone = '',
      department,
      year_of_study,
      gpa,
      status,
      enrollment_date,
    } = req.body;

    if (!student_id || !first_name || !last_name || !email || !department || !enrollment_date) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const [result] = await pool.query(
      `UPDATE students
       SET student_id = ?, first_name = ?, last_name = ?, email = ?, phone = ?,
           department = ?, year_of_study = ?, gpa = ?, status = ?, enrollment_date = ?
       WHERE id = ?`,
      [
        student_id.trim(),
        first_name.trim(),
        last_name.trim(),
        email.trim(),
        phone.trim(),
        department.trim(),
        year_of_study,
        Number(gpa) || 0,
        status,
        enrollment_date,
        req.params.id,
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }

    const [updated] = await pool.query('SELECT * FROM students WHERE id = ?', [req.params.id]);
    res.json(updated[0]);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Student ID or Email already exists' });
    }
    console.error('Error updating student:', err);
    res.status(500).json({ error: 'Failed to update student' });
  }
});

// DELETE /api/students/:id - Delete student
router.delete('/:id', async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM students WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }
    res.json({ message: 'Student deleted successfully', id: Number(req.params.id) });
  } catch (err) {
    console.error('Error deleting student:', err);
    res.status(500).json({ error: 'Failed to delete student' });
  }
});

module.exports = router;

