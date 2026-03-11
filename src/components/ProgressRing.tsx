'use client';

import { COLORS } from '../constants/theme';

interface ProgressRingProps {
  progress: number; // 0-100
  size?: number;
  strokeWidth?: number;
  color?: string;
  backgroundColor?: string;
  showLabel?: boolean;
  label?: string;
}

export default function ProgressRing({
  progress,
  size = 120,
  strokeWidth = 10,
  color = COLORS.primary,
  backgroundColor = COLORS.borderLight,
  showLabel = true,
  label,
}: ProgressRingProps) {
  const clampedProgress = Math.min(100, Math.max(0, progress));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clampedProgress / 100) * circumference;
  const center = size / 2;

  return (
    <div className="inline-flex flex-col items-center gap-1">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="transform -rotate-90"
      >
        {/* Background circle */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={backgroundColor}
          strokeWidth={strokeWidth}
        />
        {/* Progress circle */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="transition-all duration-500 ease-out"
        />
        {/* Center text — rotated back to normal */}
        {showLabel && (
          <text
            x={center}
            y={center}
            textAnchor="middle"
            dominantBaseline="central"
            className="transform rotate-90 origin-center"
            fill={COLORS.textPrimary}
            fontSize={size * 0.22}
            fontWeight={700}
          >
            {Math.round(clampedProgress)}%
          </text>
        )}
      </svg>
      {label && (
        <span
          className="text-xs font-medium"
          style={{ color: COLORS.textSecondary }}
        >
          {label}
        </span>
      )}
    </div>
  );
}
