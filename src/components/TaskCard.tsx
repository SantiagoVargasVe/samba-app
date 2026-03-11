'use client';

import { useState } from 'react';
import { COLORS, CATEGORY_COLORS, CATEGORY_LABELS } from '../constants/theme';
import type { TaskCategory, TaskStatus } from '../types';

interface TaskCardProps {
  title: string;
  description: string;
  category: TaskCategory;
  targetMinutes: number;
  loggedMinutes: number;
  status: TaskStatus;
  isMandatory: boolean;
  scienceReference?: string;
  onLogMinutes: (minutes: number, done: boolean) => void;
}

export default function TaskCard({
  title,
  description,
  category,
  targetMinutes,
  loggedMinutes,
  status,
  isMandatory,
  scienceReference,
  onLogMinutes,
}: TaskCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [minuteInput, setMinuteInput] = useState('');

  const categoryColor = CATEGORY_COLORS[category] ?? COLORS.textSecondary;
  const categoryLabel = CATEGORY_LABELS[category] ?? category;
  const progressPct = targetMinutes > 0 ? Math.min(100, (loggedMinutes / targetMinutes) * 100) : 0;
  const isDone = status === 'done';

  const handleLog = () => {
    const mins = parseInt(minuteInput, 10);
    if (!isNaN(mins) && mins > 0) {
      onLogMinutes(mins, false);
      setMinuteInput('');
    }
  };

  const handleDone = () => {
    const mins = parseInt(minuteInput, 10);
    onLogMinutes(!isNaN(mins) && mins > 0 ? mins : 0, true);
    setMinuteInput('');
  };

  return (
    <div
      className={`rounded-xl border transition-shadow duration-200 ${
        isDone ? 'opacity-70' : 'hover:shadow-md'
      }`}
      style={{
        backgroundColor: COLORS.surface,
        borderColor: COLORS.border,
      }}
    >
      {/* Header — always visible */}
      <button
        type="button"
        className="w-full text-left px-4 py-3 flex items-start gap-3 cursor-pointer"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
      >
        {/* Category badge */}
        <span
          className="mt-0.5 shrink-0 inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-white"
          style={{ backgroundColor: categoryColor }}
        >
          {categoryLabel}
        </span>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3
              className={`text-sm font-semibold truncate ${isDone ? 'line-through' : ''}`}
              style={{ color: COLORS.textPrimary }}
            >
              {title}
            </h3>
            {isMandatory && (
              <span
                className="shrink-0 text-[10px] font-bold uppercase tracking-wider"
                style={{ color: COLORS.error }}
              >
                Required
              </span>
            )}
          </div>

          {/* Progress bar */}
          <div className="mt-2 flex items-center gap-2">
            <div
              className="flex-1 h-2 rounded-full overflow-hidden"
              style={{ backgroundColor: COLORS.surfaceElevated }}
            >
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${progressPct}%`,
                  backgroundColor: isDone ? COLORS.completed : categoryColor,
                }}
              />
            </div>
            <span
              className="text-xs font-medium tabular-nums shrink-0"
              style={{ color: COLORS.textSecondary }}
            >
              {loggedMinutes}/{targetMinutes}m
            </span>
          </div>
        </div>

        {/* Expand chevron */}
        <svg
          className={`w-5 h-5 shrink-0 mt-0.5 transition-transform duration-200 ${
            expanded ? 'rotate-180' : ''
          }`}
          style={{ color: COLORS.textTertiary }}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Expanded content */}
      {expanded && (
        <div
          className="px-4 pb-4 pt-1 border-t"
          style={{ borderColor: COLORS.borderLight }}
        >
          {/* Description */}
          <p className="text-sm leading-relaxed mb-3" style={{ color: COLORS.textSecondary }}>
            {description}
          </p>

          {/* Science reference */}
          {scienceReference && (
            <div
              className="mb-3 rounded-lg px-3 py-2 text-xs italic"
              style={{
                backgroundColor: COLORS.surfaceElevated,
                color: COLORS.textTertiary,
              }}
            >
              Science: {scienceReference}
            </div>
          )}

          {/* Logging controls */}
          {!isDone && (
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={1}
                placeholder="min"
                value={minuteInput}
                onChange={(e) => setMinuteInput(e.target.value)}
                className="w-20 rounded-lg border px-3 py-1.5 text-sm focus:outline-none focus:ring-2"
                style={{
                  borderColor: COLORS.border,
                  color: COLORS.textPrimary,
                  // focus ring handled via tailwind ring-color doesn't support dynamic, keep default
                }}
              />
              <button
                type="button"
                onClick={handleLog}
                className="rounded-lg px-4 py-1.5 text-sm font-semibold text-white transition-colors hover:opacity-90 cursor-pointer"
                style={{ backgroundColor: categoryColor }}
              >
                Log
              </button>
              <button
                type="button"
                onClick={handleDone}
                className="rounded-lg px-4 py-1.5 text-sm font-semibold text-white transition-colors hover:opacity-90 cursor-pointer"
                style={{ backgroundColor: COLORS.completed }}
              >
                Done
              </button>
            </div>
          )}

          {isDone && (
            <span
              className="inline-flex items-center gap-1 text-sm font-semibold"
              style={{ color: COLORS.completed }}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              Completed
            </span>
          )}
        </div>
      )}
    </div>
  );
}
