const router = require('express').Router();
const supabase = require('../middleware/supabase');
const { requireAdmin } = require('../middleware/auth');

// Notes internes admin (nouveau feature)
router.get('/', requireAdmin, async (req, res) => {
  const { data, error } = await supabase.from('notes').select('*').order('created_at', { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

router.post('/', requireAdmin, async (req, res) => {
  const { titre, contenu, couleur } = req.body;
  const { data, error } = await supabase.from('notes').insert([{ titre, contenu, couleur: couleur || '#f97316' }]).select().single();
  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true, data });
});

router.delete('/:id', requireAdmin, async (req, res) => {
  const { error } = await supabase.from('notes').delete().eq('id', req.params.id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true });
});

module.exports = router;
