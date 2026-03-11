'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAppStore } from '../../../store/useAppStore';
import ProgressRing from '../../../components/ProgressRing';
import {
  fetchCommunityProfiles,
  CommunityProfile,
} from '../../../api/roadmap';
import { COLORS } from '../../../constants/theme';

const PHASE_LABELS: Record<number, string> = {
  1: 'Phase 1 — Foundation',
  2: 'Phase 2 — Expansion',
  3: 'Phase 3 — Fluency',
  4: 'Phase 4 — Mastery',
};

export default function CommunityPage() {
  const router = useRouter();
  const userId = useAppStore((s) => s.userId);

  const [profiles, setProfiles] = useState<CommunityProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchCommunityProfiles();
      setProfiles(data);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to load community data';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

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
            Loading community...
          </span>
        </div>
      </div>
    );
  }

  // ---------- Error ----------
  if (error) {
    return (
      <div
        className="min-h-screen flex items-center justify-center px-4"
        style={{ backgroundColor: COLORS.background }}
      >
        <div
          className="rounded-xl p-6 text-center max-w-sm w-full shadow-sm"
          style={{ backgroundColor: COLORS.surface }}
        >
          <p className="text-sm mb-4" style={{ color: COLORS.error }}>
            {error}
          </p>
          <button
            onClick={load}
            className="px-5 py-2 rounded-lg text-sm font-semibold text-white transition-opacity hover:opacity-90"
            style={{ backgroundColor: COLORS.primary }}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24" style={{ backgroundColor: COLORS.background }}>
      <div className="max-w-lg mx-auto px-4 py-6">
        {/* Title */}
        <h1
          className="text-2xl font-bold"
          style={{ color: COLORS.textPrimary }}
        >
          Community
        </h1>
        <p className="text-sm mt-1 mb-6" style={{ color: COLORS.textSecondary }}>
          {profiles.length} {profiles.length === 1 ? 'learner' : 'learners'}
        </p>

        {/* Profile grid */}
        <div className="grid grid-cols-2 gap-3">
          {profiles.map((profile) => {
            const isCurrentUser = profile.user_id === userId;
            const initial = (profile.display_name || '?').charAt(0).toUpperCase();

            return (
              <button
                key={profile.user_id}
                onClick={() => router.push(`/community/${profile.user_id}`)}
                className="rounded-xl p-4 flex flex-col items-center gap-3 text-left transition-shadow hover:shadow-md relative"
                style={{
                  backgroundColor: COLORS.surface,
                  border: isCurrentUser
                    ? `2px solid ${COLORS.primary}`
                    : `1px solid ${COLORS.borderLight}`,
                }}
              >
                {/* "You" badge */}
                {isCurrentUser && (
                  <span
                    className="absolute top-2 right-2 text-[10px] font-bold px-2 py-0.5 rounded-full text-white"
                    style={{ backgroundColor: COLORS.primary }}
                  >
                    You
                  </span>
                )}

                {/* Avatar */}
                <div
                  className="w-14 h-14 rounded-full flex items-center justify-center text-xl font-bold text-white"
                  style={{ backgroundColor: COLORS.primary }}
                >
                  {initial}
                </div>

                {/* Name */}
                <span
                  className="text-sm font-semibold text-center truncate w-full"
                  style={{ color: COLORS.textPrimary }}
                >
                  {profile.display_name || 'Learner'}
                </span>

                {/* Phase label */}
                <span
                  className="text-[11px] text-center"
                  style={{ color: COLORS.textTertiary }}
                >
                  {PHASE_LABELS[profile.current_phase] ?? `Phase ${profile.current_phase}`}
                </span>

                {/* Progress ring */}
                <ProgressRing
                  progress={profile.overall_completion_pct}
                  size={64}
                  strokeWidth={6}
                  color={COLORS.accent}
                  showLabel
                />
              </button>
            );
          })}
        </div>

        {profiles.length === 0 && (
          <div
            className="rounded-xl p-8 text-center shadow-sm"
            style={{ backgroundColor: COLORS.surface }}
          >
            <p className="text-sm" style={{ color: COLORS.textTertiary }}>
              No community members yet. Be the first!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
