'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAppStore } from '../../../store/useAppStore';
import { useRoadmap } from '../../../hooks/useRoadmap';
import ProgressRing from '../../../components/ProgressRing';
import TaskCard from '../../../components/TaskCard';
import CategoryBar from '../../../components/CategoryBar';
import { COLORS } from '../../../constants/theme';
import type { TaskCategory } from '../../../types';

export default function HomePage() {
  const {
    userProfile,
    todayTasks,
    todayProgress,
    taskTemplateMap,
    streak,
    roadmapInstance,
  } = useAppStore();

  const { loadActiveRoadmap, loadTodayTasks, logMinutes } = useRoadmap();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // ------------------------------------------------------------------
  // Load data on mount
  // ------------------------------------------------------------------
  useEffect(() => {
    let cancelled = false;

    async function init() {
      try {
        await loadActiveRoadmap();
        await loadTodayTasks();
      } catch (err) {
        console.error('Failed to load home data:', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    init();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ------------------------------------------------------------------
  // Refresh handler
  // ------------------------------------------------------------------
  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await loadActiveRoadmap();
      await loadTodayTasks();
    } catch (err) {
      console.error('Refresh failed:', err);
    } finally {
      setRefreshing(false);
    }
  }, [loadActiveRoadmap, loadTodayTasks]);

  // ------------------------------------------------------------------
  // Derived values
  // ------------------------------------------------------------------
  const today = new Date();
  const formattedDate = today.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const displayName = userProfile?.display_name?.split(' ')[0] ?? 'Learner';

  const completionPct = todayProgress?.completion_pct ?? 0;
  const minutesLogged = todayProgress?.minutes_logged ?? 0;
  const tasksCompleted = todayProgress?.tasks_completed ?? 0;
  const tasksTotal = todayProgress?.tasks_total ?? 0;
  const overallPct = roadmapInstance?.overall_completion_pct ?? 0;

  // Category breakdown for the CategoryBar
  const categoryBreakdown = todayProgress?.category_breakdown ?? ({} as Record<TaskCategory, { target: number; logged: number }>);

  // ------------------------------------------------------------------
  // Loading skeleton
  // ------------------------------------------------------------------
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: COLORS.background }}>
        <div
          className="w-8 h-8 border-4 border-t-transparent rounded-full animate-spin"
          style={{ borderColor: COLORS.primary, borderTopColor: 'transparent' }}
        />
      </div>
    );
  }

  // ------------------------------------------------------------------
  // Render
  // ------------------------------------------------------------------
  return (
    <div className="min-h-screen" style={{ backgroundColor: COLORS.background }}>
      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">

        {/* ============================================================
            HEADER: Greeting + Date + Streak + Refresh
            ============================================================ */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: COLORS.textPrimary }}>
              Ol&aacute;, {displayName}
            </h1>
            <p className="mt-0.5 text-sm" style={{ color: COLORS.textSecondary }}>
              {formattedDate}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Streak badge */}
            {streak > 0 && (
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold text-white"
                style={{ backgroundColor: COLORS.primary }}
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 15l-4-4 1.41-1.41L11 14.17l6.59-6.59L19 9l-8 8z" />
                </svg>
                {streak} day{streak !== 1 ? 's' : ''}
              </span>
            )}

            {/* Refresh button */}
            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing}
              className="rounded-full p-2 transition-colors hover:bg-gray-100 disabled:opacity-50 cursor-pointer"
              aria-label="Refresh"
            >
              <svg
                className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`}
                style={{ color: COLORS.textSecondary }}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* ============================================================
            PROGRESS CARD
            ============================================================ */}
        <div
          className="rounded-2xl p-6 shadow-sm"
          style={{ backgroundColor: COLORS.surface }}
        >
          <div className="flex items-center gap-6">
            {/* Progress ring — 140px */}
            <ProgressRing
              progress={completionPct}
              size={140}
              strokeWidth={12}
              color={COLORS.primary}
              showLabel
            />

            {/* Stats column */}
            <div className="flex-1 space-y-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider" style={{ color: COLORS.textTertiary }}>
                  Minutes Logged
                </p>
                <p className="text-xl font-bold tabular-nums" style={{ color: COLORS.textPrimary }}>
                  {minutesLogged}
                  <span className="text-sm font-normal ml-1" style={{ color: COLORS.textSecondary }}>
                    min
                  </span>
                </p>
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wider" style={{ color: COLORS.textTertiary }}>
                  Tasks Done
                </p>
                <p className="text-xl font-bold tabular-nums" style={{ color: COLORS.textPrimary }}>
                  {tasksCompleted}
                  <span className="text-sm font-normal ml-1" style={{ color: COLORS.textSecondary }}>
                    / {tasksTotal}
                  </span>
                </p>
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wider" style={{ color: COLORS.textTertiary }}>
                  Overall Progress
                </p>
                <p className="text-xl font-bold tabular-nums" style={{ color: COLORS.textPrimary }}>
                  {overallPct}%
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ============================================================
            CATEGORY BREAKDOWN
            ============================================================ */}
        {Object.keys(categoryBreakdown).length > 0 && (
          <div
            className="rounded-2xl p-5 shadow-sm"
            style={{ backgroundColor: COLORS.surface }}
          >
            <h2 className="text-sm font-semibold mb-3" style={{ color: COLORS.textPrimary }}>
              Category Breakdown
            </h2>
            <CategoryBar categories={categoryBreakdown} />
          </div>
        )}

        {/* ============================================================
            TODAY'S TASKS
            ============================================================ */}
        <div>
          <h2 className="text-sm font-semibold mb-3" style={{ color: COLORS.textPrimary }}>
            Today&apos;s Tasks
          </h2>

          {todayTasks.length === 0 ? (
            <div
              className="rounded-2xl p-8 text-center shadow-sm"
              style={{ backgroundColor: COLORS.surface }}
            >
              <p className="text-sm" style={{ color: COLORS.textTertiary }}>
                No tasks scheduled for today. Enjoy your rest!
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {todayTasks.map((task) => {
                const template = taskTemplateMap.get(task.task_template_id);
                return (
                  <TaskCard
                    key={task.id}
                    title={template?.title ?? 'Task'}
                    description={template?.description ?? ''}
                    category={(template?.category ?? 'reflection') as TaskCategory}
                    targetMinutes={task.target_minutes}
                    loggedMinutes={task.logged_minutes}
                    status={task.status}
                    isMandatory={template?.is_mandatory ?? false}
                    scienceReference={template?.science_reference}
                    onLogMinutes={(minutes, done) => logMinutes(task.id, minutes, done)}
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
