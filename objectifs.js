const router = require('express').Router();
const supabase = require('../middleware/supabase');
const { requireAdmin } = require('../middleware/auth');

router.get('/', async (req, res) => {
  const { data, error } = await supabase.from('objectifs').select('*');
  if (error) return res.status(500).json({ error: error.message });
  const obj = {};
  data.forEach(r => { obj[r.cible] = r.valeur; });
  res.json(obj);
});

router.post('/', requireAdmin, async (req, res) => {
  const objectifs = req.body; // { __global__: 20, Avocat1: 10, ... }
  for (const [cible, valeur] of Object.entries(objectifs)) {
    await supabase.from('objectifs').upsert({ cible, valeur }, { onConflict: 'cible' });
  }
  await supabase.from('logs').insert([{ statut: 'ACTION', action: 'Objectifs mis à jour' }]);
  res.json({ success: true });
});

module.exports = router;
