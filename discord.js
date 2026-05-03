const router = require('express').Router();
const supabase = require('../middleware/supabase');
const { requireAdmin } = require('../middleware/auth');
const axios = require('axios');

const EMBED_COLOR = 0xF97316;

router.post('/message', requireAdmin, async (req, res) => {
  const { titre, message, color } = req.body;
  if (!message) return res.status(400).json({ error: 'Message requis' });
  await axios.post(process.env.DISCORD_WEBHOOK_URL, {
    embeds: [{ title: titre || '📢 Annonce DOJ', description: message, color: parseInt(color) || EMBED_COLOR, footer: { text: '⚖️ DOJ Tracker V2' }, timestamp: new Date().toISOString() }]
  }).catch(e => res.status(500).json({ error: e.message }));
  await supabase.from('logs').insert([{ statut: 'ACTION', action: `Discord : "${titre}"` }]);
  res.json({ success: true });
});

router.post('/annonce/:type', requireAdmin, async (req, res) => {
  const type = req.params.type;
  const { data: interventions } = await supabase.from('interventions').select('avocat, created_at');
  const { data: objData } = await supabase.from('objectifs').select('*');
  const obj = {}; (objData || []).forEach(r => { obj[r.cible] = r.valeur; });
  const objG = obj['__global__'] || 20;

  const now = new Date();
  const weekAgo = new Date(now); weekAgo.setDate(now.getDate() - 7);
  const semaine = (interventions || []).filter(r => new Date(r.created_at) >= weekAgo);
  const semCount = {};
  semaine.forEach(r => { semCount[r.avocat] = (semCount[r.avocat] || 0) + 1; });
  const semTotal = Object.values(semCount).reduce((a, b) => a + b, 0);

  const topAvocat = Object.entries(semCount).sort((a, b) => b[1] - a[1])[0];
  const medals = ['🥇', '🥈', '🥉'];
  const classement = Object.entries(semCount).sort((a, b) => b[1] - a[1]).map(([n, v], i) => `${medals[i] || '🏅'} **${n}** — ${v} intervention(s)`).join('\n');

  let payload = {};
  if (type === 'top') {
    payload = { embeds: [{ title: '🎉 Meilleur avocat de la semaine !', description: topAvocat ? `**${topAvocat[0]}** avec **${topAvocat[1]} intervention(s)** 🏆` : 'Aucune donnée', color: 0xF59E0B, footer: { text: '⚖️ DOJ V2' }, timestamp: new Date().toISOString() }] };
  } else if (type === 'staff') {
    payload = { content: '@everyone', embeds: [{ title: '🚨 Annonce Staff — DOJ', description: 'Annonce importante. Restez disponibles.', color: 0xEF4444, footer: { text: '⚖️ DOJ Staff' }, timestamp: new Date().toISOString() }] };
  } else if (type === 'recap') {
    payload = { embeds: [{ title: '📅 Récap de la semaine', color: EMBED_COLOR, fields: [{ name: '📊 Total équipe', value: `\`\`\`${semTotal}/${objG} ${semTotal >= objG ? '✅' : '❌'}\`\`\`` }, { name: '🏆 Classement', value: classement || '_Aucune donnée_' }], footer: { text: '⚖️ DOJ V2' }, timestamp: new Date().toISOString() }] };
  } else if (type === 'ouvert') {
    payload = { embeds: [{ title: '✅ Le DOJ est ouvert !', description: 'Le Département de Justice est maintenant ouvert.', color: 0x22C55E, footer: { text: '⚖️ DOJ V2' }, timestamp: new Date().toISOString() }] };
  } else if (type === 'ferme') {
    payload = { embeds: [{ title: '🔴 Le DOJ est fermé', description: 'Le Département de Justice est maintenant fermé. Revenez plus tard.', color: 0xEF4444, footer: { text: '⚖️ DOJ V2' }, timestamp: new Date().toISOString() }] };
  }

  await axios.post(process.env.DISCORD_WEBHOOK_URL, payload).catch(e => res.status(500).json({ error: e.message }));
  await supabase.from('logs').insert([{ statut: 'ACTION', action: `Annonce rapide : ${type}` }]);
  res.json({ success: true });
});

module.exports = router;
