import {
  TaskInstance,
  TaskCategory,
  DayProgress,
  StageProgress,
  StageInstance,
  WeeklyInsight,
} from '../types';

// ============================================================
// CONSTANTS
// ============================================================

const ALL_CATEGORIES: TaskCategory[] = [
  'pronunciation',
  'listening',
  'vocabulary',
  'grammar',
  'speaking',
  'reflection',
  'review',
];

// ============================================================
// DAY COMPLETION
// ============================================================

export function calculateDayCompletion(tasks: TaskInstance[]): number {
  if (tasks.length === 0) return 0;

  const totalTarget = tasks.reduce((sum, t) => sum + t.target_minutes, 0);
  if (totalTarget === 0) return 0;

  const totalEffective = tasks.reduce(
    (sum, t) => sum + Math.min(t.logged_minutes, t.target_minutes),
    0
  );

  return Math.round((totalEffective / totalTarget) * 100);
}

export function buildDayProgress(
  date: string,
  tasks: TaskInstance[],
  taskCategories: Map<string, TaskCategory>
): DayProgress {
  const category_breakdown: Record<TaskCategory, { target: number; logged: number }> =
    {} as Record<TaskCategory, { target: number; logged: number }>;

  for (const cat of ALL_CATEGORIES) {
    category_breakdown[cat] = { target: 0, logged: 0 };
  }

  for (const task of tasks) {
    const cat = taskCategories.get(task.task_template_id) || 'reflection';
    category_breakdown[cat].target += task.target_minutes;
    category_breakdown[cat].logged += Math.min(task.logged_minutes, task.target_minutes);
  }

  return {
    date,
    tasks_total: tasks.length,
    tasks_completed: tasks.filter((t) => t.status === 'done').length,
    minutes_target: tasks.reduce((s, t) => s + t.target_minutes, 0),
    minutes_logged: tasks.reduce((s, t) => s + t.logged_minutes, 0),
    completion_pct: calculateDayCompletion(tasks),
    category_breakdown,
  };
}

// ============================================================
// STAGE COMPLETION
// ============================================================

export function calculateStageCompletion(tasks: TaskInstance[]): number {
  if (tasks.length === 0) return 0;

  const totalWeight = tasks.reduce((sum, t) => sum + t.target_minutes, 0);
  if (totalWeight === 0) return 0;

  const weightedSum = tasks.reduce((sum, t) => {
    const taskCompletion = t.target_minutes > 0
      ? Math.min(t.logged_minutes, t.target_minutes) / t.target_minutes
      : 0;
    return sum + taskCompletion * t.target_minutes;
  }, 0);

  return Math.round((weightedSum / totalWeight) * 100);
}

export function calculateCategoryScores(
  tasks: TaskInstance[],
  taskCategories: Map<string, TaskCategory>
): Record<TaskCategory, number> {
  const scores: Record<TaskCategory, number> = {} as Record<TaskCategory, number>;
  const categoryTasks: Record<TaskCategory, TaskInstance[]> = {} as Record<TaskCategory, TaskInstance[]>;

  for (const cat of ALL_CATEGORIES) {
    categoryTasks[cat] = [];
  }

  for (const task of tasks) {
    const cat = taskCategories.get(task.task_template_id) || 'reflection';
    categoryTasks[cat].push(task);
  }

  for (const cat of ALL_CATEGORIES) {
    const catTasks = categoryTasks[cat];
    if (catTasks.length === 0) {
      scores[cat] = 0;
      continue;
    }
    const totalTarget = catTasks.reduce((s, t) => s + t.target_minutes, 0);
    if (totalTarget === 0) {
      scores[cat] = 0;
      continue;
    }
    const totalEffective = catTasks.reduce(
      (s, t) => s + Math.min(t.logged_minutes, t.target_minutes),
      0
    );
    scores[cat] = Math.round((totalEffective / totalTarget) * 100);
  }

  return scores;
}

// ============================================================
// ROADMAP COMPLETION
// ============================================================

export function calculateRoadmapCompletion(
  stages: Array<{
    stageInstance: StageInstance;
    tasks: TaskInstance[];
  }>
): number {
  if (stages.length === 0) return 0;

  let totalWeight = 0;
  let weightedSum = 0;

  for (const { stageInstance, tasks } of stages) {
    const stageWeight = tasks.reduce((s, t) => s + t.target_minutes, 0);
    totalWeight += stageWeight;

    if (stageInstance.status === 'locked') {
      continue;
    }

    const stageCompletion = calculateStageCompletion(tasks) / 100;
    weightedSum += stageCompletion * stageWeight;
  }

  if (totalWeight === 0) return 0;
  return Math.round((weightedSum / totalWeight) * 100);
}

// ============================================================
// STREAK CALCULATION
// ============================================================

export function calculateStreak(dayProgresses: DayProgress[]): number {
  let streak = 0;
  for (const day of dayProgresses) {
    if (day.completion_pct >= 50) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}

// ============================================================
// WEEKLY INSIGHT
// ============================================================

export function buildWeeklyInsight(
  weekStart: string,
  days: DayProgress[]
): WeeklyInsight {
  const totalMinutes = days.reduce((s, d) => s + d.minutes_logged, 0);
  const daysActive = days.filter((d) => d.minutes_logged > 0).length;

  const category_breakdown: Record<TaskCategory, number> = {} as Record<TaskCategory, number>;
  for (const cat of ALL_CATEGORIES) {
    category_breakdown[cat] = days.reduce(
      (s, d) => s + (d.category_breakdown[cat]?.logged ?? 0),
      0
    );
  }

  return {
    week_start: weekStart,
    total_minutes: totalMinutes,
    avg_daily_minutes: daysActive > 0 ? Math.round(totalMinutes / 7) : 0,
    days_active: daysActive,
    streak: calculateStreak(days),
    category_breakdown,
    completion_pct:
      days.length > 0
        ? Math.round(days.reduce((s, d) => s + d.completion_pct, 0) / days.length)
        : 0,
  };
}

// ============================================================
// CONSISTENCY INDEX
// ============================================================

export function calculateConsistencyIndex(dayProgresses: DayProgress[]): number {
  if (dayProgresses.length === 0) return 0;
  const activeDays = dayProgresses.filter((d) => d.minutes_logged > 0).length;
  return Math.round((activeDays / dayProgresses.length) * 100);
}

export function calculateCategoryBalance(
  categoryScores: Record<TaskCategory, number>
): number {
  const activeCategories = ALL_CATEGORIES.filter(
    (cat) => categoryScores[cat] !== undefined && categoryScores[cat] > 0
  );

  if (activeCategories.length <= 1) return 100;

  const values = activeCategories.map((cat) => categoryScores[cat]);
  const mean = values.reduce((s, v) => s + v, 0) / values.length;
  if (mean === 0) return 0;

  const variance = values.reduce((s, v) => s + Math.pow(v - mean, 2), 0) / values.length;
  const cv = Math.sqrt(variance) / mean;

  return Math.round(Math.max(0, Math.min(100, (1 - cv) * 100)));
}
