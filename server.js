require('dotenv').config();

const express = require('express');
const path = require('path');
const mysql = require('mysql2/promise');

const app = express();
const PORT = process.env.PORT || 5000;

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'student_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const allowedFields = [
  'roll_no', 'name', 'email', 'phone', 'gender',
  'course', 'semester', 'date_of_birth', 'address'
];

function validateStudent(body) {
  const required = ['roll_no', 'name', 'email', 'gender', 'course', 'semester'];
  for (const field of required) {
    if (body[field] === undefined || body[field] === null || String(body[field]).trim() === '') {
      return `${field} is required`;
    }
  }

  const semester = Number(body.semester);
  if (!Number.isInteger(semester) || semester < 1 || semester > 8) {
    return 'Semester must be between 1 and 8';
  }

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email);
  if (!emailOk) return 'Please enter a valid email';

  if (!['Male', 'Female', 'Other'].includes(body.gender)) {
    return 'Invalid gender';
  }

  return null;
}

function cleanStudent(body) {
  const result = {};
  for (const field of allowedFields) {
    if (body[field] !== undefined) result[field] = body[field];
  }
  return result;
}

app.get('/api/students', async (req, res) => {
  try {
    const search = String(req.query.search || '').trim();
    const course = String(req.query.course || '').trim();

    let sql = `SELECT * FROM students`;
    const conditions = [];
    const params = [];

    if (search) {
      conditions.push(`(roll_no LIKE ? OR name LIKE ? OR email LIKE ? OR phone LIKE ?)`);
      const value = `%${search}%`;
      params.push(value, value, value, value);
    }

    if (course) {
      conditions.push(`course = ?`);
      params.push(course);
    }

    if (conditions.length) sql += ` WHERE ${conditions.join(' AND ')}`;
    sql += ` ORDER BY id DESC`;

    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to fetch students' });
  }
});

app.get('/api/students/:id', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM students WHERE id = ?',
      [req.params.id]
    );

    if (!rows.length) return res.status(404).json({ message: 'Student not found' });
    res.json(rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to fetch student' });
  }
});

app.post('/api/students', async (req, res) => {
  try {
    const error = validateStudent(req.body);
    if (error) return res.status(400).json({ message: error });

    const data = cleanStudent(req.body);

    const sql = `
      INSERT INTO students
      (roll_no, name, email, phone, gender, course, semester, date_of_birth, address)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const values = [
      data.roll_no.trim(),
      data.name.trim(),
      data.email.trim(),
      data.phone || null,
      data.gender,
      data.course.trim(),
      Number(data.semester),
      data.date_of_birth || null,
      data.address || null
    ];

    const [result] = await pool.execute(sql, values);
    const [rows] = await pool.query('SELECT * FROM students WHERE id = ?', [result.insertId]);

    res.status(201).json(rows[0]);
  } catch (error) {
    console.error(error);
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Roll number or email already exists' });
    }
    res.status(500).json({ message: 'Failed to add student' });
  }
});

app.put('/api/students/:id', async (req, res) => {
  try {
    const error = validateStudent(req.body);
    if (error) return res.status(400).json({ message: error });

    const data = cleanStudent(req.body);

    const sql = `
      UPDATE students SET
      roll_no = ?, name = ?, email = ?, phone = ?, gender = ?,
      course = ?, semester = ?, date_of_birth = ?, address = ?
      WHERE id = ?
    `;

    const values = [
      data.roll_no.trim(),
      data.name.trim(),
      data.email.trim(),
      data.phone || null,
      data.gender,
      data.course.trim(),
      Number(data.semester),
      data.date_of_birth || null,
      data.address || null,
      req.params.id
    ];

    const [result] = await pool.execute(sql, values);

    if (!result.affectedRows) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const [rows] = await pool.query('SELECT * FROM students WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (error) {
    console.error(error);
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Roll number or email already exists' });
    }
    res.status(500).json({ message: 'Failed to update student' });
  }
});

app.delete('/api/students/:id', async (req, res) => {
  try {
    const [result] = await pool.execute(
      'DELETE FROM students WHERE id = ?',
      [req.params.id]
    );

    if (!result.affectedRows) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.json({ message: 'Student deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to delete student' });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

async function startServer() {
  try {
    const connection = await pool.getConnection();
    await connection.ping();
    connection.release();

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('MySQL connection failed.');
    console.error(error.message);
    process.exit(1);
  }
}

startServer();
