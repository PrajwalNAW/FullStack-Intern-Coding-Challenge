require('dotenv').config();
const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const ratingRoutes = require('./routes/ratings');
const adminRoutes = require('./routes/admin');
const ownerRoutes = require('./routes/owner');
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/stores', ratingRoutes); // listing and rating endpoints
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/owner', ownerRoutes);

app.get('/api/v1/health', async (req, res) => {
  try {
    await db.query('SELECT 1');
    res.json({ status: 'ok' });
  } catch (e) {
    res.status(500).json({ status: 'error', error: e.message });
  }
});

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`Server running on port ${port}`));
