const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticate, authorize } = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

// List stores with avg rating and optionally user's rating if authenticated
router.get('/', async (req, res) => {
  const search = req.query.search || '';
  const userId = req.headers.authorization && req.headers.authorization.startsWith('Bearer ') ? null : null;
  const q = `
    SELECT s.id, s.name, s.email, s.address,
      COALESCE(avg_r.avg_rating,0) AS avg_rating,
      COALESCE(ur.rating,0) AS user_rating
    FROM stores s
    LEFT JOIN (
      SELECT store_id, ROUND(AVG(rating)::numeric,2) as avg_rating
      FROM ratings GROUP BY store_id
    ) avg_r ON avg_r.store_id = s.id
    LEFT JOIN ratings ur ON ur.store_id = s.id AND ur.user_id = $1
    WHERE (s.name ILIKE '%'||$2||'%' OR s.address ILIKE '%'||$2||'%')
    ORDER BY s.name ASC
    LIMIT 200
  `;
  // if no authenticated user, pass 0 so ur.rating null -> 0
  const authHeader = req.headers.authorization;
  let uid = 0;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    try {
      const jwt = require('jsonwebtoken');
      const payload = jwt.verify(authHeader.slice(7), process.env.JWT_SECRET);
      uid = payload.sub;
    } catch (e) { uid = 0; }
  }
  try {
    const r = await db.query(q, [uid, search]);
    res.json({ stores: r.rows });
  } catch (e) {
    console.error(e); res.status(500).json({ message: 'Server error' });
  }
});

// Submit/modify rating
router.post('/:storeId/rating', [
  authenticate,
  authorize(['normal_user','system_admin','store_owner']),
  body('rating').isInt({ min: 1, max: 5 })
], async (req,res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const userId = req.user.id;
  const storeId = parseInt(req.params.storeId);
  const rating = parseInt(req.body.rating);

  try {
    const upsertQuery = `
      INSERT INTO ratings (user_id, store_id, rating)
      VALUES ($1,$2,$3)
      ON CONFLICT (user_id, store_id)
      DO UPDATE SET rating = EXCLUDED.rating, updated_at = now()
      RETURNING *;
    `;
    const r = await db.query(upsertQuery, [userId, storeId, rating]);
    const avg = await db.query('SELECT ROUND(AVG(rating)::numeric,2) AS avg_rating FROM ratings WHERE store_id=$1', [storeId]);
    res.json({ rating: r.rows[0], avg_rating: avg.rows[0].avg_rating });
  } catch (err) {
    console.error(err); res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
