import {
  AdaptiveRule,
  RulesConfig,
  RuleCondition,
  RuleAction,
  TaskInstance,
  TaskCategory,
  DayProgress,
} from '../types';

// ============================================================
// DEFAULT RULES (science-based)
// ============================================================

export const DEFAULT_RULES_CONFIG: RulesConfig = {
  version: '1.0.0',
  rules: [
    {
      id: 'early_unlock',
      name: 'Early Stage Unlock',
      description: 'Unlock next stage if user completes >=80% for 3 consecutive days',
      priority: 1,
      condition: { type: 'consecutive_days_above', params: { threshold: 80, days: 3 } },
      action: { type: 'unlock_next_stage', params: {} },
      science_basis: 'Ericsson deliberate practice: when mastery is demonstrated, increase challenge to maintain flow state',
      enabled: true,
    },
    {
      id: 'recovery_week',
      name: 'Recovery Week',
      description: 'Trigger recovery week if completion <40% for 4 of last 7 days',
      priority: 2,
      condition: { type: 'days_below_in_window', params: { threshold: 40, days: 4, window: 7 } },
      action: { type: 'trigger_recovery_week', params: { focus_categories: ['pronunciation', 'listening'], task_reduction_pct: 40 } },
      science_basis: 'BJ Fogg habit formation: when behavior fails, make it easier, not harder.',
      enabled: true,
    },
    {
      id: 'challenge_boost',
      name: 'Challenge Tasks',
      description: 'Add challenge tasks if user logs >120 min/day for 3 days',
      priority: 3,
      condition: { type: 'daily_minutes_above', params: { threshold: 120, days: 3 } },
      action: { type: 'add_challenge_tasks', params: { extra_minutes: 15, categories: ['speaking', 'listening'] } },
      science_basis: 'Ericsson deliberate practice: high performers benefit from increased deliberate practice volume',
      enabled: true,
    },
    {
      id: 'output_force',
      name: 'Force Output Practice',
      description: 'If user skips speaking tasks for >5 days, force an output block',
      priority: 4,
      condition: { type: 'output_skipped_days', params: { days: 5, category: 'speaking' as TaskCategory } },
      action: { type: 'force_output_block', params: { min_minutes: 10, category: 'speaking' } },
      science_basis: 'Swain Output Hypothesis: comprehensible output is essential for SLA',
      enabled: true,
    },
    {
      id: 'srs_boost',
      name: 'Increase SRS Frequency',
      description: 'If vocabulary retention drops below 80%, increase spaced repetition frequency',
      priority: 5,
      condition: { type: 'retention_below', params: { threshold: 80, category: 'vocabulary' as TaskCategory } },
      action: { type: 'increase_srs_frequency', params: { increase_pct: 25 } },
      science_basis: 'Cepeda et al. spaced repetition: when retention drops, shorten inter-study intervals',
      enabled: true,
    },
    {
      id: 'difficulty_decrease',
      name: 'Decrease Difficulty on Streak Break',
      description: 'If completion <40% for 4 of last 7 days, also decrease difficulty',
      priority: 6,
      condition: { type: 'days_below_in_window', params: { threshold: 40, days: 4, window: 7 } },
      action: { type: 'decrease_difficulty', params: { reduction_pct: 20 } },
      science_basis: 'Krashen i+1: input must be comprehensible. If user is struggling, current level may be i+2 or higher.',
      enabled: true,
    },
  ],
};

// ============================================================
// EVALUATION CONTEXT
// ============================================================

export interface EvaluationContext {
  recentDays: DayProgress[];
  currentStageTaskInstances: TaskInstance[];
  categoryScores: Record<TaskCategory, number>;
}

// ============================================================
// RULE EVALUATOR
// ============================================================

export function evaluateCondition(
  condition: RuleCondition,
  ctx: EvaluationContext
): boolean {
  switch (condition.type) {
    case 'consecutive_days_above': {
      const { threshold = 80, days = 3 } = condition.params;
      if (ctx.recentDays.length < days) return false;
      const recent = ctx.recentDays.slice(0, days);
      return recent.every((d) => d.completion_pct >= threshold);
    }
    case 'days_below_in_window': {
      const { threshold = 40, days = 4, window = 7 } = condition.params;
      const windowDays = ctx.recentDays.slice(0, window);
      const belowCount = windowDays.filter((d) => d.completion_pct < threshold).length;
      return belowCount >= days;
    }
    case 'daily_minutes_above': {
      const { threshold = 120, days = 3 } = condition.params;
      if (ctx.recentDays.length < days) return false;
      const recent = ctx.recentDays.slice(0, days);
      return recent.every((d) => d.minutes_logged >= threshold);
    }
    case 'output_skipped_days': {
      const { days = 5, category = 'speaking' } = condition.params;
      let skippedConsecutive = 0;
      for (const day of ctx.recentDays) {
        const catData = day.category_breakdown[category as TaskCategory];
        if (!catData || catData.logged === 0) {
          skippedConsecutive++;
        } else {
          break;
        }
      }
      return skippedConsecutive >= days;
    }
    case 'retention_below': {
      const { threshold = 80, category = 'vocabulary' } = condition.params;
      const score = ctx.categoryScores[category as TaskCategory] ?? 100;
      return score < threshold;
    }
    case 'category_score_below': {
      const { threshold = 70, category } = condition.params;
      if (!category) return false;
      const score = ctx.categoryScores[category as TaskCategory] ?? 100;
      return score < threshold;
    }
    default:
      return false;
  }
}

export interface TriggeredAction {
  rule: AdaptiveRule;
  action: RuleAction;
}

export function evaluateRules(
  config: RulesConfig,
  ctx: EvaluationContext
): TriggeredAction[] {
  const triggered: TriggeredAction[] = [];

  const enabledRules = config.rules
    .filter((r) => r.enabled)
    .sort((a, b) => a.priority - b.priority);

  for (const rule of enabledRules) {
    if (evaluateCondition(rule.condition, ctx)) {
      triggered.push({ rule, action: rule.action });
    }
  }

  return triggered;
}
