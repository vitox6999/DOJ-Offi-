const router = require('express').Router();
const supabase = require('../middleware/supabase');
const { requireAdmin } = require('../middleware/auth');
const axios = require('axios');

router.get('/', async (req, res) => {
  const now = new Date().toISOString();
  const { data, error } = await supabase.from('bans').select('*').gt('fin', now);
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

router.post('/', requireAdmin, async (req, res) => {
  const { avocat, dureeMinutes, raison } = req.body;
  const fin = new Date();
  fin.setMinutes(fin.getMinutes() + parseInt(dureeMinutes));

  // Supprimer ban existant
  await supabase.from('bans').delete().eq('avocat', avocat);
  // Créer nouveau ban
  const { data, error } = await supabase.from('bans').insert([{ avocat, fin: fin.toISOString(), raison: raison || 'Non précisée' }]).select().single();
  if (error) return res.status(500).json({ error: error.message });

  await supabase.from('logs').insert([{ statut: 'BAN', action: `${avocat} suspendu ${dureeMinutes}min — ${raison}` }]);

  if (process.env.DISCORD_WEBHOOK_URL) {
    const dureeLabel = dureeMinutes == 10 ? '10 minutes' : dureeMinutes == 60 ? '1 heure' : dureeMinutes == 1440 ? '24 heures' : `${dureeMinutes} min`;
    await axios.post(process.env.DISCORD_WEBHOOK_URL, {
      embeds: [{ title: '🚫 Sanction — DOJ', color: 0xEF4444, fields: [
        { name: '👨‍⚖️ Avocat', value: `\`${avocat}\``, inline: true },
        { name: '⏱️ Durée', value: `\`${dureeLabel}\``, inline: true },
        { name: '📝 Raison', value: raison || 'Non précisée' }
      ], footer: { text: '⚖️ DOJ Tracker V2' }, timestamp: new Date().toISOString() }]
    }).catch(() => {});
  }

  res.json({ success: true, data });
});

router.delete('/:avocat', requireAdmin, async (req, res) => {
  const { error } = await supabase.from('bans').delete().eq('avocat', req.params.avocat);
  if (error) return res.status(500).json({ error: error.message });
  await supabase.from('logs').insert([{ statut: 'ACTION', action: `${req.params.avocat} débanni` }]);
  res.json({ success: true });
});

module.exports = router;
