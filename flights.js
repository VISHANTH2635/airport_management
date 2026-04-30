require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const path    = require('path');
const pool    = require('./config/db');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Serve frontend ─────────────────────────────────────────
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// ── API Routes ─────────────────────────────────────────────
app.use('/api/passengers', require('./routes/passengers'));
app.use('/api/flights',    require('./routes/flights'));
app.use('/api/bookings',   require('./routes/bookings'));
app.use('/api/checkins',   require('./routes/checkins'));
app.use('/api/boardings',  require('./routes/boardings'));
app.use('/api/staff',      require('./routes/staff'));
app.use('/api/counters',   require('./routes/counters'));

// ── Health check (also tests DB) ───────────────────────────
app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ success: true, message: 'API running & DB connected', time: new Date() });
  } catch (err) {
    res.status(500).json({ success: false, message: 'DB connection failed: ' + err.message });
  }
});

// ── Catch-all → frontend ───────────────────────────────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'));
});

// ── Start + verify DB first ────────────────────────────────
const PORT = process.env.PORT || 5000;

pool.getConnection()
  .then(conn => {
    conn.release();
    console.log('✅  MySQL connected successfully');
    app.listen(PORT, () => {
      console.log('\n🛫  Server  → http://localhost:' + PORT);
      console.log('📡  API     → http://localhost:' + PORT + '/api');
      console.log('🩺  Health  → http://localhost:' + PORT + '/api/health\n');
    });
  })
  .catch(err => {
    console.error('\n❌  MySQL connection FAILED:', err.message);
    console.error('👉  Open backend/.env and fix DB_PASSWORD then restart\n');
    process.exit(1);
  });
