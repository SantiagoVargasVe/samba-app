'use client';

import { useCallback } from 'react';
import { useAppStore } from '../store/useAppStore';
import * as api from '../api/roadmap';
import {
  buildDayProgress,
  calculateStageCompletion,
  calculateRoadmapCompletion,
  calculateCategoryScores,
  calculateStreak,
} from '../lib/progress';
import { evaluateRules, EvaluationContext } from '../lib/rules-engine';
import { TaskCategory } from '../types';

export function useRoadmap() {
  const store = useAppStore();

  const loadTemplates = useCallback(async (roadmapTemplateId: string) => {
    const [phases, stages] = await Promise.all([
      api.fetchPhaseTemplates(roadmapTemplateId),
      api.fetchAllStageTemplates(roadmapTemplateId),
    ]);
    store.setPhaseTemplates(phases);
    store.setStageTemplates(stages);

    const taskTemplatePromises = stages.map((s) => api.fetchTaskTemplates(s.id));
    const taskTemplateArrays = await Promise.all(taskTemplatePromises);
    const allTemplates = taskTemplateArrays.flat();
    store.setTaskTemplates(allTemplates);
  }, []);

  const loadActiveRoadmap = useCallback(async () => {
    const { userId } = useAppStore.getState();
    if (!userId) return;

    const roadmap = await api.fetchActiveRoadmap(userId);
    if (!roadmap) return;

    store.setRoadmapInstance(roadmap);
    await loadTemplates(roadmap.roadmap_template_id);

    const stages = await api.fetchStageInstances(roadmap.id);
    store.setStageInstances(stages);

    const activeStage = stages.find((s) => s.status === 'active');
    if (activeStage) {
      store.setCurrentStageId(activeStage.id);
      const tasks = await api.fetchTaskInstancesForStage(activeStage.id);
      store.setCurrentStageTasks(tasks);
    }
  }, []);

  const loadTodayTasks = useCallback(async () => {
    const { roadmapInstance, taskTemplateMap } = useAppStore.getState();
    if (!roadmapInstance) return;
    const today = new Date().toISOString().split('T')[0];
    const tasks = await api.fetchTaskInstancesForDate(roadmapInstance.id, today);
    store.setTodayTasks(tasks);

    const taskCatMap = new Map<string, TaskCategory>();
    for (const t of tasks) {
      const template = taskTemplateMap.get(t.task_template_id);
      if (template) taskCatMap.set(t.task_template_id, template.category as TaskCategory);
    }
    const progress = buildDayProgress(today, tasks, taskCatMap);
    store.setTodayProgress(progress);
  }, []);

  const logMinutes = useCallback(async (taskId: string, minutes: number, markDone: boolean) => {
    store.updateTaskInStore(taskId, {
      logged_minutes: minutes,
      ...(markDone ? { status: 'done', completed_at: new Date().toISOString() } : {}),
    });

    try {
      await api.logTaskMinutes(taskId, minutes, markDone);

      if (store.userId) {
        api.trackEvent(store.userId, 'minutes_logged', { task_id: taskId, minutes });
        if (markDone) {
          api.trackEvent(store.userId, 'task_completed', { task_id: taskId });
        }
      }
    } catch {
      store.addPendingSync({
        table: 'task_instances',
        operation: 'update',
        record_id: taskId,
        data: {
          logged_minutes: minutes,
          ...(markDone ? { status: 'done', completed_at: new Date().toISOString() } : {}),
        },
      });
    }

    await loadTodayTasks();
    await checkAdaptiveRules();
  }, [store.userId]);

  const checkAdaptiveRules = useCallback(async () => {
    if (!store.currentStageTasks.length) return;

    const taskCatMap = new Map<string, TaskCategory>();
    for (const t of store.currentStageTasks) {
      const template = store.taskTemplateMap.get(t.task_template_id);
      if (template) taskCatMap.set(t.task_template_id, template.category as TaskCategory);
    }

    const categoryScores = calculateCategoryScores(store.currentStageTasks, taskCatMap);

    const ctx: EvaluationContext = {
      recentDays: store.recentDayProgresses,
      currentStageTaskInstances: store.currentStageTasks,
      categoryScores,
    };

    const triggered = evaluateRules(store.rulesConfig, ctx);

    for (const { action } of triggered) {
      switch (action.type) {
        case 'unlock_next_stage': {
          const currentIdx = store.stageInstances.findIndex(
            (s) => s.id === store.currentStageId
          );
          if (currentIdx >= 0 && currentIdx < store.stageInstances.length - 1) {
            const nextStage = store.stageInstances[currentIdx + 1];
            if (nextStage.status === 'locked') {
              await api.updateStageInstance(nextStage.id, {
                status: 'active',
                start_date: new Date().toISOString().split('T')[0],
              });
              if (store.userId) {
                api.trackEvent(store.userId, 'stage_unlocked', {
                  stage_id: nextStage.id,
                  reason: 'early_unlock',
                });
              }
            }
          }
          break;
        }
        case 'trigger_recovery_week': {
          if (store.userId) {
            api.trackEvent(store.userId, 'recovery_triggered', {
              stage_id: store.currentStageId,
            });
          }
          break;
        }
        case 'add_challenge_tasks': {
          if (store.userId) {
            api.trackEvent(store.userId, 'challenge_added', {
              stage_id: store.currentStageId,
            });
          }
          break;
        }
      }
    }
  }, [store.currentStageTasks, store.recentDayProgresses, store.currentStageId]);

  const initializeRoadmap = useCallback(async (
    roadmapTemplateId: string,
    startDate: string,
    dailyCommitment: number
  ) => {
    if (!store.userId) throw new Error('Not authenticated');

    const result = await api.initializeUserRoadmap(
      store.userId,
      roadmapTemplateId,
      startDate,
      dailyCommitment
    );

    store.setRoadmapInstance(result.roadmapInstance);
    store.setStageInstances(result.stageInstances);

    await loadTemplates(roadmapTemplateId);
    await loadTodayTasks();

    return result;
  }, [store.userId]);

  return {
    loadTemplates,
    loadActiveRoadmap,
    loadTodayTasks,
    logMinutes,
    checkAdaptiveRules,
    initializeRoadmap,
  };
}
