'use client';

import { useMemo } from 'react';
import { useAppStore } from '../../../store/useAppStore';
import ProgressRing from '../../../components/ProgressRing';
import StreakDots from '../../../components/StreakDots';
import {
  calculateConsistencyIndex,
  calculateCategoryBalance,
} from '../../../lib/progress';
import { CATEGORY_COLORS, CATEGORY_LABELS, COLORS } from '../../../constants/theme';
import type { TaskCategory, DayProgress } from '../../../types';

const CATEGORY_ORDER: TaskCategory[] = [
  'pronunciation',
  'listening',
  'vocabulary',
  'grammar',
  'speaking',
  'reflection',
  'review',
];

export default function InsightsPage() {
  const recentDayProgresses = useAppStore((s) => s.recentDayProgresses);
  const streak = useAppStore((s) => s.streak);

  // ---------- Last 7 days ----------
  const last7 = useMemo(() => {
    return recentDayProgresses.slice(0, 7);
  }, [recentDayProgresses]);

  // ---------- Stat cards ----------
  const weeklyMinutes = useMemo(() => {
    return last7.reduce((sum, d) => sum + d.minutes_logged, 0);
  }, [last7]);

  const avgDailyMinutes = useMemo(() => {
    if (last7.length === 0) return 0;
    return Math.round(weeklyMinutes / 7);
  }, [last7, weeklyMinutes]);

  // ---------- StreakDots data ----------
  const streakDays = useMemo(() => {
    return last7.map((d) => ({
      date: d.date,
      completed: d.completion_pct >= 50,
      minutes: d.minutes_logged,
    }));
  }, [last7]);

  // ---------- Bar chart data ----------
  const barChartData = useMemo(() => {
    const maxMinutes = Math.max(...last7.map((d) => d.minutes_logged), 1);
    return last7.map((d) => ({
      date: d.date,
      minutes: d.minutes_logged,
      heightPx: Math.round((d.minutes_logged / maxMinutes) * 120),
      label: d.date.slice(5), // MM-DD
    }));
  }, [last7]);

  // ---------- Consistency + Balance ----------
  const consistencyIndex = useMemo(() => {
    return calculateConsistencyIndex(last7);
  }, [last7]);

  const categoryScores = useMemo(() => {
    const scores: Record<TaskCategory, number> = {} as Record<TaskCategory, number>;
    for (const cat of CATEGORY_ORDER) {
      const totalTarget = last7.reduce(
        (sum, d) => sum + (d.category_breakdown[cat]?.target ?? 0),
        0,
      );
      const totalLogged = last7.reduce(
        (sum, d) => sum + (d.category_breakdown[cat]?.logged ?? 0),
        0,
      );
      scores[cat] = totalTarget > 0 ? Math.round((totalLogged / totalTarget) * 100) : 0;
    }
    return scores;
  }, [last7]);

  const balanceIndex = useMemo(() => {
    return calculateCategoryBalance(categoryScores);
  }, [categoryScores]);

  // ---------- Category proficiency ----------
  const categoryProficiency = useMemo(() => {
    return CATEGORY_ORDER.map((cat) => ({
      category: cat,
      label: CATEGORY_LABELS[cat] ?? cat,
      color: CATEGORY_COLORS[cat] ?? COLORS.textSecondary,
      pct: categoryScores[cat] ?? 0,
    }));
  }, [categoryScores]);

  return (
    <div className="min-h-screen pb-24" style={{ backgroundColor: COLORS.background }}>
      <div className="max-w-lg mx-auto px-4 py-6">
        {/* Title */}
        <h1
          className="text-2xl font-bold mb-6"
          style={{ color: COLORS.textPrimary }}
        >
          Insights
        </h1>

        {/* Stat Cards */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <StatCard label="Streak" value={`${streak}d`} color={COLORS.primary} />
          <StatCard label="Weekly Min" value={`${weeklyMinutes}`} color={COLORS.secondary} />
          <StatCard label="Avg / Day" value={`${avgDailyMinutes}m`} color={COLORS.accent} />
        </div>

        {/* Last 7 Days */}
        <Section title="Last 7 Days">
          <StreakDots days={streakDays} />
        </Section>

        {/* Weekly Minutes Bar Chart */}
        <Section title="Weekly Minutes">
          <div className="flex items-end justify-between gap-2" style={{ height: 140 }}>
            {barChartData.length === 0 && (
              <p className="text-sm" style={{ color: COLORS.textTertiary }}>
                No data yet
              </p>
            )}
            {barChartData.map((bar, i) => (
              <div key={i} className="flex flex-col items-center flex-1 gap-1">
                <span
                  className="text-[10px] font-semibold tabular-nums"
                  style={{ color: COLORS.textSecondary }}
                >
                  {bar.minutes > 0 ? bar.minutes : ''}
                </span>
                <div
                  className="w-full rounded-t-md transition-all duration-300"
                  style={{
                    height: Math.max(bar.heightPx, 4),
                    backgroundColor: COLORS.primary,
                    opacity: bar.minutes > 0 ? 1 : 0.2,
                  }}
                />
                <span
                  className="text-[10px]"
                  style={{ color: COLORS.textTertiary }}
                >
                  {bar.label}
                </span>
              </div>
            ))}
          </div>
        </Section>

        {/* Consistency + Balance Rings */}
        <Section title="Consistency & Balance">
          <div className="flex items-center justify-center gap-8">
            <ProgressRing
              progress={consistencyIndex}
              size={100}
              strokeWidth={8}
              color={COLORS.secondary}
              label="Consistency"
            />
            <ProgressRing
              progress={balanceIndex}
              size={100}
              strokeWidth={8}
              color={COLORS.accent}
              label="Balance"
            />
          </div>
        </Section>

        {/* Category Proficiency */}
        <Section title="Category Proficiency">
          <div className="flex flex-col gap-3">
            {categoryProficiency.map((cat) => (
              <div key={cat.category} className="flex items-center gap-3">
                {/* Color dot */}
                <div
                  className="w-3 h-3 rounded-full shrink-0"
                  style={{ backgroundColor: cat.color }}
                />
                {/* Label */}
                <span
                  className="w-24 shrink-0 text-xs font-medium"
                  style={{ color: COLORS.textSecondary }}
                >
                  {cat.label}
                </span>
                {/* Bar */}
                <div className="flex-1 flex items-center gap-2">
                  <div
                    className="flex-1 h-2.5 rounded-full overflow-hidden"
                    style={{ backgroundColor: COLORS.surfaceElevated }}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${cat.pct}%`,
                        backgroundColor: cat.color,
                      }}
                    />
                  </div>
                  {/* Percentage */}
                  <span
                    className="w-10 shrink-0 text-xs font-semibold tabular-nums text-right"
                    style={{ color: COLORS.textSecondary }}
                  >
                    {cat.pct}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Section>
      </div>
    </div>
  );
}

// ── Helpers ──────────────────────────────────────────────

function StatCard({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color: string;
}) {
  return (
    <div
      className="rounded-xl p-4 flex flex-col items-center justify-center shadow-sm"
      style={{ backgroundColor: COLORS.surface }}
    >
      <span className="text-2xl font-bold" style={{ color }}>
        {value}
      </span>
      <span
        className="text-xs font-medium mt-1"
        style={{ color: COLORS.textSecondary }}
      >
        {label}
      </span>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className="rounded-xl p-4 mb-4 shadow-sm"
      style={{ backgroundColor: COLORS.surface }}
    >
      <h2
        className="text-sm font-semibold mb-3"
        style={{ color: COLORS.textPrimary }}
      >
        {title}
      </h2>
      {children}
    </div>
  );
}
