const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticate, authorize } = require('../middleware/auth');
const { body, validationResult } = require('express-validator');
const bcrypt = require('bcrypt');

// Admin dashboard totals
router.get('/dashboard', authenticate, authorize(['system_admin']), async (req,res) => {
  try {
    const users = await db.query('SELECT COUNT(*) FROM users');
    const stores = await db.query('SELECT COUNT(*) FROM stores');
    const ratings = await db.query('SELECT COUNT(*) FROM ratings');
    res.json({ total_users: Number(users.rows[0].count), total_stores: Number(stores.rows[0].count), total_ratings: Number(ratings.rows[0].count) });
  } catch (e) { console.error(e); res.status(500).json({ message: 'Server error' }); }
});

// Create user (admin)
router.post('/users', authenticate, authorize(['system_admin']), [
  body('name').isLength({ min: 20, max: 60 }),
  body('email').isEmail(),
  body('address').isLength({ max: 400 }).optional({ nullable: true }),
  body('password').isString(),
  body('role').isIn(['system_admin','normal_user','store_owner'])
], async (req,res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const { name,email,address,password,role } = req.body;
  const hashed = await bcrypt.hash(password, parseInt(process.env.BCRYPT_ROUNDS || 10));
  try {
    const q = 'INSERT INTO users (name,email,password_hash,address,role) VALUES ($1,$2,$3,$4,$5) RETURNING id,name,email,role';
    const r = await db.query(q, [name,email,hashed,address,role]);
    res.status(201).json({ user: r.rows[0] });
  } catch (e) {
    console.error(e); res.status(500).json({ message: e.message });
  }
});

// List users with basic filter support
router.get('/users', authenticate, authorize(['system_admin']), async (req,res) => {
  const name = req.query.name || '';
  const email = req.query.email || '';
  const role = req.query.role || '';
  const q = `SELECT id,name,email,address,role FROM users WHERE name ILIKE '%'||$1||'%' AND email ILIKE '%'||$2||'%' AND role ILIKE '%'||$3||'%' ORDER BY name LIMIT 500`;
  try {
    const r = await db.query(q, [name,email,role]);
    res.json({ users: r.rows });
  } catch (e) { console.error(e); res.status(500).json({ message: 'Server error' }); }
});

router.post('/stores', authenticate, authorize(['system_admin']), [
  body('name').isLength({ min: 3 }),
  body('email').isEmail().optional({ nullable: true }),
  body('address').isLength({ max: 400 }).optional({ nullable: true }),
  body('owner_id').isInt().optional({ nullable: true })
], async (req,res) => {
  const { name,email,address,owner_id } = req.body;
  try {
    const q = 'INSERT INTO stores (name,email,address,owner_id) VALUES ($1,$2,$3,$4) RETURNING *';
    const r = await db.query(q, [name,email,address,owner_id || null]);
    res.status(201).json({ store: r.rows[0] });
  } catch (e) { console.error(e); res.status(500).json({ message: 'Server error' }); }
});

module.exports = router;
