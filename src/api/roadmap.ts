import { query, upsert, insert, update, rpc } from '../lib/supabase/client';
import {
  RoadmapTemplate,
  PhaseTemplate,
  StageTemplate,
  TaskTemplate,
  RoadmapInstance,
  StageInstance,
  TaskInstance,
  Evidence,
  UserProfile,
  ShareData,
} from '../types';

// ============================================================
// TEMPLATES (read-only)
// ============================================================

export async function fetchRoadmapTemplates(): Promise<RoadmapTemplate[]> {
  const { data, error } = await query<RoadmapTemplate[]>(
    'roadmap_templates',
    'select=*&order=created_at.asc'
  );
  if (error) throw error;
  return data || [];
}

export async function fetchPhaseTemplates(roadmapTemplateId: string): Promise<PhaseTemplate[]> {
  const { data, error } = await query<PhaseTemplate[]>(
    'phase_templates',
    `select=*&roadmap_template_id=eq.${roadmapTemplateId}&order=order_index.asc`
  );
  if (error) throw error;
  return data || [];
}

export async function fetchStageTemplates(phaseTemplateId: string): Promise<StageTemplate[]> {
  const { data, error } = await query<StageTemplate[]>(
    'stage_templates',
    `select=*&phase_template_id=eq.${phaseTemplateId}&order=order_index.asc`
  );
  if (error) throw error;
  return data || [];
}

export async function fetchAllStageTemplates(roadmapTemplateId: string): Promise<StageTemplate[]> {
  const phases = await fetchPhaseTemplates(roadmapTemplateId);
  const phaseIds = phases.map((p) => p.id);
  const inList = phaseIds.join(',');
  const { data, error } = await query<StageTemplate[]>(
    'stage_templates',
    `select=*&phase_template_id=in.(${inList})&order=order_index.asc`
  );
  if (error) throw error;
  return data || [];
}

export async function fetchTaskTemplates(stageTemplateId: string): Promise<TaskTemplate[]> {
  const { data, error } = await query<TaskTemplate[]>(
    'task_templates',
    `select=*&stage_template_id=eq.${stageTemplateId}&order=order_index.asc`
  );
  if (error) throw error;
  return data || [];
}

// ============================================================
// USER PROFILE
// ============================================================

export async function fetchUserProfile(userId: string): Promise<UserProfile | null> {
  const { data, error } = await query<UserProfile[]>(
    'user_profiles',
    `select=*&id=eq.${userId}`
  );
  if (error && error.code !== 'PGRST116') throw error;
  return data && data.length > 0 ? data[0] : null;
}

export async function upsertUserProfile(profile: Partial<UserProfile> & { id: string }): Promise<UserProfile> {
  const { data, error } = await upsert<UserProfile>('user_profiles', profile);
  if (error) throw error;
  return data!;
}

export async function updateShareSettings(
  userId: string,
  shareEnabled: boolean,
  shareId: string | null,
  shareFields: UserProfile['share_fields']
): Promise<void> {
  const { error } = await update(
    'user_profiles',
    `id=eq.${userId}`,
    { share_enabled: shareEnabled, share_id: shareId, share_fields: shareFields },
    { single: false }
  );
  if (error) throw error;
}

// ============================================================
// ROADMAP INSTANCES
// ============================================================

export async function createRoadmapInstance(
  userId: string,
  roadmapTemplateId: string,
  startDate: string
): Promise<RoadmapInstance> {
  const { data, error } = await insert<RoadmapInstance>('roadmap_instances', {
    user_id: userId,
    roadmap_template_id: roadmapTemplateId,
    start_date: startDate,
    current_phase: 1,
    overall_completion_pct: 0,
    category_scores: {},
    is_active: true,
  });
  if (error) throw error;
  return data!;
}

export async function fetchActiveRoadmap(userId: string): Promise<RoadmapInstance | null> {
  const { data, error } = await query<RoadmapInstance[]>(
    'roadmap_instances',
    `select=*&user_id=eq.${userId}&is_active=eq.true&order=created_at.desc&limit=1`
  );
  if (error) throw error;
  return data && data.length > 0 ? data[0] : null;
}

export async function updateRoadmapInstance(
  id: string,
  updates: Partial<RoadmapInstance>
): Promise<void> {
  const { error } = await update(
    'roadmap_instances',
    `id=eq.${id}`,
    updates,
    { single: false }
  );
  if (error) throw error;
}

// ============================================================
// STAGE INSTANCES
// ============================================================

export async function createStageInstances(
  roadmapInstanceId: string,
  stageTemplates: StageTemplate[]
): Promise<StageInstance[]> {
  const stages = stageTemplates
    .filter((st) => !st.is_recovery_variant)
    .map((st, index) => ({
      roadmap_instance_id: roadmapInstanceId,
      stage_template_id: st.id,
      status: index === 0 ? 'active' : 'locked',
      start_date: index === 0 ? new Date().toISOString().split('T')[0] : null,
      completion_pct: 0,
      is_recovery: false,
    }));

  const { data, error } = await insert<StageInstance[]>(
    'stage_instances',
    stages,
    { single: false }
  );
  if (error) throw error;
  return data || [];
}

export async function fetchStageInstances(roadmapInstanceId: string): Promise<StageInstance[]> {
  const { data, error } = await query<StageInstance[]>(
    'stage_instances',
    `select=*&roadmap_instance_id=eq.${roadmapInstanceId}&order=created_at.asc`
  );
  if (error) throw error;
  return data || [];
}

export async function updateStageInstance(
  id: string,
  updates: Partial<StageInstance>
): Promise<void> {
  const { error } = await update(
    'stage_instances',
    `id=eq.${id}`,
    updates,
    { single: false }
  );
  if (error) throw error;
}

// ============================================================
// TASK INSTANCES
// ============================================================

export async function createTaskInstancesForStage(
  stageInstanceId: string,
  taskTemplates: TaskTemplate[],
  startDate: string,
  dailyCommitment: number
): Promise<TaskInstance[]> {
  const start = new Date(startDate);
  const tasks: Array<{
    stage_instance_id: string;
    task_template_id: string;
    scheduled_date: string;
    status: string;
    target_minutes: number;
    logged_minutes: number;
  }> = [];

  const scale = dailyCommitment / 60;

  for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
    const date = new Date(start);
    date.setDate(date.getDate() + dayOffset);
    const dayOfWeek = date.getDay() === 0 ? 7 : date.getDay();
    const dateStr = date.toISOString().split('T')[0];

    for (const template of taskTemplates) {
      if (template.day_of_week === 0 && dayOfWeek <= 6) {
        tasks.push({
          stage_instance_id: stageInstanceId,
          task_template_id: template.id,
          scheduled_date: dateStr,
          status: 'todo',
          target_minutes: Math.round(template.target_minutes * scale),
          logged_minutes: 0,
        });
      } else if (template.day_of_week === dayOfWeek) {
        tasks.push({
          stage_instance_id: stageInstanceId,
          task_template_id: template.id,
          scheduled_date: dateStr,
          status: 'todo',
          target_minutes: Math.round(template.target_minutes * scale),
          logged_minutes: 0,
        });
      }
    }
  }

  if (tasks.length === 0) return [];

  const { data, error } = await insert<TaskInstance[]>(
    'task_instances',
    tasks,
    { single: false }
  );
  if (error) throw error;
  return data || [];
}

export async function fetchTaskInstancesForStage(stageInstanceId: string): Promise<TaskInstance[]> {
  const { data, error } = await query<TaskInstance[]>(
    'task_instances',
    `select=*&stage_instance_id=eq.${stageInstanceId}&order=scheduled_date.asc,created_at.asc`
  );
  if (error) throw error;
  return data || [];
}

export async function fetchTaskInstancesForDate(
  roadmapInstanceId: string,
  date: string
): Promise<TaskInstance[]> {
  const stageInstances = await fetchStageInstances(roadmapInstanceId);
  const activeStages = stageInstances.filter((s) => s.status === 'active');

  if (activeStages.length === 0) return [];

  const inList = activeStages.map((s) => s.id).join(',');
  const { data, error } = await query<TaskInstance[]>(
    'task_instances',
    `select=*&stage_instance_id=in.(${inList})&scheduled_date=eq.${date}&order=created_at.asc`
  );
  if (error) throw error;
  return data || [];
}

export async function updateTaskInstance(
  id: string,
  updates: Partial<TaskInstance>
): Promise<void> {
  const { error } = await update(
    'task_instances',
    `id=eq.${id}`,
    updates,
    { single: false }
  );
  if (error) throw error;
}

export async function logTaskMinutes(
  taskInstanceId: string,
  minutes: number,
  markDone: boolean
): Promise<void> {
  const updates: Partial<TaskInstance> = {
    logged_minutes: minutes,
  };
  if (markDone) {
    updates.status = 'done';
    updates.completed_at = new Date().toISOString();
  }
  await updateTaskInstance(taskInstanceId, updates);
}

// ============================================================
// EVIDENCE
// ============================================================

export async function addEvidence(
  taskInstanceId: string,
  type: Evidence['type'],
  content: string
): Promise<Evidence> {
  const { data, error } = await insert<Evidence>('evidence', {
    task_instance_id: taskInstanceId,
    type,
    content,
  });
  if (error) throw error;
  return data!;
}

export async function fetchEvidence(taskInstanceId: string): Promise<Evidence[]> {
  const { data, error } = await query<Evidence[]>(
    'evidence',
    `select=*&task_instance_id=eq.${taskInstanceId}&order=created_at.asc`
  );
  if (error) throw error;
  return data || [];
}

// ============================================================
// ANALYTICS
// ============================================================

export async function trackEvent(
  userId: string,
  eventType: string,
  metadata: Record<string, unknown> = {}
): Promise<void> {
  const { error } = await insert(
    'analytics_events',
    { user_id: userId, event_type: eventType, metadata },
    { single: false }
  );
  if (error) console.warn('Analytics event failed:', error);
}

// ============================================================
// SHARING / COMMUNITY
// ============================================================

export async function fetchShareData(shareId: string): Promise<ShareData | null> {
  const { data, error } = await rpc<ShareData>('get_share_data', { p_share_id: shareId });
  if (error) throw error;
  return data;
}

export interface CommunityProfile {
  user_id: string;
  display_name: string;
  overall_completion_pct: number;
  current_phase: number;
}

export async function fetchCommunityProfiles(): Promise<CommunityProfile[]> {
  const { data, error } = await rpc<CommunityProfile[]>('get_community_data');
  if (error) throw error;
  return (data as CommunityProfile[]) || [];
}

export async function fetchUserPublicData(userId: string): Promise<ShareData | null> {
  const { data, error } = await rpc<ShareData>('get_user_public_data', { p_user_id: userId });
  if (error) throw error;
  return data as ShareData | null;
}

// ============================================================
// INITIALIZATION
// ============================================================

export async function initializeUserRoadmap(
  userId: string,
  roadmapTemplateId: string,
  startDate: string,
  dailyCommitment: number
): Promise<{
  roadmapInstance: RoadmapInstance;
  stageInstances: StageInstance[];
}> {
  await update(
    'roadmap_instances',
    `user_id=eq.${userId}&is_active=eq.true`,
    { is_active: false },
    { single: false }
  );

  const roadmapInstance = await createRoadmapInstance(userId, roadmapTemplateId, startDate);
  const stageTemplates = await fetchAllStageTemplates(roadmapTemplateId);
  const stageInstances = await createStageInstances(roadmapInstance.id, stageTemplates);

  const firstActiveStage = stageInstances.find((s) => s.status === 'active');
  if (firstActiveStage) {
    const firstStageTemplateId = firstActiveStage.stage_template_id;
    const taskTemplates = await fetchTaskTemplates(firstStageTemplateId);
    await createTaskInstancesForStage(
      firstActiveStage.id,
      taskTemplates,
      startDate,
      dailyCommitment
    );
    await updateRoadmapInstance(roadmapInstance.id, {
      current_stage_id: firstActiveStage.id,
    });
  }

  return { roadmapInstance, stageInstances };
}
