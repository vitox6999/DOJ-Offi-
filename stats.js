const router = require('express').Router();
const supabase = require('../middleware/supabase');
const { requireAdmin } = require('../middleware/auth');

router.get('/', async (req, res) => {
  const { data: interventions, error } = await supabase.from('interventions').select('avocat, created_at, priorite');
  if (error) return res.status(500).json({ error: error.message });

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const weekAgo = new Date(today); weekAgo.setDate(today.getDate() - 7);
  const monthAgo = new Date(today); monthAgo.setDate(today.getDate() - 30);

  const perAvocat = {};
  interventions.forEach(r => {
    if (!perAvocat[r.avocat]) perAvocat[r.avocat] = { total: 0, today: 0, week: 0, month: 0, urgent: 0 };
    const d = new Date(r.created_at);
    perAvocat[r.avocat].total++;
    if (d >= today) perAvocat[r.avocat].today++;
    if (d >= weekAgo) perAvocat[r.avocat].week++;
    if (d >= monthAgo) perAvocat[r.avocat].month++;
    if (r.priorite === 'urgent') perAvocat[r.avocat].urgent++;
  });

  const totalAll = interventions.length;
  const todayAll = interventions.filter(r => new Date(r.created_at) >= today).length;
  const weekAll = interventions.filter(r => new Date(r.created_at) >= weekAgo).length;

  res.json({ perAvocat, totalAll, todayAll, weekAll });
});

router.post('/reset', requireAdmin, async (req, res) => {
  // Reset ne supprime pas les interventions, juste log l'action
  const { error } = await supabase.from('logs').insert([{ statut: 'ACTION', action: 'Stats réinitialisées' }]);
  res.json({ success: true });
});

module.exports = router;
