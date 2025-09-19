const express = require('express');
const router = express.Router();
const db = require('../db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');

const validatePassword = (pwd) => {
  const re = /^(?=.*[A-Z])(?=.*[!@#$%^&*()_\-+=\[\]{};:'",.<>\/?\\|]).{8,16}$/;
  return re.test(pwd);
};

router.post('/signup', [
  body('name').isLength({ min: 20, max: 60 }),
  body('email').isEmail(),
  body('address').isLength({ max: 400 }).optional({ nullable: true }),
  body('password').custom(p => validatePassword(p))
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { name, email, address, password } = req.body;
  const hashed = await bcrypt.hash(password, parseInt(process.env.BCRYPT_ROUNDS || 10));
  try {
    const q = 'INSERT INTO users (name,email,password_hash,address,role) VALUES ($1,$2,$3,$4,$5) RETURNING id,name,email,role';
    const r = await db.query(q, [name,email,hashed,address,'normal_user']);
    res.status(201).json({ user: r.rows[0] });
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ message: 'Email already exists' });
    console.error(err); res.status(500).json({ message: 'Server error' });
  }
});

router.post('/login', [
  body('email').isEmail(), body('password').isString()
], async (req,res) => {
  const { email, password } = req.body;
  const { rows } = await db.query('SELECT id,name,email,password_hash,role FROM users WHERE email=$1', [email]);
  if (!rows.length) return res.status(401).json({ message: 'Invalid credentials' });
  const user = rows[0];
  const match = await bcrypt.compare(password, user.password_hash);
  if (!match) return res.status(401).json({ message: 'Invalid credentials' });

  const token = jwt.sign({ sub: user.id, role: user.role, name: user.name, email: user.email }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

module.exports = router;
