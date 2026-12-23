const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { query } = require('../db/pool');
const { formatUser } = require('../db/formatters');

// --- REGISTER (Sign Up) ---
router.post('/register', async (req, res) => {
  try {
    const { fullName, email, phone, password, role, departmentId } = req.body;

    if (!fullName || !email || !phone || !password) {
      return res.status(400).json({
        message: 'Please provide all required fields, including phone number',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedPhone = phone.trim();

    const existing = await query(
      'SELECT id FROM users WHERE email = $1 OR phone = $2 LIMIT 1',
      [normalizedEmail, normalizedPhone]
    );
    if (existing.rows.length > 0) {
      return res.status(400).json({
        message: 'User with this email or phone already exists',
      });
    }

    const allowedRoles = ['user', 'ranger', 'moderator', 'admin'];
    let finalRole = allowedRoles.includes(role) ? role : 'user';
    if (normalizedEmail.endsWith('@slwildlife.lk') && !role) {
      finalRole = 'ranger';
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const inserted = await query(
      `INSERT INTO users (full_name, email, phone, password_hash, role, department_id)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        fullName.trim(),
        normalizedEmail,
        normalizedPhone,
        passwordHash,
        finalRole,
        finalRole === 'ranger' || finalRole === 'moderator' ? departmentId || null : null,
      ]
    );

    const savedUser = formatUser(inserted.rows[0]);

    const token = jwt.sign(
      { id: savedUser.id, role: savedUser.role },
      process.env.JWT_SECRET || 'fallback_secret',
      { expiresIn: '1d' }
    );

    res.status(201).json({
      message: 'User registered successfully!',
      userId: savedUser.id,
      role: savedUser.role,
      token,
      user: savedUser,
    });
  } catch (err) {
    console.error('Registration Error:', err);
    if (err.code === '23505') {
      return res.status(400).json({ message: 'User with this email or phone already exists' });
    }
    res.status(500).json({ error: err.message });
  }
});

// --- LOGIN ---
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const result = await query('SELECT * FROM users WHERE email = $1 LIMIT 1', [normalizedEmail]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    const row = result.rows[0];
    const isMatch = await bcrypt.compare(password, row.password_hash);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const user = formatUser(row);
    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET || 'fallback_secret',
      { expiresIn: '1d' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        _id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        departmentId: user.departmentId,
        points: user.points,
        profileImage: user.profileImage,
        phone: user.phone,
        address: user.address,
      },
    });
  } catch (err) {
    console.error('Login Error:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
