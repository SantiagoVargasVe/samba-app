'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useAppStore } from '../../../../../store/useAppStore';
import { useRoadmap } from '../../../../../hooks/useRoadmap';
import { fetchTaskInstancesForStage, addEvidence, fetchEvidence } from '../../../../../api/roadmap';
import { buildDayProgress } from '../../../../../lib/progress';
import ProgressRing from '../../../../../components/ProgressRing';
import TaskCard from '../../../../../components/TaskCard';
import CategoryBar from '../../../../../components/CategoryBar';
import { COLORS } from '../../../../../constants/theme';
import type { TaskCategory, TaskInstance, Evidence, DayProgress } from '../../../../../types';

export default function DayDetailPage() {
  const params = useParams<{ stageId: string; date: string }>();
  const stageId = params.stageId;
  const date = params.date; // YYYY-MM-DD

  const { taskTemplateMap } = useAppStore();
  const { logMinutes } = useRoadmap();

  const [loading, setLoading] = useState(true);
  const [tasks, setTasks] = useState<TaskInstance[]>([]);
  const [dayProgress, setDayProgress] = useState<DayProgress | null>(null);

  // Evidence state: taskId -> Evidence[]
  const [evidenceMap, setEvidenceMap] = useState<Record<string, Evidence[]>>({});
  // Note input state: taskId -> current text
  const [noteInputs, setNoteInputs] = useState<Record<string, string>>({});
  // Submitting states
  const [submittingNote, setSubmittingNote] = useState<Record<string, boolean>>({});

  // ------------------------------------------------------------------
  // Build category map for progress calculation
  // ------------------------------------------------------------------
  const buildTaskCatMap = useCallback(
    (taskList: TaskInstance[]) => {
      const catMap = new Map<string, TaskCategory>();
      for (const t of taskList) {
        const template = taskTemplateMap.get(t.task_template_id);
        if (template) {
          catMap.set(t.task_template_id, template.category as TaskCategory);
        }
      }
      return catMap;
    },
    [taskTemplateMap]
  );

  // ------------------------------------------------------------------
  // Load tasks + evidence on mount
  // ------------------------------------------------------------------
  useEffect(() => {
    let cancelled = false;

    async function init() {
      try {
        const allTasks = await fetchTaskInstancesForStage(stageId);
        const dayTasks = allTasks.filter((t) => t.scheduled_date === date);

        if (!cancelled) {
          setTasks(dayTasks);

          const catMap = buildTaskCatMap(dayTasks);
          setDayProgress(buildDayProgress(date, dayTasks, catMap));

          // Load evidence for each task in parallel
          const evidenceEntries = await Promise.all(
            dayTasks.map(async (t) => {
              const ev = await fetchEvidence(t.id);
              return [t.id, ev] as [string, Evidence[]];
            })
          );
          if (!cancelled) {
            setEvidenceMap(Object.fromEntries(evidenceEntries));
          }
        }
      } catch (err) {
        console.error('Failed to load day detail:', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    init();
    return () => {
      cancelled = true;
    };
  }, [stageId, date, buildTaskCatMap]);

  // ------------------------------------------------------------------
  // Re-compute progress whenever tasks change
  // ------------------------------------------------------------------
  const recomputeProgress = useCallback(
    (updatedTasks: TaskInstance[]) => {
      const catMap = buildTaskCatMap(updatedTasks);
      setDayProgress(buildDayProgress(date, updatedTasks, catMap));
    },
    [date, buildTaskCatMap]
  );

  // ------------------------------------------------------------------
  // Handle log minutes (wraps the hook and refreshes local state)
  // ------------------------------------------------------------------
  const handleLogMinutes = useCallback(
    async (taskId: string, minutes: number, done: boolean) => {
      await logMinutes(taskId, minutes, done);

      // Refresh tasks from API
      try {
        const allTasks = await fetchTaskInstancesForStage(stageId);
        const dayTasks = allTasks.filter((t) => t.scheduled_date === date);
        setTasks(dayTasks);
        recomputeProgress(dayTasks);
      } catch {
        // Optimistic: update locally
        setTasks((prev) => {
          const updated = prev.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  logged_minutes: minutes,
                  ...(done ? { status: 'done' as const, completed_at: new Date().toISOString() } : {}),
                }
              : t
          );
          recomputeProgress(updated);
          return updated;
        });
      }
    },
    [logMinutes, stageId, date, recomputeProgress]
  );

  // ------------------------------------------------------------------
  // Add note (evidence)
  // ------------------------------------------------------------------
  const handleAddNote = useCallback(
    async (taskId: string) => {
      const text = (noteInputs[taskId] ?? '').trim();
      if (!text) return;

      setSubmittingNote((prev) => ({ ...prev, [taskId]: true }));
      try {
        const newEvidence = await addEvidence(taskId, 'text_note', text);
        setEvidenceMap((prev) => ({
          ...prev,
          [taskId]: [...(prev[taskId] ?? []), newEvidence],
        }));
        setNoteInputs((prev) => ({ ...prev, [taskId]: '' }));
      } catch (err) {
        console.error('Failed to add note:', err);
      } finally {
        setSubmittingNote((prev) => ({ ...prev, [taskId]: false }));
      }
    },
    [noteInputs]
  );

  // ------------------------------------------------------------------
  // Derived values
  // ------------------------------------------------------------------
  const formattedDate = (() => {
    try {
      const d = new Date(date + 'T00:00:00');
      return d.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return date;
    }
  })();

  const completionPct = dayProgress?.completion_pct ?? 0;
  const minutesLogged = dayProgress?.minutes_logged ?? 0;
  const minutesTarget = dayProgress?.minutes_target ?? 0;
  const tasksCompleted = dayProgress?.tasks_completed ?? 0;
  const tasksTotal = dayProgress?.tasks_total ?? 0;
  const categoryBreakdown = dayProgress?.category_breakdown ?? ({} as Record<TaskCategory, { target: number; logged: number }>);

  // ------------------------------------------------------------------
  // Loading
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
            BACK LINK + DATE HEADER
            ============================================================ */}
        <div>
          <Link
            href="/roadmap"
            className="inline-flex items-center gap-1 text-sm font-medium transition-colors hover:opacity-80"
            style={{ color: COLORS.primary }}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            Back to Roadmap
          </Link>
          <h1 className="mt-2 text-xl font-bold" style={{ color: COLORS.textPrimary }}>
            {formattedDate}
          </h1>
        </div>

        {/* ============================================================
            PROGRESS SUMMARY CARD
            ============================================================ */}
        <div
          className="rounded-2xl p-5 shadow-sm"
          style={{ backgroundColor: COLORS.surface }}
        >
          <div className="flex items-center gap-5">
            {/* Day progress ring — 80px */}
            <ProgressRing
              progress={completionPct}
              size={80}
              strokeWidth={7}
              color={COLORS.primary}
              showLabel
            />

            {/* Stats */}
            <div className="flex-1 grid grid-cols-2 gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider" style={{ color: COLORS.textTertiary }}>
                  Tasks
                </p>
                <p className="text-lg font-bold tabular-nums" style={{ color: COLORS.textPrimary }}>
                  {tasksCompleted}
                  <span className="text-sm font-normal ml-0.5" style={{ color: COLORS.textSecondary }}>
                    / {tasksTotal}
                  </span>
                </p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wider" style={{ color: COLORS.textTertiary }}>
                  Minutes
                </p>
                <p className="text-lg font-bold tabular-nums" style={{ color: COLORS.textPrimary }}>
                  {minutesLogged}
                  <span className="text-sm font-normal ml-0.5" style={{ color: COLORS.textSecondary }}>
                    / {minutesTarget}m
                  </span>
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
            TASKS LIST + EVIDENCE / NOTES
            ============================================================ */}
        <div>
          <h2 className="text-sm font-semibold mb-3" style={{ color: COLORS.textPrimary }}>
            Tasks
          </h2>

          {tasks.length === 0 ? (
            <div
              className="rounded-2xl p-8 text-center shadow-sm"
              style={{ backgroundColor: COLORS.surface }}
            >
              <p className="text-sm" style={{ color: COLORS.textTertiary }}>
                No tasks scheduled for this day.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {tasks.map((task) => {
                const template = taskTemplateMap.get(task.task_template_id);
                const taskEvidence = evidenceMap[task.id] ?? [];
                const noteText = noteInputs[task.id] ?? '';
                const isSaving = submittingNote[task.id] ?? false;

                return (
                  <div key={task.id} className="space-y-2">
                    {/* Task card */}
                    <TaskCard
                      title={template?.title ?? 'Task'}
                      description={template?.description ?? ''}
                      category={(template?.category ?? 'reflection') as TaskCategory}
                      targetMinutes={task.target_minutes}
                      loggedMinutes={task.logged_minutes}
                      status={task.status}
                      isMandatory={template?.is_mandatory ?? false}
                      scienceReference={template?.science_reference}
                      onLogMinutes={(minutes, done) => handleLogMinutes(task.id, minutes, done)}
                    />

                    {/* Evidence / Notes section */}
                    <div
                      className="ml-4 rounded-xl p-3 border"
                      style={{
                        backgroundColor: COLORS.surfaceElevated,
                        borderColor: COLORS.borderLight,
                      }}
                    >
                      <p className="text-xs font-semibold mb-2" style={{ color: COLORS.textSecondary }}>
                        Notes &amp; Evidence
                      </p>

                      {/* Existing evidence */}
                      {taskEvidence.length > 0 && (
                        <ul className="space-y-1.5 mb-2">
                          {taskEvidence.map((ev) => (
                            <li
                              key={ev.id}
                              className="text-xs leading-relaxed px-2 py-1.5 rounded-lg"
                              style={{
                                backgroundColor: COLORS.surface,
                                color: COLORS.textPrimary,
                              }}
                            >
                              <span className="font-medium" style={{ color: COLORS.textTertiary }}>
                                {new Date(ev.created_at).toLocaleTimeString('en-US', {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </span>
                              {' \u2014 '}
                              {ev.content}
                            </li>
                          ))}
                        </ul>
                      )}

                      {/* Add note input */}
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          placeholder="Add a note..."
                          value={noteText}
                          onChange={(e) =>
                            setNoteInputs((prev) => ({ ...prev, [task.id]: e.target.value }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && !isSaving) {
                              handleAddNote(task.id);
                            }
                          }}
                          className="flex-1 rounded-lg border px-3 py-1.5 text-xs focus:outline-none focus:ring-2"
                          style={{
                            borderColor: COLORS.border,
                            color: COLORS.textPrimary,
                            backgroundColor: COLORS.surface,
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => handleAddNote(task.id)}
                          disabled={isSaving || !noteText.trim()}
                          className="shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:opacity-90 disabled:opacity-40 cursor-pointer"
                          style={{ backgroundColor: COLORS.primary }}
                        >
                          {isSaving ? 'Saving...' : 'Add'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Bottom spacer */}
        <div className="h-4" />
      </div>
    </div>
  );
}
