const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticate, authorize } = require('../middleware/auth');

// list stores owned by owner
router.get('/stores', authenticate, authorize(['store_owner']), async (req,res) => {
  try {
    const r = await db.query('SELECT * FROM stores WHERE owner_id=$1', [req.user.id]);
    res.json({ stores: r.rows });
  } catch (e) { console.error(e); res.status(500).json({ message: 'Server error' }); }
});

// ratings for a specific store (owner must own)
router.get('/stores/:id/ratings', authenticate, authorize(['store_owner']), async (req,res) => {
  const storeId = parseInt(req.params.id);
  try {
    const s = await db.query('SELECT owner_id FROM stores WHERE id=$1', [storeId]);
    if (!s.rows.length) return res.status(404).json({ message: 'Store not found' });
    if (s.rows[0].owner_id !== req.user.id) return res.status(403).json({ message: 'Forbidden' });
    const r = await db.query('SELECT u.id as user_id, u.name, u.email, r.rating, r.created_at FROM ratings r JOIN users u ON u.id=r.user_id WHERE r.store_id=$1', [storeId]);
    const avg = await db.query('SELECT ROUND(AVG(rating)::numeric,2) as avg_rating FROM ratings WHERE store_id=$1', [storeId]);
    res.json({ raters: r.rows, avg_rating: avg.rows[0].avg_rating });
  } catch (e) { console.error(e); res.status(500).json({ message: 'Server error' }); }
});

module.exports = router;
