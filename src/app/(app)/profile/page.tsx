'use client';

import { useState, useEffect } from 'react';
import { useAppStore } from '../../../store/useAppStore';
import { useAuth } from '../../../hooks/useAuth';
import { upsertUserProfile } from '../../../api/roadmap';
import { COLORS } from '../../../constants/theme';
import type { DailyCommitment } from '../../../types';

const COMMITMENT_OPTIONS: DailyCommitment[] = [30, 60, 90];

const PHASE_LABELS: Record<number, string> = {
  1: 'Phase 1 — Foundation',
  2: 'Phase 2 — Expansion',
  3: 'Phase 3 — Fluency',
  4: 'Phase 4 — Mastery',
};

export default function ProfilePage() {
  const { signOut } = useAuth();

  const userProfile = useAppStore((s) => s.userProfile);
  const roadmapInstance = useAppStore((s) => s.roadmapInstance);
  const setUserProfile = useAppStore((s) => s.setUserProfile);

  const [displayName, setDisplayName] = useState('');
  const [dailyCommitment, setDailyCommitment] = useState<DailyCommitment>(60);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  // Sync local state when profile loads
  useEffect(() => {
    if (userProfile) {
      setDisplayName(userProfile.display_name || '');
      setDailyCommitment(userProfile.daily_commitment || 60);
    }
  }, [userProfile]);

  const initial = (displayName || userProfile?.email || '?').charAt(0).toUpperCase();

  async function handleSave() {
    if (!userProfile) return;
    setSaving(true);
    setSaveMessage(null);

    try {
      const updated = await upsertUserProfile({
        id: userProfile.id,
        display_name: displayName.trim(),
        daily_commitment: dailyCommitment,
      });
      setUserProfile(updated);
      setSaveMessage('Saved!');
      setTimeout(() => setSaveMessage(null), 2000);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to save';
      setSaveMessage(message);
    } finally {
      setSaving(false);
    }
  }

  function handleSignOut() {
    const confirmed = window.confirm('Are you sure you want to sign out?');
    if (confirmed) {
      signOut();
    }
  }

  return (
    <div className="min-h-screen pb-24" style={{ backgroundColor: COLORS.background }}>
      <div className="max-w-lg mx-auto px-4 py-6">
        {/* Title */}
        <h1
          className="text-2xl font-bold mb-6"
          style={{ color: COLORS.textPrimary }}
        >
          Profile
        </h1>

        {/* Avatar */}
        <div className="flex justify-center mb-6">
          <div
            className="w-24 h-24 rounded-full flex items-center justify-center text-4xl font-bold text-white"
            style={{ backgroundColor: COLORS.primary }}
          >
            {initial}
          </div>
        </div>

        {/* Form card */}
        <div
          className="rounded-xl p-5 mb-4 shadow-sm"
          style={{ backgroundColor: COLORS.surface }}
        >
          {/* Display name */}
          <label
            className="block text-xs font-semibold mb-1.5"
            style={{ color: COLORS.textSecondary }}
          >
            Display Name
          </label>
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Your name"
            className="w-full rounded-lg px-3 py-2.5 text-sm outline-none transition-colors mb-4"
            style={{
              backgroundColor: COLORS.surfaceElevated,
              color: COLORS.textPrimary,
              border: `1px solid ${COLORS.border}`,
            }}
          />

          {/* Email (read-only) */}
          <label
            className="block text-xs font-semibold mb-1.5"
            style={{ color: COLORS.textSecondary }}
          >
            Email
          </label>
          <div
            className="w-full rounded-lg px-3 py-2.5 text-sm mb-4"
            style={{
              backgroundColor: COLORS.surfaceElevated,
              color: COLORS.textTertiary,
              border: `1px solid ${COLORS.borderLight}`,
            }}
          >
            {userProfile?.email || '--'}
          </div>

          {/* Daily commitment */}
          <label
            className="block text-xs font-semibold mb-2"
            style={{ color: COLORS.textSecondary }}
          >
            Daily Commitment
          </label>
          <div className="flex gap-2 mb-2">
            {COMMITMENT_OPTIONS.map((opt) => {
              const isSelected = dailyCommitment === opt;
              return (
                <button
                  key={opt}
                  onClick={() => setDailyCommitment(opt)}
                  className="flex-1 py-2.5 rounded-lg text-sm font-semibold transition-colors"
                  style={{
                    backgroundColor: isSelected ? COLORS.primary : COLORS.surfaceElevated,
                    color: isSelected ? COLORS.textOnPrimary : COLORS.textSecondary,
                    border: isSelected
                      ? `2px solid ${COLORS.primary}`
                      : `1px solid ${COLORS.border}`,
                  }}
                >
                  {opt} min
                </button>
              );
            })}
          </div>
        </div>

        {/* Roadmap info */}
        {roadmapInstance && (
          <div
            className="rounded-xl p-5 mb-4 shadow-sm"
            style={{ backgroundColor: COLORS.surface }}
          >
            <h2
              className="text-sm font-semibold mb-3"
              style={{ color: COLORS.textPrimary }}
            >
              Current Roadmap
            </h2>

            <InfoRow
              label="Start Date"
              value={roadmapInstance.start_date}
            />
            <InfoRow
              label="Phase"
              value={
                PHASE_LABELS[roadmapInstance.current_phase] ??
                `Phase ${roadmapInstance.current_phase}`
              }
            />
            <InfoRow
              label="Overall Progress"
              value={`${roadmapInstance.overall_completion_pct}%`}
            />
          </div>
        )}

        {/* Save button */}
        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full py-3 rounded-xl text-sm font-bold text-white transition-opacity disabled:opacity-50 mb-3"
          style={{ backgroundColor: COLORS.primary }}
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>

        {/* Save feedback */}
        {saveMessage && (
          <p
            className="text-center text-sm mb-3"
            style={{
              color: saveMessage === 'Saved!' ? COLORS.accent : COLORS.error,
            }}
          >
            {saveMessage}
          </p>
        )}

        {/* Sign out */}
        <button
          onClick={handleSignOut}
          className="w-full py-3 rounded-xl text-sm font-semibold transition-opacity hover:opacity-80"
          style={{
            backgroundColor: COLORS.surfaceElevated,
            color: COLORS.error,
            border: `1px solid ${COLORS.border}`,
          }}
        >
          Sign Out
        </button>
      </div>
    </div>
  );
}

// ── Helper ───────────────────────────────────────────────

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center py-2 border-b last:border-b-0" style={{ borderColor: COLORS.borderLight }}>
      <span className="text-xs font-medium" style={{ color: COLORS.textSecondary }}>
        {label}
      </span>
      <span className="text-sm font-semibold" style={{ color: COLORS.textPrimary }}>
        {value}
      </span>
    </div>
  );
}
