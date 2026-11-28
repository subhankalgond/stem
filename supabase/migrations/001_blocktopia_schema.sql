-- BLOCKTOPIA: THE ULTIMATE GAME ZONE
-- Complete Supabase PostgreSQL Schema with Row Level Security (RLS),
-- Atomic Score Calculation, Duplicate Protection, and Audit Logging.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. profiles (linked to auth.users in Supabase or standalone user identity)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'participant' CHECK (role IN ('participant', 'admin')),
  password_hash TEXT, -- Used when running outside Supabase Auth
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. participants
CREATE TABLE IF NOT EXISTS public.participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  participant_code TEXT UNIQUE NOT NULL, -- e.g. BLK-1001
  full_name TEXT NOT NULL,
  usn TEXT UNIQUE NOT NULL,
  phone TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  total_points NUMERIC(7, 2) NOT NULL DEFAULT 0 CHECK (total_points >= 0 AND total_points <= 320),
  games_completed INTEGER NOT NULL DEFAULT 0 CHECK (games_completed >= 0 AND games_completed <= 16),
  tie_breaker_score NUMERIC(7, 2) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. games
CREATE TABLE IF NOT EXISTS public.games (
  id INTEGER PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  zone TEXT NOT NULL,
  description TEXT NOT NULL,
  how_to_play TEXT NOT NULL,
  winning_condition TEXT NOT NULL,
  estimated_duration TEXT NOT NULL,
  required_equipment TEXT NOT NULL,
  banner_image TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'upcoming', 'completed', 'paused')),
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. game_rules
CREATE TABLE IF NOT EXISTS public.game_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id INTEGER UNIQUE NOT NULL REFERENCES public.games(id) ON DELETE CASCADE,
  scoring_type TEXT NOT NULL DEFAULT 'skill_based' CHECK (scoring_type IN ('single_winner', 'skill_based')),
  max_raw_points NUMERIC(7, 2) NOT NULL DEFAULT 20 CHECK (max_raw_points > 0),
  normalized_max NUMERIC(5, 2) NOT NULL DEFAULT 20 CHECK (normalized_max = 20),
  rank_points_json JSONB NOT NULL DEFAULT '{"1": 20, "2": 15, "3": 10, "default": 5}'::jsonb,
  scoring_notes TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. game_participations
CREATE TABLE IF NOT EXISTS public.game_participations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id UUID NOT NULL REFERENCES public.participants(id) ON DELETE CASCADE,
  game_id INTEGER NOT NULL REFERENCES public.games(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'registered' CHECK (status IN ('registered', 'in_progress', 'completed')),
  checked_in_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  UNIQUE (participant_id, game_id)
);

-- 6. game_results
CREATE TABLE IF NOT EXISTS public.game_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id UUID NOT NULL REFERENCES public.participants(id) ON DELETE CASCADE,
  game_id INTEGER NOT NULL REFERENCES public.games(id) ON DELETE CASCADE,
  raw_points NUMERIC(7, 2) NOT NULL CHECK (raw_points >= 0),
  max_possible_points NUMERIC(7, 2) NOT NULL CHECK (max_possible_points > 0),
  normalized_score NUMERIC(5, 2) NOT NULL CHECK (normalized_score >= 0 AND normalized_score <= 20),
  finishing_rank INTEGER,
  performance_note TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'approved', 'published')),
  approved_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (participant_id, game_id)
);

-- 7. points_transactions
CREATE TABLE IF NOT EXISTS public.points_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id UUID NOT NULL REFERENCES public.participants(id) ON DELETE CASCADE,
  game_id INTEGER REFERENCES public.games(id) ON DELETE SET NULL,
  result_id UUID REFERENCES public.game_results(id) ON DELETE SET NULL,
  action_type TEXT NOT NULL CHECK (action_type IN ('award', 'correction', 'tie_breaker')),
  previous_score NUMERIC(5, 2) NOT NULL DEFAULT 0,
  new_score NUMERIC(5, 2) NOT NULL,
  delta NUMERIC(6, 2) NOT NULL,
  reason TEXT NOT NULL DEFAULT '',
  admin_id UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. admin_users
CREATE TABLE IF NOT EXISTS public.admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID UNIQUE NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  admin_level TEXT NOT NULL DEFAULT 'super_admin' CHECK (admin_level IN ('super_admin', 'station_judge')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. competition_settings
CREATE TABLE IF NOT EXISTS public.competition_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  event_name TEXT NOT NULL DEFAULT 'BLOCKTOPIA – THE ULTIMATE GAME ZONE',
  max_score_per_game NUMERIC(5, 2) NOT NULL DEFAULT 20,
  total_games INTEGER NOT NULL DEFAULT 16,
  max_overall_score NUMERIC(7, 2) NOT NULL DEFAULT 320,
  tie_breaker_rule TEXT NOT NULL DEFAULT 'tie_breaker_score_then_games_completed_then_earliest',
  registration_open BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. audit_logs
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  actor_email TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for fast leaderboard and admin queries
CREATE INDEX IF NOT EXISTS idx_participants_leaderboard
  ON public.participants (total_points DESC, tie_breaker_score DESC, games_completed DESC, created_at ASC);
CREATE INDEX IF NOT EXISTS idx_game_results_game ON public.game_results (game_id);
CREATE INDEX IF NOT EXISTS idx_game_results_participant ON public.game_results (participant_id);
CREATE INDEX IF NOT EXISTS idx_transactions_participant ON public.points_transactions (participant_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON public.audit_logs (created_at DESC);

-- Enable Row Level Security on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.games ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_participations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.points_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.competition_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Helper function: check if current user is an admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_users WHERE profile_id = auth.uid()
  );
$$;

-- Public read policies for non-sensitive event & leaderboard data
CREATE POLICY "Public read games" ON public.games FOR SELECT USING (true);
CREATE POLICY "Public read game_rules" ON public.game_rules FOR SELECT USING (true);
CREATE POLICY "Public read competition_settings" ON public.competition_settings FOR SELECT USING (true);
CREATE POLICY "Public read participants leaderboard" ON public.participants FOR SELECT USING (true);
CREATE POLICY "Public read published results" ON public.game_results FOR SELECT USING (status = 'published' OR public.is_admin());

-- Participant self-access (read only; cannot modify scores)
CREATE POLICY "Users read own profile" ON public.profiles FOR SELECT USING (id = auth.uid() OR public.is_admin());
CREATE POLICY "Users read own participations" ON public.game_participations FOR SELECT USING (
  participant_id IN (SELECT id FROM public.participants WHERE profile_id = auth.uid()) OR public.is_admin()
);
CREATE POLICY "Users read own transactions" ON public.points_transactions FOR SELECT USING (
  participant_id IN (SELECT id FROM public.participants WHERE profile_id = auth.uid()) OR public.is_admin()
);

-- Admin-only write policies
CREATE POLICY "Admin full access profiles" ON public.profiles FOR ALL USING (public.is_admin());
CREATE POLICY "Admin full access participants" ON public.participants FOR ALL USING (public.is_admin());
CREATE POLICY "Admin full access games" ON public.games FOR ALL USING (public.is_admin());
CREATE POLICY "Admin full access game_rules" ON public.game_rules FOR ALL USING (public.is_admin());
CREATE POLICY "Admin full access participations" ON public.game_participations FOR ALL USING (public.is_admin());
CREATE POLICY "Admin full access results" ON public.game_results FOR ALL USING (public.is_admin());
CREATE POLICY "Admin full access transactions" ON public.points_transactions FOR ALL USING (public.is_admin());
CREATE POLICY "Admin full access admin_users" ON public.admin_users FOR ALL USING (public.is_admin());
CREATE POLICY "Admin full access settings" ON public.competition_settings FOR ALL USING (public.is_admin());
CREATE POLICY "Admin full access audit_logs" ON public.audit_logs FOR ALL USING (public.is_admin());

-- Atomic RPC for publishing or correcting a game result
CREATE OR REPLACE FUNCTION public.recalculate_participant_totals(p_participant_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE public.participants
  SET
    total_points = COALESCE((
      SELECT ROUND(SUM(normalized_score)::numeric, 2)
      FROM public.game_results
      WHERE participant_id = p_participant_id AND status = 'published'
    ), 0),
    games_completed = COALESCE((
      SELECT COUNT(*)
      FROM public.game_results
      WHERE participant_id = p_participant_id AND status = 'published'
    ), 0),
    updated_at = NOW()
  WHERE id = p_participant_id;
END;
$$;

INSERT INTO public.competition_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;
