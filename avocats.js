const router = require('express').Router();
const supabase = require('../middleware/supabase');
const { requireAdmin } = require('../middleware/auth');

router.get('/', async (req, res) => {
  const { data, error } = await supabase.from('avocats').select('*').order('nom');
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

router.post('/', requireAdmin, async (req, res) => {
  const { nom, grade } = req.body;
  if (!nom) return res.status(400).json({ error: 'Nom requis' });
  const { data, error } = await supabase.from('avocats').insert([{ nom, grade: grade || 'Avocat' }]).select().single();
  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true, data });
});

router.put('/:id', requireAdmin, async (req, res) => {
  const { nom, grade } = req.body;
  const { data, error } = await supabase.from('avocats').update({ nom, grade }).eq('id', req.params.id).select().single();
  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true, data });
});

router.delete('/:id', requireAdmin, async (req, res) => {
  const { error } = await supabase.from('avocats').delete().eq('id', req.params.id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true });
});

module.exports = router;
