'use client';

import { CATEGORY_COLORS, CATEGORY_LABELS, COLORS } from '../constants/theme';
import type { TaskCategory } from '../types';

interface CategoryBarProps {
  categories: Record<TaskCategory, { target: number; logged: number }>;
  showLabels?: boolean;
}

const CATEGORY_ORDER: TaskCategory[] = [
  'pronunciation',
  'listening',
  'vocabulary',
  'grammar',
  'speaking',
  'reflection',
  'review',
];

export default function CategoryBar({
  categories,
  showLabels = true,
}: CategoryBarProps) {
  return (
    <div className="flex flex-col gap-3">
      {CATEGORY_ORDER.map((cat) => {
        const data = categories[cat];
        if (!data) return null;

        const pct = data.target > 0 ? Math.min(100, (data.logged / data.target) * 100) : 0;
        const color = CATEGORY_COLORS[cat] ?? COLORS.textSecondary;
        const label = CATEGORY_LABELS[cat] ?? cat;

        return (
          <div key={cat} className="flex items-center gap-3">
            {showLabels && (
              <span
                className="w-24 shrink-0 text-xs font-medium text-right"
                style={{ color: COLORS.textSecondary }}
              >
                {label}
              </span>
            )}

            <div className="flex-1 flex items-center gap-2">
              <div
                className="flex-1 h-2.5 rounded-full overflow-hidden"
                style={{ backgroundColor: COLORS.surfaceElevated }}
              >
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: color,
                  }}
                />
              </div>
              <span
                className="w-10 shrink-0 text-xs font-semibold tabular-nums text-right"
                style={{ color: COLORS.textSecondary }}
              >
                {Math.round(pct)}%
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
