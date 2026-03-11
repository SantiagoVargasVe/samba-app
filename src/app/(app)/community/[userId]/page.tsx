'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import ProgressRing from '../../../../components/ProgressRing';
import StreakDots from '../../../../components/StreakDots';
import { fetchUserPublicData } from '../../../../api/roadmap';
import { COLORS } from '../../../../constants/theme';
import type { ShareData } from '../../../../types';

export default function PublicProfilePage() {
  const params = useParams<{ userId: string }>();
  const userId = params.userId;

  const [data, setData] = useState<ShareData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;

    let cancelled = false;

    async function load() {
      setLoading(true);
      try {
        const result = await fetchUserPublicData(userId);
        if (!cancelled) setData(result);
      } catch (err) {
        console.warn('Failed to load public profile:', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [userId]);

  // ---------- Loading ----------
  if (loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: COLORS.background }}
      >
        <div className="flex flex-col items-center gap-3">
          <div
            className="w-10 h-10 rounded-full border-4 border-t-transparent animate-spin"
            style={{ borderColor: `${COLORS.primary} transparent ${COLORS.primary} ${COLORS.primary}` }}
          />
          <span className="text-sm" style={{ color: COLORS.textSecondary }}>
            Loading profile...
          </span>
        </div>
      </div>
    );
  }

  // ---------- No data ----------
  if (!data) {
    return (
      <div
        className="min-h-screen flex items-center justify-center px-4"
        style={{ backgroundColor: COLORS.background }}
      >
        <div
          className="rounded-xl p-8 text-center max-w-sm w-full shadow-sm"
          style={{ backgroundColor: COLORS.surface }}
        >
          <p className="text-sm" style={{ color: COLORS.textTertiary }}>
            This profile is not available.
          </p>
        </div>
      </div>
    );
  }

  const initial = (data.display_name || '?').charAt(0).toUpperCase();

  const streakDays = (data.last_7_days ?? []).map((d) => ({
    date: d.date,
    completed: d.completed,
    minutes: d.minutes,
  }));

  return (
    <div className="min-h-screen pb-24" style={{ backgroundColor: COLORS.background }}>
      <div className="max-w-lg mx-auto px-4 py-6">
        {/* Header: avatar + name */}
        <div className="flex flex-col items-center gap-3 mb-6">
          {/* Avatar */}
          {data.avatar_url ? (
            <img
              src={data.avatar_url}
              alt={data.display_name}
              className="w-20 h-20 rounded-full object-cover"
            />
          ) : (
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center text-3xl font-bold text-white"
              style={{ backgroundColor: COLORS.primary }}
            >
              {initial}
            </div>
          )}

          {/* Name */}
          <h1
            className="text-xl font-bold"
            style={{ color: COLORS.textPrimary }}
          >
            {data.display_name || 'Learner'}
          </h1>

          {/* Phase / Stage */}
          <div className="flex flex-col items-center gap-0.5">
            <span
              className="text-sm font-medium"
              style={{ color: COLORS.secondary }}
            >
              {data.current_phase_title}
            </span>
            <span
              className="text-xs"
              style={{ color: COLORS.textTertiary }}
            >
              {data.current_stage_title}
            </span>
          </div>
        </div>

        {/* Overall progress */}
        <div
          className="rounded-xl p-5 mb-4 flex items-center justify-center shadow-sm"
          style={{ backgroundColor: COLORS.surface }}
        >
          <ProgressRing
            progress={data.overall_completion_pct}
            size={120}
            strokeWidth={10}
            color={COLORS.primary}
            label="Overall"
          />
        </div>

        {/* Last 7 Days */}
        <div
          className="rounded-xl p-4 mb-4 shadow-sm"
          style={{ backgroundColor: COLORS.surface }}
        >
          <h2
            className="text-sm font-semibold mb-3"
            style={{ color: COLORS.textPrimary }}
          >
            Last 7 Days
          </h2>
          <StreakDots days={streakDays} />
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 gap-3">
          <div
            className="rounded-xl p-4 flex flex-col items-center shadow-sm"
            style={{ backgroundColor: COLORS.surface }}
          >
            <span
              className="text-2xl font-bold"
              style={{ color: COLORS.primary }}
            >
              {data.streak}d
            </span>
            <span
              className="text-xs font-medium mt-1"
              style={{ color: COLORS.textSecondary }}
            >
              Streak
            </span>
          </div>
          <div
            className="rounded-xl p-4 flex flex-col items-center shadow-sm"
            style={{ backgroundColor: COLORS.surface }}
          >
            <span
              className="text-2xl font-bold"
              style={{ color: COLORS.secondary }}
            >
              {data.total_minutes}
            </span>
            <span
              className="text-xs font-medium mt-1"
              style={{ color: COLORS.textSecondary }}
            >
              Total Minutes
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
