// ============================================================
// ENUMS & CONSTANTS
// ============================================================

export type TaskCategory = 'pronunciation' | 'listening' | 'vocabulary' | 'grammar' | 'speaking' | 'reflection' | 'review';

export type StageStatus = 'locked' | 'active' | 'completed';

export type TaskStatus = 'todo' | 'done' | 'skipped';

export type EvidenceType = 'text_note' | 'url' | 'audio_recording' | 'tutor_session';

export type LearningMode = 'solo' | 'couple';

export type DailyCommitment = 30 | 60 | 90;

export type PhaseNumber = 1 | 2 | 3 | 4;

// ============================================================
// SRS TYPES
// ============================================================

export type SrsRating = 1 | 2 | 3 | 4; // 1=Again, 2=Hard, 3=Good, 4=Easy

export type TtsStatus = 'pending' | 'generating' | 'ready' | 'error';

export type DeckCardStatus = 'learning' | 'review' | 'suspended';

export interface VocabularyCard {
  id: string;
  creator_id: string;
  front_text: string;
  back_text: string;
  front_language: string;
  back_language: string;
  tts_audio_path: string | null;
  tts_status: TtsStatus;
  tags: string[];
  usage_count: number;
  reported: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserDeckCard {
  id: string;
  user_id: string;
  card_id: string;
  ease_factor: number;
  interval_days: number;
  repetitions: number;
  due_date: string;
  last_reviewed_at: string | null;
  last_rating: SrsRating | null;
  lapses: number;
  status: DeckCardStatus;
  created_at: string;
  updated_at: string;
}

export interface CardReviewLog {
  id: string;
  user_id: string;
  user_deck_card_id: string;
  card_id: string;
  rating: SrsRating;
  ease_factor_before: number;
  ease_factor_after: number;
  interval_before: number;
  interval_after: number;
  review_duration_ms: number | null;
  created_at: string;
}

export interface SrsStats {
  total_cards: number;
  cards_due: number;
  reviews_today: number;
  minutes_today: number;
  retention_rate: number;
}

/** Joined deck card + vocabulary card for review screen */
export interface ReviewCard {
  deckCard: UserDeckCard;
  card: VocabularyCard;
}

// ============================================================
// TEMPLATE MODELS (shared, read-only)
// ============================================================

export interface RoadmapTemplate {
  id: string;
  language: string;
  title: string;
  description: string;
  total_phases: number;
  created_at: string;
}

export interface PhaseTemplate {
  id: string;
  roadmap_template_id: string;
  phase_number: PhaseNumber;
  title: string;
  description: string;
  cognitive_objective: string;
  linguistic_objective: string;
  target_hours: number;
  duration_weeks: number;
  exit_criteria: ExitCriteria;
  order_index: number;
}

export interface ExitCriteria {
  min_completion_pct: number;
  min_category_scores: Record<TaskCategory, number>;
  min_consecutive_days: number;
  mastery_threshold: number;
}

export interface StageTemplate {
  id: string;
  phase_template_id: string;
  title: string;
  description: string;
  week_number: number;
  is_review_week: boolean;
  is_recovery_variant: boolean;
  order_index: number;
}

export interface TaskTemplate {
  id: string;
  stage_template_id: string;
  category: TaskCategory;
  title: string;
  description: string;
  target_minutes: number;
  is_mandatory: boolean;
  is_challenge: boolean;
  day_of_week: number; // 1=Mon..7=Sun, 0=every day
  weight: number; // for progress calculation
  order_index: number;
  science_reference: string; // e.g. "Krashen i+1", "Ericsson deliberate practice"
}

// ============================================================
// USER INSTANCE MODELS
// ============================================================

export interface UserProfile {
  id: string;
  email: string;
  display_name: string;
  avatar_url: string | null;
  learning_mode: LearningMode;
  daily_commitment: DailyCommitment;
  partner_id: string | null;
  share_enabled: boolean;
  share_id: string | null;
  share_fields: ShareFieldConfig;
  timezone: string;
  created_at: string;
  updated_at: string;
}

export interface ShareFieldConfig {
  show_name: boolean;
  show_avatar: boolean;
  show_progress: boolean;
  show_current_stage: boolean;
  show_streak: boolean;
  show_minutes: boolean;
}

export interface RoadmapInstance {
  id: string;
  user_id: string;
  roadmap_template_id: string;
  start_date: string;
  current_phase: number;
  current_stage_id: string | null;
  overall_completion_pct: number;
  category_scores: Record<TaskCategory, number>;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface StageInstance {
  id: string;
  roadmap_instance_id: string;
  stage_template_id: string;
  status: StageStatus;
  start_date: string | null;
  completed_date: string | null;
  completion_pct: number;
  is_recovery: boolean;
  created_at: string;
  updated_at: string;
}

export interface TaskInstance {
  id: string;
  stage_instance_id: string;
  task_template_id: string;
  scheduled_date: string; // YYYY-MM-DD
  status: TaskStatus;
  target_minutes: number;
  logged_minutes: number;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Evidence {
  id: string;
  task_instance_id: string;
  type: EvidenceType;
  content: string;
  created_at: string;
}

// ============================================================
// ANALYTICS / EVENTS
// ============================================================

export interface AnalyticsEvent {
  id: string;
  user_id: string;
  event_type: 'task_completed' | 'minutes_logged' | 'share_enabled' | 'stage_unlocked' | 'recovery_triggered' | 'challenge_added';
  metadata: Record<string, unknown>;
  created_at: string;
}

// ============================================================
// RULES ENGINE
// ============================================================

export type RuleConditionType =
  | 'consecutive_days_above'
  | 'days_below_in_window'
  | 'daily_minutes_above'
  | 'category_score_below'
  | 'output_skipped_days'
  | 'retention_below';

export interface RuleCondition {
  type: RuleConditionType;
  params: {
    threshold?: number;
    days?: number;
    window?: number;
    category?: TaskCategory;
  };
}

export type RuleActionType =
  | 'unlock_next_stage'
  | 'trigger_recovery_week'
  | 'add_challenge_tasks'
  | 'increase_target_minutes'
  | 'decrease_difficulty'
  | 'force_output_block'
  | 'increase_srs_frequency';

export interface RuleAction {
  type: RuleActionType;
  params: Record<string, unknown>;
}

export interface AdaptiveRule {
  id: string;
  name: string;
  description: string;
  priority: number;
  condition: RuleCondition;
  action: RuleAction;
  science_basis: string;
  enabled: boolean;
}

export interface RulesConfig {
  version: string;
  rules: AdaptiveRule[];
}

// ============================================================
// PROGRESS / COMPUTED
// ============================================================

export interface DayProgress {
  date: string;
  tasks_total: number;
  tasks_completed: number;
  minutes_target: number;
  minutes_logged: number;
  completion_pct: number;
  category_breakdown: Record<TaskCategory, { target: number; logged: number }>;
}

export interface StageProgress {
  stage_instance_id: string;
  stage_title: string;
  status: StageStatus;
  days: DayProgress[];
  completion_pct: number;
  category_scores: Record<TaskCategory, number>;
}

export interface WeeklyInsight {
  week_start: string;
  total_minutes: number;
  avg_daily_minutes: number;
  days_active: number;
  streak: number;
  category_breakdown: Record<TaskCategory, number>;
  completion_pct: number;
}

export interface ShareData {
  display_name: string;
  avatar_url: string | null;
  overall_completion_pct: number;
  current_phase_title: string;
  current_stage_title: string;
  last_7_days: { date: string; minutes: number; completed: boolean }[];
  streak: number;
  total_minutes: number;
}

export interface GroupShareData {
  users: ShareData[];
}

// ============================================================
// OFFLINE SYNC
// ============================================================

export interface PendingSync {
  id: string;
  table: string;
  operation: 'insert' | 'update' | 'delete';
  record_id: string;
  data: Record<string, unknown>;
  created_at: string;
  synced: boolean;
}
