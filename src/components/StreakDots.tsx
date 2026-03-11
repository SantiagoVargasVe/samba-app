'use client';

import { COLORS } from '../constants/theme';

interface StreakDay {
  date: string;
  completed: boolean;
  minutes: number;
}

interface StreakDotsProps {
  days: StreakDay[];
}

const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

function getDotColor(day: StreakDay): string {
  if (day.completed) return COLORS.completed;      // green
  if (day.minutes > 0) return COLORS.warning;       // yellow / partial
  return COLORS.locked;                              // gray / empty
}

export default function StreakDots({ days }: StreakDotsProps) {
  // Ensure we always render exactly 7 dots
  const normalised: StreakDay[] = Array.from({ length: 7 }, (_, i) =>
    days[i] ?? { date: '', completed: false, minutes: 0 },
  );

  return (
    <div className="flex items-center justify-center gap-3">
      {normalised.map((day, i) => {
        const color = getDotColor(day);

        return (
          <div key={i} className="flex flex-col items-center gap-1">
            <span
              className="text-[10px] font-semibold uppercase"
              style={{ color: COLORS.textTertiary }}
            >
              {DAY_LABELS[i]}
            </span>
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center transition-colors duration-200"
              style={{ backgroundColor: color }}
              title={
                day.date
                  ? `${day.date}: ${day.minutes}m${day.completed ? ' (done)' : ''}`
                  : undefined
              }
            >
              {day.completed && (
                <svg
                  className="w-4 h-4 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={3}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              )}
              {!day.completed && day.minutes > 0 && (
                <span className="text-[10px] font-bold text-white">
                  {day.minutes}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
