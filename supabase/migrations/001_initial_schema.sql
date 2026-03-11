-- ============================================================
-- TEMPLATE TABLES (read-only for all authenticated users)
-- ============================================================

CREATE TABLE roadmap_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  language TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  total_phases INTEGER NOT NULL DEFAULT 4,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE phase_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  roadmap_template_id UUID NOT NULL REFERENCES roadmap_templates(id) ON DELETE CASCADE,
  phase_number INTEGER NOT NULL CHECK (phase_number BETWEEN 1 AND 4),
  title TEXT NOT NULL,
  description TEXT,
  cognitive_objective TEXT,
  linguistic_objective TEXT,
  target_hours NUMERIC NOT NULL DEFAULT 0,
  duration_weeks INTEGER NOT NULL,
  exit_criteria JSONB NOT NULL DEFAULT '{}',
  order_index INTEGER NOT NULL,
  UNIQUE(roadmap_template_id, phase_number)
);

CREATE TABLE stage_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phase_template_id UUID NOT NULL REFERENCES phase_templates(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  week_number INTEGER NOT NULL,
  is_review_week BOOLEAN NOT NULL DEFAULT FALSE,
  is_recovery_variant BOOLEAN NOT NULL DEFAULT FALSE,
  order_index INTEGER NOT NULL
);

CREATE TABLE task_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  stage_template_id UUID NOT NULL REFERENCES stage_templates(id) ON DELETE CASCADE,
  category TEXT NOT NULL CHECK (category IN ('pronunciation', 'listening', 'vocabulary', 'grammar', 'speaking', 'reflection', 'review')),
  title TEXT NOT NULL,
  description TEXT,
  target_minutes INTEGER NOT NULL,
  is_mandatory BOOLEAN NOT NULL DEFAULT TRUE,
  is_challenge BOOLEAN NOT NULL DEFAULT FALSE,
  day_of_week INTEGER NOT NULL DEFAULT 0 CHECK (day_of_week BETWEEN 0 AND 7),
  weight NUMERIC NOT NULL DEFAULT 1.0,
  order_index INTEGER NOT NULL,
  science_reference TEXT
);

-- ============================================================
-- USER TABLES
-- ============================================================

CREATE TABLE user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  display_name TEXT NOT NULL DEFAULT '',
  avatar_url TEXT,
  learning_mode TEXT NOT NULL DEFAULT 'solo' CHECK (learning_mode IN ('solo', 'couple')),
  daily_commitment INTEGER NOT NULL DEFAULT 60 CHECK (daily_commitment IN (30, 60, 90)),
  partner_id UUID REFERENCES user_profiles(id),
  share_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  share_id TEXT UNIQUE,
  share_fields JSONB NOT NULL DEFAULT '{"show_name": true, "show_avatar": true, "show_progress": true, "show_current_stage": true, "show_streak": true, "show_minutes": true}',
  timezone TEXT NOT NULL DEFAULT 'America/Sao_Paulo',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE roadmap_instances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  roadmap_template_id UUID NOT NULL REFERENCES roadmap_templates(id),
  start_date DATE NOT NULL DEFAULT CURRENT_DATE,
  current_phase INTEGER NOT NULL DEFAULT 1,
  current_stage_id UUID,
  overall_completion_pct NUMERIC NOT NULL DEFAULT 0,
  category_scores JSONB NOT NULL DEFAULT '{}',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE stage_instances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  roadmap_instance_id UUID NOT NULL REFERENCES roadmap_instances(id) ON DELETE CASCADE,
  stage_template_id UUID NOT NULL REFERENCES stage_templates(id),
  status TEXT NOT NULL DEFAULT 'locked' CHECK (status IN ('locked', 'active', 'completed')),
  start_date DATE,
  completed_date DATE,
  completion_pct NUMERIC NOT NULL DEFAULT 0,
  is_recovery BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE task_instances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  stage_instance_id UUID NOT NULL REFERENCES stage_instances(id) ON DELETE CASCADE,
  task_template_id UUID NOT NULL REFERENCES task_templates(id),
  scheduled_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'done', 'skipped')),
  target_minutes INTEGER NOT NULL,
  logged_minutes INTEGER NOT NULL DEFAULT 0,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE evidence (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_instance_id UUID NOT NULL REFERENCES task_instances(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('text_note', 'url', 'audio_recording', 'tutor_session')),
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE analytics_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- INDEXES
-- ============================================================

CREATE INDEX idx_phase_templates_roadmap ON phase_templates(roadmap_template_id);
CREATE INDEX idx_stage_templates_phase ON stage_templates(phase_template_id);
CREATE INDEX idx_task_templates_stage ON task_templates(stage_template_id);
CREATE INDEX idx_roadmap_instances_user ON roadmap_instances(user_id);
CREATE INDEX idx_stage_instances_roadmap ON stage_instances(roadmap_instance_id);
CREATE INDEX idx_task_instances_stage ON task_instances(stage_instance_id);
CREATE INDEX idx_task_instances_date ON task_instances(scheduled_date);
CREATE INDEX idx_evidence_task ON evidence(task_instance_id);
CREATE INDEX idx_analytics_user ON analytics_events(user_id);
CREATE INDEX idx_user_profiles_share ON user_profiles(share_id) WHERE share_id IS NOT NULL;

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

ALTER TABLE roadmap_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE phase_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE stage_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE task_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE roadmap_instances ENABLE ROW LEVEL SECURITY;
ALTER TABLE stage_instances ENABLE ROW LEVEL SECURITY;
ALTER TABLE task_instances ENABLE ROW LEVEL SECURITY;
ALTER TABLE evidence ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_events ENABLE ROW LEVEL SECURITY;

-- Template tables: readable by all authenticated users
CREATE POLICY "Templates are readable by authenticated users" ON roadmap_templates
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Phase templates are readable" ON phase_templates
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Stage templates are readable" ON stage_templates
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Task templates are readable" ON task_templates
  FOR SELECT TO authenticated USING (true);

-- User profiles: users can read/update their own, share pages can read whitelisted fields
CREATE POLICY "Users can view own profile" ON user_profiles
  FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON user_profiles
  FOR UPDATE TO authenticated USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON user_profiles
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
-- Public share access via anon role
CREATE POLICY "Public can view shared profiles" ON user_profiles
  FOR SELECT TO anon USING (share_enabled = true AND share_id IS NOT NULL);

-- Roadmap instances: owner only
CREATE POLICY "Users can manage own roadmap instances" ON roadmap_instances
  FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- Stage instances: owner via roadmap
CREATE POLICY "Users can manage own stage instances" ON stage_instances
  FOR ALL TO authenticated USING (
    roadmap_instance_id IN (SELECT id FROM roadmap_instances WHERE user_id = auth.uid())
  ) WITH CHECK (
    roadmap_instance_id IN (SELECT id FROM roadmap_instances WHERE user_id = auth.uid())
  );

-- Task instances: owner via stage -> roadmap
CREATE POLICY "Users can manage own task instances" ON task_instances
  FOR ALL TO authenticated USING (
    stage_instance_id IN (
      SELECT si.id FROM stage_instances si
      JOIN roadmap_instances ri ON si.roadmap_instance_id = ri.id
      WHERE ri.user_id = auth.uid()
    )
  ) WITH CHECK (
    stage_instance_id IN (
      SELECT si.id FROM stage_instances si
      JOIN roadmap_instances ri ON si.roadmap_instance_id = ri.id
      WHERE ri.user_id = auth.uid()
    )
  );

-- Evidence: owner via task -> stage -> roadmap
CREATE POLICY "Users can manage own evidence" ON evidence
  FOR ALL TO authenticated USING (
    task_instance_id IN (
      SELECT ti.id FROM task_instances ti
      JOIN stage_instances si ON ti.stage_instance_id = si.id
      JOIN roadmap_instances ri ON si.roadmap_instance_id = ri.id
      WHERE ri.user_id = auth.uid()
    )
  ) WITH CHECK (
    task_instance_id IN (
      SELECT ti.id FROM task_instances ti
      JOIN stage_instances si ON ti.stage_instance_id = si.id
      JOIN roadmap_instances ri ON si.roadmap_instance_id = ri.id
      WHERE ri.user_id = auth.uid()
    )
  );

-- Analytics: owner only for write, readable by owner
CREATE POLICY "Users can manage own analytics" ON analytics_events
  FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- ============================================================
-- FUNCTIONS
-- ============================================================

-- Function to get share data for public page
CREATE OR REPLACE FUNCTION get_share_data(p_share_id TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_user user_profiles;
  v_roadmap roadmap_instances;
  v_result JSONB;
  v_last_7_days JSONB;
  v_streak INTEGER;
BEGIN
  SELECT * INTO v_user FROM user_profiles WHERE share_id = p_share_id AND share_enabled = true;
  IF NOT FOUND THEN RETURN NULL; END IF;

  SELECT * INTO v_roadmap FROM roadmap_instances WHERE user_id = v_user.id AND is_active = true LIMIT 1;

  -- Get last 7 days of activity
  SELECT COALESCE(jsonb_agg(day_data ORDER BY day_data->>'date'), '[]'::jsonb)
  INTO v_last_7_days
  FROM (
    SELECT jsonb_build_object(
      'date', ti.scheduled_date,
      'minutes', SUM(ti.logged_minutes),
      'completed', bool_and(ti.status = 'done')
    ) as day_data
    FROM task_instances ti
    JOIN stage_instances si ON ti.stage_instance_id = si.id
    WHERE si.roadmap_instance_id = v_roadmap.id
      AND ti.scheduled_date >= CURRENT_DATE - INTERVAL '7 days'
      AND ti.scheduled_date <= CURRENT_DATE
    GROUP BY ti.scheduled_date
  ) days;

  -- Calculate streak
  WITH daily AS (
    SELECT ti.scheduled_date, 
           CASE WHEN SUM(LEAST(ti.logged_minutes, ti.target_minutes))::NUMERIC / NULLIF(SUM(ti.target_minutes), 0) >= 0.5 THEN 1 ELSE 0 END as completed
    FROM task_instances ti
    JOIN stage_instances si ON ti.stage_instance_id = si.id
    WHERE si.roadmap_instance_id = v_roadmap.id
    GROUP BY ti.scheduled_date
    ORDER BY ti.scheduled_date DESC
  ),
  streak_calc AS (
    SELECT scheduled_date, completed,
           ROW_NUMBER() OVER () as rn
    FROM daily
    WHERE completed = 1
  )
  SELECT COUNT(*) INTO v_streak FROM streak_calc WHERE rn = (SELECT MIN(rn) FROM streak_calc);
  -- Simplified: just count consecutive completed days from today backwards
  
  v_result := jsonb_build_object(
    'display_name', CASE WHEN (v_user.share_fields->>'show_name')::boolean THEN v_user.display_name ELSE 'Learner' END,
    'avatar_url', CASE WHEN (v_user.share_fields->>'show_avatar')::boolean THEN v_user.avatar_url ELSE NULL END,
    'overall_completion_pct', CASE WHEN (v_user.share_fields->>'show_progress')::boolean THEN v_roadmap.overall_completion_pct ELSE NULL END,
    'current_phase_title', '',
    'current_stage_title', '',
    'last_7_days', CASE WHEN (v_user.share_fields->>'show_minutes')::boolean THEN v_last_7_days ELSE '[]'::jsonb END,
    'streak', CASE WHEN (v_user.share_fields->>'show_streak')::boolean THEN COALESCE(v_streak, 0) ELSE NULL END,
    'total_minutes', 0
  );

  RETURN v_result;
END;
$$;

-- Updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_user_profiles_updated_at BEFORE UPDATE ON user_profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_roadmap_instances_updated_at BEFORE UPDATE ON roadmap_instances FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_stage_instances_updated_at BEFORE UPDATE ON stage_instances FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_task_instances_updated_at BEFORE UPDATE ON task_instances FOR EACH ROW EXECUTE FUNCTION update_updated_at();
