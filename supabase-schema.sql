-- ================================================
-- DOJ TRACKER V2 — Schéma Supabase
-- Exécuter dans l'éditeur SQL de Supabase
-- ================================================

-- Table: interventions
CREATE TABLE interventions (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  avocat      TEXT NOT NULL,
  lien        TEXT NOT NULL UNIQUE,
  client      TEXT NOT NULL,
  note        TEXT DEFAULT '',
  priorite    TEXT DEFAULT 'normal' CHECK (priorite IN ('urgent','haute','normal','faible'))
);

-- Table: avocats
CREATE TABLE avocats (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  nom         TEXT NOT NULL UNIQUE,
  grade       TEXT DEFAULT 'Avocat'
);

-- Table: bans
CREATE TABLE bans (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  avocat      TEXT NOT NULL,
  fin         TIMESTAMPTZ NOT NULL,
  raison      TEXT DEFAULT 'Non précisée'
);

-- Table: objectifs
CREATE TABLE objectifs (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  cible       TEXT NOT NULL UNIQUE,
  valeur      INTEGER DEFAULT 0
);

-- Objectif global par défaut
INSERT INTO objectifs (cible, valeur) VALUES ('__global__', 20);

-- Table: logs
CREATE TABLE logs (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  statut      TEXT NOT NULL,
  action      TEXT NOT NULL
);

-- Table: notes (nouveau feature)
CREATE TABLE notes (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  titre       TEXT NOT NULL,
  contenu     TEXT NOT NULL,
  couleur     TEXT DEFAULT '#f97316'
);

-- ================================================
-- Row Level Security (RLS) — désactivé pour simplicité
-- (à activer en production avec auth Supabase)
-- ================================================
ALTER TABLE interventions ENABLE ROW LEVEL SECURITY;
ALTER TABLE avocats ENABLE ROW LEVEL SECURITY;
ALTER TABLE bans ENABLE ROW LEVEL SECURITY;
ALTER TABLE objectifs ENABLE ROW LEVEL SECURITY;
ALTER TABLE logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;

-- Policies: accès complet via service key (votre backend)
CREATE POLICY "Allow all" ON interventions FOR ALL USING (true);
CREATE POLICY "Allow all" ON avocats FOR ALL USING (true);
CREATE POLICY "Allow all" ON bans FOR ALL USING (true);
CREATE POLICY "Allow all" ON objectifs FOR ALL USING (true);
CREATE POLICY "Allow all" ON logs FOR ALL USING (true);
CREATE POLICY "Allow all" ON notes FOR ALL USING (true);
