# ⚖️ DOJ Tracker V2

Application web moderne pour le Département de Justice — stack Node.js + Supabase + Railway.

---

## 🚀 Mise en production (étape par étape)

### ÉTAPE 1 — Créer la base de données Supabase

1. Allez sur [supabase.com](https://supabase.com) → **New Project**
2. Donnez un nom (ex: `doj-tracker`) et choisissez un mot de passe
3. Une fois créé, allez dans **SQL Editor**
4. Copiez-collez le contenu de `supabase-schema.sql` et cliquez **Run**
5. Allez dans **Settings → API** et notez :
   - `Project URL` → `SUPABASE_URL`
   - `anon public` key → `SUPABASE_KEY`

### ÉTAPE 2 — Déployer sur Railway

1. Allez sur [railway.app](https://railway.app) → connectez-vous avec GitHub
2. **New Project → Deploy from GitHub repo**
3. Uploadez ce dossier sur GitHub d'abord (ou utilisez Railway CLI)
4. Dans Railway, allez dans **Variables** et ajoutez :
   ```
   SUPABASE_URL=https://VOTRE_ID.supabase.co
   SUPABASE_KEY=VOTRE_ANON_KEY
   DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/...
   ADMIN_CODE=6954
   SESSION_SECRET=un_secret_long_et_aleatoire
   ```
5. Railway détecte automatiquement Node.js et lance `npm start`
6. Copiez l'URL générée (ex: `doj-tracker.up.railway.app`) → c'est votre site !

### ÉTAPE 3 (optionnel) — Uploader sur GitHub

```bash
cd doj-tracker
git init
git add .
git commit -m "DOJ Tracker V2 initial"
git remote add origin https://github.com/VOTRE_USERNAME/doj-tracker.git
git push -u origin main
```

---

## 🆕 Nouvelles fonctionnalités V2

| Feature | Description |
|---------|-------------|
| **Priorité** | Chaque intervention a un niveau : Urgent 🔴 / Haute 🟡 / Normal 🟠 / Faible ⚪ |
| **Grades** | Les avocats ont un grade (Stagiaire, Avocat, Avocat Senior, Procureur, Juge) |
| **Notes internes** | Bloc-notes admin avec couleurs pour épingler des infos importantes |
| **Recherche temps réel** | Recherche avec debounce automatique |
| **Session persistante** | Rester connecté 24h sans re-saisir le code |
| **Annonce DOJ Fermé** | Nouveau bouton annonce rapide |
| **Suspension 7 jours** | Option de ban longue durée |
| **Filtre panel** | Filtrer les interventions directement dans le panel |
| **Toast notifications** | Notifications visuelles pour toutes les actions |

---

## 📁 Structure du projet

```
doj-tracker/
├── server.js              # Serveur principal
├── package.json
├── railway.json           # Config déploiement
├── supabase-schema.sql    # Schéma base de données
├── .env.example           # Variables d'environnement (template)
├── middleware/
│   ├── supabase.js        # Client Supabase
│   └── auth.js            # Middleware admin
├── routes/
│   ├── auth.js            # Login/logout
│   ├── interventions.js   # CRUD interventions
│   ├── avocats.js         # CRUD avocats
│   ├── stats.js           # Statistiques
│   ├── bans.js            # Suspensions
│   ├── objectifs.js       # Objectifs
│   ├── discord.js         # Webhooks Discord
│   └── notes.js           # Notes internes
└── public/
    └── index.html         # SPA complète (frontend)
```

---

## 🔧 Variables d'environnement

| Variable | Description | Exemple |
|----------|-------------|---------|
| `SUPABASE_URL` | URL de votre projet Supabase | `https://abc.supabase.co` |
| `SUPABASE_KEY` | Clé anon publique Supabase | `eyJ...` |
| `DISCORD_WEBHOOK_URL` | URL webhook Discord | `https://discord.com/api/webhooks/...` |
| `ADMIN_CODE` | Code PIN admin à 4 chiffres | `6954` |
| `SESSION_SECRET` | Secret pour les sessions | `mon_super_secret_123` |
| `PORT` | Port du serveur (auto sur Railway) | `3000` |
