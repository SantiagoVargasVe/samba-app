'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppStore } from '../../../store/useAppStore';
import { useRoadmap } from '../../../hooks/useRoadmap';
import ProgressRing from '../../../components/ProgressRing';
import StageCard from '../../../components/StageCard';
import { COLORS } from '../../../constants/theme';
import type { PhaseTemplate, StageTemplate, StageInstance } from '../../../types';

export default function RoadmapPage() {
  const router = useRouter();

  const {
    roadmapInstance,
    stageInstances,
    phaseTemplates,
    stageTemplates,
    currentStageId,
  } = useAppStore();

  const { loadActiveRoadmap } = useRoadmap();

  const [loading, setLoading] = useState(true);

  // ------------------------------------------------------------------
  // Load data on mount
  // ------------------------------------------------------------------
  useEffect(() => {
    let cancelled = false;

    async function init() {
      try {
        await loadActiveRoadmap();
      } catch (err) {
        console.error('Failed to load roadmap:', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    init();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ------------------------------------------------------------------
  // Helpers: map stage template id -> template, group by phase
  // ------------------------------------------------------------------
  const stageTemplateMap = new Map<string, StageTemplate>();
  for (const st of stageTemplates) {
    stageTemplateMap.set(st.id, st);
  }

  // Build phase -> stage instances mapping
  // Each StageInstance has a stage_template_id. StageTemplate has phase_template_id.
  const phasesSorted = [...phaseTemplates].sort((a, b) => a.order_index - b.order_index);

  type PhaseGroup = {
    phase: PhaseTemplate;
    stages: Array<{ instance: StageInstance; template: StageTemplate }>;
  };

  const phaseGroups: PhaseGroup[] = phasesSorted.map((phase) => {
    // Find all stage templates belonging to this phase
    const phaseStageTemplates = stageTemplates
      .filter((st) => st.phase_template_id === phase.id)
      .sort((a, b) => a.order_index - b.order_index);

    // Match stage instances to templates
    const stages = phaseStageTemplates
      .map((st) => {
        const instance = stageInstances.find((si) => si.stage_template_id === st.id);
        if (!instance) return null;
        return { instance, template: st };
      })
      .filter(Boolean) as Array<{ instance: StageInstance; template: StageTemplate }>;

    return { phase, stages };
  });

  const overallPct = roadmapInstance?.overall_completion_pct ?? 0;
  const today = new Date().toISOString().split('T')[0];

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

  if (!roadmapInstance) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: COLORS.background }}>
        <div className="text-center px-6">
          <p className="text-lg font-semibold" style={{ color: COLORS.textPrimary }}>
            No active roadmap
          </p>
          <p className="mt-1 text-sm" style={{ color: COLORS.textSecondary }}>
            Complete onboarding to start your language journey.
          </p>
        </div>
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
            HEADER
            ============================================================ */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: COLORS.textPrimary }}>
              Your Roadmap
            </h1>
            <p className="mt-0.5 text-sm" style={{ color: COLORS.textSecondary }}>
              Track your progress across all phases
            </p>
          </div>

          {/* Overall progress ring — 80px */}
          <ProgressRing
            progress={overallPct}
            size={80}
            strokeWidth={7}
            color={COLORS.primary}
            showLabel
            label="Overall"
          />
        </div>

        {/* ============================================================
            PHASES + STAGE CARDS
            ============================================================ */}
        {phaseGroups.map(({ phase, stages }) => {
          if (stages.length === 0) return null;

          return (
            <section key={phase.id} className="space-y-3">
              {/* Phase header */}
              <div
                className="rounded-2xl p-4 shadow-sm"
                style={{ backgroundColor: COLORS.surface }}
              >
                <div className="flex items-center gap-3">
                  {/* Phase number badge */}
                  <span
                    className="shrink-0 inline-flex items-center justify-center w-9 h-9 rounded-full text-sm font-bold text-white"
                    style={{ backgroundColor: COLORS.primary }}
                  >
                    {phase.phase_number}
                  </span>

                  <div className="flex-1 min-w-0">
                    <h2 className="text-base font-bold truncate" style={{ color: COLORS.textPrimary }}>
                      {phase.title}
                    </h2>

                    {/* Meta info */}
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs" style={{ color: COLORS.textTertiary }}>
                      <span>{phase.duration_weeks} weeks</span>
                      <span>{phase.target_hours}h target</span>
                    </div>
                  </div>
                </div>

                {/* Cognitive objective */}
                {phase.cognitive_objective && (
                  <p
                    className="mt-2 text-xs leading-relaxed italic"
                    style={{ color: COLORS.textSecondary }}
                  >
                    {phase.cognitive_objective}
                  </p>
                )}
              </div>

              {/* Stage cards */}
              <div className="space-y-2 pl-4">
                {stages.map(({ instance, template }) => {
                  const isActive = instance.status === 'active';
                  const isCurrent = instance.id === currentStageId;

                  return (
                    <StageCard
                      key={instance.id}
                      title={template.title}
                      description={template.description}
                      status={instance.status}
                      completionPct={instance.completion_pct}
                      weekNumber={template.week_number}
                      isRecovery={instance.is_recovery}
                      onPress={
                        isActive || instance.status === 'completed'
                          ? () => router.push(`/roadmap/${instance.id}/${today}`)
                          : undefined
                      }
                    />
                  );
                })}
              </div>
            </section>
          );
        })}

        {/* Bottom spacer for mobile nav */}
        <div className="h-4" />
      </div>
    </div>
  );
}
