const router = require('express').Router();

router.post('/login', (req, res) => {
  const { code } = req.body;
  if (code === process.env.ADMIN_CODE) {
    req.session.isAdmin = true;
    res.json({ success: true });
  } else {
    res.status(401).json({ error: '❌ Code incorrect' });
  }
});

router.post('/logout', (req, res) => {
  req.session.destroy();
  res.json({ success: true });
});

router.get('/check', (req, res) => {
  res.json({ isAdmin: !!(req.session && req.session.isAdmin) });
});

module.exports = router;
