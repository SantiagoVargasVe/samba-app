'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppStore } from '../../store/useAppStore';
import { useAuth } from '../../hooks/useAuth';
import { upsertUserProfile, fetchRoadmapTemplates } from '../../api/roadmap';
import { useRoadmap } from '../../hooks/useRoadmap';
import { supabase } from '../../lib/supabase/client';
import { DailyCommitment } from '../../types';

const STEPS = ['Display Name', 'Daily Commitment', 'Ready to Start'];

const COMMITMENT_OPTIONS: {
  value: DailyCommitment;
  label: string;
  description: string;
}[] = [
  {
    value: 30,
    label: '30 min / day',
    description: 'Casual pace. Great for busy schedules.',
  },
  {
    value: 60,
    label: '60 min / day',
    description: 'Balanced pace. Steady, consistent progress.',
  },
  {
    value: 90,
    label: '90 min / day',
    description: 'Intensive pace. Fastest results.',
  },
];

export default function OnboardingPage() {
  useAuth();
  const router = useRouter();
  const { userId, isAuthenticated, isLoading, hasCompletedOnboarding, setHasCompletedOnboarding, setUserProfile } = useAppStore();
  const { initializeRoadmap } = useRoadmap();

  // Redirect if not authenticated or already onboarded
  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) {
      router.replace('/auth');
    } else if (hasCompletedOnboarding) {
      router.replace('/home');
    }
  }, [isAuthenticated, isLoading, hasCompletedOnboarding, router]);

  const [step, setStep] = useState(0);
  const [displayName, setDisplayName] = useState('');
  const [commitment, setCommitment] = useState<DailyCommitment>(60);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleNext() {
    if (step === 0 && !displayName.trim()) return;
    setStep((prev) => Math.min(prev + 1, STEPS.length - 1));
  }

  function handleBack() {
    setStep((prev) => Math.max(prev - 1, 0));
  }

  async function handleFinish() {
    if (!userId) {
      setError('Not authenticated. Please reload the page.');
      return;
    }
    setError(null);
    setIsSubmitting(true);

    try {
      // Get the user's email from Supabase auth
      const { data: { user } } = await supabase.auth.getUser();
      const email = user?.email ?? '';

      // 1. Upsert user profile with name + commitment + required fields
      const profile = await upsertUserProfile({
        id: userId,
        email,
        display_name: displayName.trim(),
        daily_commitment: commitment,
        share_enabled: false,
        share_fields: {
          show_name: true,
          show_avatar: true,
          show_streak: true,
          show_minutes: true,
          show_progress: true,
          show_current_stage: true,
        },
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      });
      setUserProfile(profile);

      // 2. Fetch roadmap templates and pick the first one
      const templates = await fetchRoadmapTemplates();
      if (templates.length === 0) {
        throw new Error('No roadmap templates available. Please try again later.');
      }
      const template = templates[0];

      // 3. Initialize the roadmap
      const today = new Date().toISOString().split('T')[0];
      await initializeRoadmap(template.id, today, commitment);

      // 4. Mark onboarding complete and redirect
      setHasCompletedOnboarding(true);
      router.replace('/home');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Something went wrong. Please try again.';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAFAFA] px-4">
      <div className="w-full max-w-lg">
        {/* Branding */}
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-gray-900">
            Speaking <span className="text-[#E85D26]">Samba</span>
          </h1>
        </div>

        {/* Progress indicator */}
        <div className="mb-8 flex items-center justify-center gap-2">
          {STEPS.map((label, i) => (
            <div key={label} className="flex items-center gap-2">
              <div className="flex flex-col items-center">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold transition-colors ${
                    i < step
                      ? 'bg-[#E85D26] text-white'
                      : i === step
                        ? 'bg-[#E85D26] text-white ring-4 ring-[#E85D26]/20'
                        : 'bg-gray-200 text-gray-500'
                  }`}
                >
                  {i < step ? (
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={3}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  ) : (
                    i + 1
                  )}
                </div>
                <span className="mt-1 text-[10px] text-gray-400">{label}</span>
              </div>
              {i < STEPS.length - 1 && (
                <div
                  className={`mb-4 h-0.5 w-10 transition-colors ${
                    i < step ? 'bg-[#E85D26]' : 'bg-gray-200'
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Card */}
        <div className="rounded-2xl bg-[#FFFFFF] p-8 shadow-sm ring-1 ring-gray-100">
          {/* Error display */}
          {error && (
            <div className="mb-4 rounded-lg bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* Step 1: Display Name */}
          {step === 0 && (
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                What should we call you?
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                This is how your name will appear in the app.
              </p>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Your name"
                autoFocus
                className="mt-6 block w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 placeholder-gray-400 focus:border-[#E85D26] focus:outline-none focus:ring-2 focus:ring-[#E85D26]/20"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && displayName.trim()) handleNext();
                }}
              />
            </div>
          )}

          {/* Step 2: Daily Commitment */}
          {step === 1 && (
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                How much time can you commit daily?
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                We will tailor your learning plan to fit your schedule. You can always
                change this later.
              </p>
              <div className="mt-6 space-y-3">
                {COMMITMENT_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setCommitment(option.value)}
                    className={`w-full rounded-xl border-2 p-4 text-left transition-all ${
                      commitment === option.value
                        ? 'border-[#E85D26] bg-[#E85D26]/5 ring-1 ring-[#E85D26]/20'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-base font-semibold text-gray-900">
                          {option.label}
                        </span>
                        <p className="mt-0.5 text-sm text-gray-500">
                          {option.description}
                        </p>
                      </div>
                      <div
                        className={`flex h-5 w-5 items-center justify-center rounded-full border-2 transition-colors ${
                          commitment === option.value
                            ? 'border-[#E85D26] bg-[#E85D26]'
                            : 'border-gray-300'
                        }`}
                      >
                        {commitment === option.value && (
                          <div className="h-2 w-2 rounded-full bg-white" />
                        )}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 3: Ready to Start */}
          {step === 2 && (
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#E85D26]/10">
                <svg
                  className="h-8 w-8 text-[#E85D26]"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 3l14 9-14 9V3z"
                  />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-gray-900">
                You are all set, {displayName.trim()}!
              </h2>
              <p className="mt-2 text-sm text-gray-500">
                Here is your learning plan summary:
              </p>

              <div className="mt-6 space-y-3">
                <div className="rounded-lg bg-gray-50 px-4 py-3">
                  <span className="text-xs font-medium uppercase tracking-wide text-gray-400">
                    Name
                  </span>
                  <p className="mt-0.5 text-base font-medium text-gray-900">
                    {displayName.trim()}
                  </p>
                </div>
                <div className="rounded-lg bg-gray-50 px-4 py-3">
                  <span className="text-xs font-medium uppercase tracking-wide text-gray-400">
                    Daily Commitment
                  </span>
                  <p className="mt-0.5 text-base font-medium text-gray-900">
                    {commitment} minutes per day
                  </p>
                </div>
                <div className="rounded-lg bg-gray-50 px-4 py-3">
                  <span className="text-xs font-medium uppercase tracking-wide text-gray-400">
                    Start Date
                  </span>
                  <p className="mt-0.5 text-base font-medium text-gray-900">
                    {new Date().toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Navigation buttons */}
          <div className="mt-8 flex gap-3">
            {step > 0 && (
              <button
                type="button"
                onClick={handleBack}
                disabled={isSubmitting}
                className="flex-1 rounded-lg border border-gray-300 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Back
              </button>
            )}

            {step < STEPS.length - 1 ? (
              <button
                type="button"
                onClick={handleNext}
                disabled={step === 0 && !displayName.trim()}
                className="flex-1 rounded-lg bg-[#E85D26] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#d14e1c] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Continue
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinish}
                disabled={isSubmitting}
                className="flex-1 rounded-lg bg-[#E85D26] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#d14e1c] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSubmitting ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Setting up your plan...
                  </span>
                ) : (
                  'Start Learning'
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
