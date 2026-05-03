require('dotenv').config();
const express = require('express');
const session = require('express-session');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
  secret: process.env.SESSION_SECRET || 'doj-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 24 * 60 * 60 * 1000 }
}));

// Routes API
app.use('/api/auth',          require('./routes/auth'));
app.use('/api/interventions', require('./routes/interventions'));
app.use('/api/avocats',       require('./routes/avocats'));
app.use('/api/stats',         require('./routes/stats'));
app.use('/api/discord',       require('./routes/discord'));
app.use('/api/bans',          require('./routes/bans'));
app.use('/api/objectifs',     require('./routes/objectifs'));
app.use('/api/notes',         require('./routes/notes'));

// SPA fallback — toutes les pages sont gérées côté client
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`⚖️  DOJ Tracker V2 running on http://localhost:${PORT}`);
});
