const router = require('express').Router();
const supabase = require('../middleware/supabase');
const { requireAdmin } = require('../middleware/auth');
const axios = require('axios');

// GET toutes les interventions
router.get('/', async (req, res) => {
  const { data, error } = await supabase
    .from('interventions')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// GET recherche
router.get('/search', async (req, res) => {
  const q = req.query.q || '';
  const { data, error } = await supabase
    .from('interventions')
    .select('*')
    .or(`avocat.ilike.%${q}%,client.ilike.%${q}%,note.ilike.%${q}%`)
    .order('created_at', { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// GET stats par avocat
router.get('/stats', async (req, res) => {
  const { data, error } = await supabase
    .from('interventions')
    .select('avocat');
  if (error) return res.status(500).json({ error: error.message });
  const counts = {};
  data.forEach(r => { counts[r.avocat] = (counts[r.avocat] || 0) + 1; });
  const sorted = Object.entries(counts)
    .map(([avocat, total]) => ({ avocat, total }))
    .sort((a, b) => b.total - a.total);
  res.json(sorted);
});

// POST créer une intervention
router.post('/', async (req, res) => {
  const { avocat, lien, client, note, priorite } = req.body;
  if (!avocat || !lien || !client) return res.status(400).json({ error: 'Champs manquants' });

  // Vérif ban
  const now = new Date().toISOString();
  const { data: ban } = await supabase
    .from('bans')
    .select('*')
    .eq('avocat', avocat)
    .gt('fin', now)
    .single();
  if (ban) return res.status(403).json({ error: `🚫 ${avocat} est suspendu jusqu'au ${new Date(ban.fin).toLocaleString('fr-FR')}` });

  // Vérif doublon lien
  const { data: existing } = await supabase
    .from('interventions')
    .select('id')
    .eq('lien', lien)
    .single();
  if (existing) return res.status(409).json({ error: '🚫 Ce lien Discord a déjà été utilisé !' });

  const { data, error } = await supabase
    .from('interventions')
    .insert([{ avocat, lien, client, note: note || '', priorite: priorite || 'normal' }])
    .select()
    .single();
  if (error) return res.status(500).json({ error: error.message });

  // Discord notif
  if (process.env.DISCORD_WEBHOOK_URL) {
    const colors = { urgent: 0xEF4444, haute: 0xF59E0B, normal: 0xF97316, faible: 0x6B7280 };
    const color = colors[priorite] || 0xF97316;
    await axios.post(process.env.DISCORD_WEBHOOK_URL, {
      embeds: [{
        title: priorite === 'urgent' ? '🚨 Intervention URGENTE' : '⚖️ Nouvelle Intervention',
        color,
        fields: [
          { name: '👨‍⚖️ Avocat', value: `\`${avocat}\``, inline: true },
          { name: '👤 Client', value: `\`${client}\``, inline: true },
          { name: '🔗 Lien', value: lien },
          ...(note ? [{ name: '📝 Note', value: note }] : []),
          { name: '⚡ Priorité', value: priorite || 'normal', inline: true }
        ],
        footer: { text: '⚖️ DOJ Tracker V2' },
        timestamp: new Date().toISOString()
      }]
    }).catch(() => {});
  }

  res.json({ success: true, data });
});

// PUT modifier
router.put('/:id', requireAdmin, async (req, res) => {
  const { avocat, lien, client, note, priorite } = req.body;
  const { data, error } = await supabase
    .from('interventions')
    .update({ avocat, lien, client, note, priorite })
    .eq('id', req.params.id)
    .select()
    .single();
  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true, data });
});

// DELETE supprimer
router.delete('/:id', requireAdmin, async (req, res) => {
  const { error } = await supabase
    .from('interventions')
    .delete()
    .eq('id', req.params.id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true });
});

module.exports = router;
