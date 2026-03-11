-- ============================================================
-- SRS FLASHCARD MODULE
-- Community-driven vocabulary cards with spaced repetition
-- and TTS pronunciation via Google Cloud TTS
-- ============================================================

-- ============================================================
-- VOCABULARY CARDS (public library)
-- ============================================================

CREATE TABLE vocabulary_cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id UUID NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  front_text TEXT NOT NULL,           -- Portuguese word/sentence
  back_text TEXT NOT NULL,            -- Spanish translation
  front_language TEXT NOT NULL DEFAULT 'pt-BR',
  back_language TEXT NOT NULL DEFAULT 'es',
  tts_audio_path TEXT,                -- Supabase Storage path: tts-audio/<hash>.mp3
  tts_status TEXT NOT NULL DEFAULT 'pending' CHECK (tts_status IN ('pending', 'generating', 'ready', 'error')),
  tags JSONB NOT NULL DEFAULT '[]',   -- e.g. ["greetings", "phase1", "verbs"]
  usage_count INTEGER NOT NULL DEFAULT 0,
  reported BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- USER DECK CARDS (per-user SRS state)
-- ============================================================

CREATE TABLE user_deck_cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  card_id UUID NOT NULL REFERENCES vocabulary_cards(id) ON DELETE CASCADE,
  -- SM-2 algorithm state
  ease_factor NUMERIC NOT NULL DEFAULT 2.5,
  interval_days INTEGER NOT NULL DEFAULT 0,
  repetitions INTEGER NOT NULL DEFAULT 0,
  due_date DATE NOT NULL DEFAULT CURRENT_DATE,
  last_reviewed_at TIMESTAMPTZ,
  last_rating INTEGER,               -- 1=Again, 2=Hard, 3=Good, 4=Easy
  -- Lapse tracking
  lapses INTEGER NOT NULL DEFAULT 0,
  -- Status
  status TEXT NOT NULL DEFAULT 'learning' CHECK (status IN ('learning', 'review', 'suspended')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, card_id)
);

-- ============================================================
-- CARD REVIEW LOG (immutable history)
-- ============================================================

CREATE TABLE card_review_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  user_deck_card_id UUID NOT NULL REFERENCES user_deck_cards(id) ON DELETE CASCADE,
  card_id UUID NOT NULL REFERENCES vocabulary_cards(id),
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 4),
  ease_factor_before NUMERIC NOT NULL,
  ease_factor_after NUMERIC NOT NULL,
  interval_before INTEGER NOT NULL,
  interval_after INTEGER NOT NULL,
  review_duration_ms INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- TTS CACHE (hash-based audio deduplication)
-- ============================================================

CREATE TABLE tts_cache (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  text_hash TEXT NOT NULL UNIQUE,
  text_content TEXT NOT NULL,
  language TEXT NOT NULL DEFAULT 'pt-BR',
  storage_path TEXT NOT NULL,
  file_size_bytes INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- INDEXES
-- ============================================================

CREATE INDEX idx_vocabulary_cards_creator ON vocabulary_cards(creator_id);
CREATE INDEX idx_vocabulary_cards_tags ON vocabulary_cards USING GIN(tags);
CREATE INDEX idx_vocabulary_cards_usage ON vocabulary_cards(usage_count DESC);
CREATE INDEX idx_user_deck_cards_user ON user_deck_cards(user_id);
CREATE INDEX idx_user_deck_cards_due ON user_deck_cards(user_id, due_date) WHERE status != 'suspended';
CREATE INDEX idx_user_deck_cards_card ON user_deck_cards(card_id);
CREATE INDEX idx_card_review_log_user ON card_review_log(user_id);
CREATE INDEX idx_card_review_log_date ON card_review_log(created_at);
CREATE INDEX idx_tts_cache_hash ON tts_cache(text_hash);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

ALTER TABLE vocabulary_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_deck_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE card_review_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE tts_cache ENABLE ROW LEVEL SECURITY;

-- vocabulary_cards: all authenticated can read, creators manage own
CREATE POLICY "Anyone can read vocabulary cards" ON vocabulary_cards
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users can insert vocabulary cards" ON vocabulary_cards
  FOR INSERT TO authenticated WITH CHECK (creator_id = auth.uid());
CREATE POLICY "Creators can update own cards" ON vocabulary_cards
  FOR UPDATE TO authenticated USING (creator_id = auth.uid());
CREATE POLICY "Creators can delete own cards" ON vocabulary_cards
  FOR DELETE TO authenticated USING (creator_id = auth.uid());

-- user_deck_cards: owner only
CREATE POLICY "Users can manage own deck cards" ON user_deck_cards
  FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- card_review_log: owner only
CREATE POLICY "Users can manage own review logs" ON card_review_log
  FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- tts_cache: readable by all authenticated
CREATE POLICY "Anyone can read TTS cache" ON tts_cache
  FOR SELECT TO authenticated USING (true);

-- ============================================================
-- TRIGGERS
-- ============================================================

CREATE TRIGGER update_vocabulary_cards_updated_at
  BEFORE UPDATE ON vocabulary_cards
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_user_deck_cards_updated_at
  BEFORE UPDATE ON user_deck_cards
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- FUNCTIONS
-- ============================================================

-- Atomic increment of usage_count
CREATE OR REPLACE FUNCTION increment_usage_count(p_card_id UUID)
RETURNS VOID
LANGUAGE sql
AS $$
  UPDATE vocabulary_cards SET usage_count = usage_count + 1 WHERE id = p_card_id;
$$;

-- SRS stats for a user (called via RPC)
CREATE OR REPLACE FUNCTION get_srs_stats(p_user_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_total_cards INTEGER;
  v_cards_due INTEGER;
  v_reviews_today INTEGER;
  v_minutes_today NUMERIC;
  v_retention_rate NUMERIC;
BEGIN
  SELECT COUNT(*) INTO v_total_cards
  FROM user_deck_cards WHERE user_id = p_user_id AND status != 'suspended';

  SELECT COUNT(*) INTO v_cards_due
  FROM user_deck_cards WHERE user_id = p_user_id AND due_date <= CURRENT_DATE AND status != 'suspended';

  SELECT COUNT(*), COALESCE(SUM(review_duration_ms), 0) / 60000.0
  INTO v_reviews_today, v_minutes_today
  FROM card_review_log
  WHERE user_id = p_user_id AND created_at::date = CURRENT_DATE;

  -- Retention = percentage of reviews rated >= 3 (Good/Easy) in last 30 days
  SELECT COALESCE(
    ROUND(COUNT(*) FILTER (WHERE rating >= 3)::NUMERIC / NULLIF(COUNT(*), 0) * 100, 1),
    0
  ) INTO v_retention_rate
  FROM card_review_log
  WHERE user_id = p_user_id AND created_at >= NOW() - INTERVAL '30 days';

  RETURN jsonb_build_object(
    'total_cards', v_total_cards,
    'cards_due', v_cards_due,
    'reviews_today', COALESCE(v_reviews_today, 0),
    'minutes_today', COALESCE(ROUND(v_minutes_today, 1), 0),
    'retention_rate', COALESCE(v_retention_rate, 0)
  );
END;
$$;

-- ============================================================
-- STORAGE BUCKET
-- ============================================================

-- Create a public bucket for TTS audio files
-- NOTE: Run this separately in the Supabase dashboard SQL editor if it fails
-- (storage schema may require admin access)
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('tts-audio', 'tts-audio', true, 5242880)  -- 5MB limit per file
ON CONFLICT (id) DO NOTHING;

-- Allow public read access to the bucket
CREATE POLICY "Public read access for TTS audio" ON storage.objects
  FOR SELECT TO public USING (bucket_id = 'tts-audio');

-- Allow authenticated users to upload (for edge function with service role)
CREATE POLICY "Service role upload for TTS audio" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id = 'tts-audio');
