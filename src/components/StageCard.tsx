'use client';

import { COLORS } from '../constants/theme';
import type { StageStatus } from '../types';

interface StageCardProps {
  title: string;
  description: string;
  status: StageStatus;
  completionPct: number;
  weekNumber: number;
  isRecovery: boolean;
  onPress?: () => void;
}

const STATUS_BORDER_COLORS: Record<StageStatus, string> = {
  completed: '#27AE60',
  active: '#2D9CDB',
  locked: '#D1D5DB',
};

const STATUS_DOT_COLORS: Record<StageStatus, string> = {
  completed: COLORS.completed,
  active: COLORS.active,
  locked: COLORS.locked,
};

const STATUS_LABELS: Record<StageStatus, string> = {
  completed: 'Completed',
  active: 'In Progress',
  locked: 'Locked',
};

export default function StageCard({
  title,
  description,
  status,
  completionPct,
  weekNumber,
  isRecovery,
  onPress,
}: StageCardProps) {
  const borderColor = STATUS_BORDER_COLORS[status];
  const dotColor = STATUS_DOT_COLORS[status];
  const isLocked = status === 'locked';
  const clampedPct = Math.min(100, Math.max(0, completionPct));

  const Wrapper = onPress ? 'button' : 'div';
  const wrapperProps = onPress
    ? {
        type: 'button' as const,
        onClick: onPress,
        className: `w-full text-left cursor-pointer`,
      }
    : {};

  return (
    <Wrapper
      {...wrapperProps}
      className={`block rounded-xl border-l-4 border transition-shadow duration-200 ${
        isLocked ? 'opacity-60' : 'hover:shadow-md'
      } ${onPress ? 'cursor-pointer' : ''}`}
      style={{
        borderLeftColor: borderColor,
        borderTopColor: COLORS.border,
        borderRightColor: COLORS.border,
        borderBottomColor: COLORS.border,
        backgroundColor: COLORS.surface,
      }}
    >
      <div className="px-4 py-3">
        {/* Header row */}
        <div className="flex items-start gap-2">
          {/* Status dot */}
          <span
            className="mt-1.5 shrink-0 block w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: dotColor }}
          />

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3
                className="text-sm font-semibold truncate"
                style={{ color: isLocked ? COLORS.textTertiary : COLORS.textPrimary }}
              >
                {title}
              </h3>
              {isRecovery && (
                <span
                  className="shrink-0 inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold"
                  style={{
                    backgroundColor: COLORS.warning + '20',
                    color: COLORS.warning,
                  }}
                >
                  Recovery
                </span>
              )}
            </div>

            <p
              className="mt-0.5 text-xs leading-relaxed line-clamp-2"
              style={{ color: COLORS.textSecondary }}
            >
              {description}
            </p>
          </div>
        </div>

        {/* Progress bar — shown when not locked */}
        {!isLocked && (
          <div className="mt-3">
            <div
              className="h-1.5 rounded-full overflow-hidden"
              style={{ backgroundColor: COLORS.surfaceElevated }}
            >
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${clampedPct}%`,
                  backgroundColor: borderColor,
                }}
              />
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-2 flex items-center justify-between">
          <span
            className="text-[11px] font-medium"
            style={{ color: dotColor }}
          >
            {STATUS_LABELS[status]}
            {!isLocked && ` \u2014 ${Math.round(clampedPct)}%`}
          </span>
          <span
            className="text-[11px] font-medium"
            style={{ color: COLORS.textTertiary }}
          >
            Week {weekNumber}
          </span>
        </div>
      </div>
    </Wrapper>
  );
}
