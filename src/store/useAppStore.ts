import { create } from 'zustand';
import {
  UserProfile,
  RoadmapInstance,
  StageInstance,
  TaskInstance,
  TaskTemplate,
  PhaseTemplate,
  StageTemplate,
  TaskCategory,
  DayProgress,
  PendingSync,
  RulesConfig,
  VocabularyCard,
  UserDeckCard,
  SrsStats,
  ReviewCard,
} from '../types';
import { DEFAULT_RULES_CONFIG } from '../lib/rules-engine';

// ============================================================
// STORE TYPES
// ============================================================

interface AppState {
  // Auth
  userId: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  // User
  userProfile: UserProfile | null;

  // Templates (cached)
  phaseTemplates: PhaseTemplate[];
  stageTemplates: StageTemplate[];
  taskTemplates: TaskTemplate[];
  taskTemplateMap: Map<string, TaskTemplate>;

  // Active roadmap
  roadmapInstance: RoadmapInstance | null;
  stageInstances: StageInstance[];
  currentStageId: string | null;

  // Tasks
  todayTasks: TaskInstance[];
  currentStageTasks: TaskInstance[];

  // Progress
  todayProgress: DayProgress | null;
  recentDayProgresses: DayProgress[];
  streak: number;

  // Rules
  rulesConfig: RulesConfig;

  // Offline sync
  pendingSyncs: PendingSync[];
  isOnline: boolean;

  // Onboarding
  hasCompletedOnboarding: boolean;

  // SRS / Flashcards
  srsStats: SrsStats | null;
  userDeckCards: UserDeckCard[];
  dueCards: UserDeckCard[];
  libraryCards: VocabularyCard[];
  cardMap: Map<string, VocabularyCard>;
  currentReviewSession: ReviewCard[];
  reviewSessionIndex: number;
  srsMinutesToday: number;

  // Actions
  setAuth: (userId: string | null) => void;
  setUserProfile: (profile: UserProfile | null) => void;
  setPhaseTemplates: (templates: PhaseTemplate[]) => void;
  setStageTemplates: (templates: StageTemplate[]) => void;
  setTaskTemplates: (templates: TaskTemplate[]) => void;
  setRoadmapInstance: (instance: RoadmapInstance | null) => void;
  setStageInstances: (instances: StageInstance[]) => void;
  setCurrentStageId: (id: string | null) => void;
  setTodayTasks: (tasks: TaskInstance[]) => void;
  setCurrentStageTasks: (tasks: TaskInstance[]) => void;
  setTodayProgress: (progress: DayProgress | null) => void;
  setRecentDayProgresses: (progresses: DayProgress[]) => void;
  setStreak: (streak: number) => void;
  setRulesConfig: (config: RulesConfig) => void;
  setIsOnline: (online: boolean) => void;
  setHasCompletedOnboarding: (completed: boolean) => void;
  setIsLoading: (loading: boolean) => void;

  // Task actions
  updateTaskInStore: (taskId: string, updates: Partial<TaskInstance>) => void;

  // Offline sync
  addPendingSync: (sync: Omit<PendingSync, 'id' | 'created_at' | 'synced'>) => void;
  clearSyncedItems: () => void;

  // SRS actions
  setSrsStats: (stats: SrsStats | null) => void;
  setUserDeckCards: (cards: UserDeckCard[]) => void;
  setDueCards: (cards: UserDeckCard[]) => void;
  setLibraryCards: (cards: VocabularyCard[]) => void;
  setCardMap: (cards: VocabularyCard[]) => void;
  setCurrentReviewSession: (session: ReviewCard[]) => void;
  setReviewSessionIndex: (index: number) => void;
  setSrsMinutesToday: (minutes: number) => void;
  updateDeckCardInStore: (deckCardId: string, updates: Partial<UserDeckCard>) => void;
  advanceReviewSession: () => void;

  // Reset
  reset: () => void;
}

// ============================================================
// INITIAL STATE
// ============================================================

const initialState = {
  userId: null,
  isAuthenticated: false,
  isLoading: true,
  userProfile: null,
  phaseTemplates: [],
  stageTemplates: [],
  taskTemplates: [],
  taskTemplateMap: new Map<string, TaskTemplate>(),
  roadmapInstance: null,
  stageInstances: [],
  currentStageId: null,
  todayTasks: [],
  currentStageTasks: [],
  todayProgress: null,
  recentDayProgresses: [],
  streak: 0,
  rulesConfig: DEFAULT_RULES_CONFIG,
  pendingSyncs: [],
  isOnline: true,
  hasCompletedOnboarding: false,
  // SRS
  srsStats: null,
  userDeckCards: [],
  dueCards: [],
  libraryCards: [],
  cardMap: new Map<string, VocabularyCard>(),
  currentReviewSession: [],
  reviewSessionIndex: 0,
  srsMinutesToday: 0,
};

// ============================================================
// STORE
// ============================================================

export const useAppStore = create<AppState>((set, get) => ({
  ...initialState,

  setAuth: (userId) =>
    set({ userId, isAuthenticated: userId !== null }),

  setUserProfile: (profile) => set({ userProfile: profile }),

  setPhaseTemplates: (templates) => set({ phaseTemplates: templates }),

  setStageTemplates: (templates) => set({ stageTemplates: templates }),

  setTaskTemplates: (templates) => {
    const map = new Map<string, TaskTemplate>();
    templates.forEach((t) => map.set(t.id, t));
    set({ taskTemplates: templates, taskTemplateMap: map });
  },

  setRoadmapInstance: (instance) => set({ roadmapInstance: instance }),

  setStageInstances: (instances) => set({ stageInstances: instances }),

  setCurrentStageId: (id) => set({ currentStageId: id }),

  setTodayTasks: (tasks) => set({ todayTasks: tasks }),

  setCurrentStageTasks: (tasks) => set({ currentStageTasks: tasks }),

  setTodayProgress: (progress) => set({ todayProgress: progress }),

  setRecentDayProgresses: (progresses) => set({ recentDayProgresses: progresses }),

  setStreak: (streak) => set({ streak }),

  setRulesConfig: (config) => set({ rulesConfig: config }),

  setIsOnline: (online) => set({ isOnline: online }),

  setHasCompletedOnboarding: (completed) => {
    set({ hasCompletedOnboarding: completed });
    try {
      localStorage.setItem('hasCompletedOnboarding', JSON.stringify(completed));
    } catch {}
  },

  setIsLoading: (loading) => set({ isLoading: loading }),

  updateTaskInStore: (taskId, updates) => {
    set((state) => ({
      todayTasks: state.todayTasks.map((t) =>
        t.id === taskId ? { ...t, ...updates } : t
      ),
      currentStageTasks: state.currentStageTasks.map((t) =>
        t.id === taskId ? { ...t, ...updates } : t
      ),
    }));
  },

  addPendingSync: (sync) => {
    const newSync: PendingSync = {
      ...sync,
      id: `sync_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
      created_at: new Date().toISOString(),
      synced: false,
    };
    set((state) => ({
      pendingSyncs: [...state.pendingSyncs, newSync],
    }));
    try {
      const all = [...get().pendingSyncs, newSync];
      localStorage.setItem('pendingSyncs', JSON.stringify(all));
    } catch {}
  },

  clearSyncedItems: () => {
    set((state) => ({
      pendingSyncs: state.pendingSyncs.filter((s) => !s.synced),
    }));
    try {
      localStorage.setItem(
        'pendingSyncs',
        JSON.stringify(get().pendingSyncs.filter((s) => !s.synced))
      );
    } catch {}
  },

  // SRS actions
  setSrsStats: (stats) => set({ srsStats: stats }),
  setUserDeckCards: (cards) => set({ userDeckCards: cards }),
  setDueCards: (cards) => set({ dueCards: cards }),
  setLibraryCards: (cards) => set({ libraryCards: cards }),

  setCardMap: (cards) => {
    const map = new Map<string, VocabularyCard>();
    cards.forEach((c) => map.set(c.id, c));
    set({ cardMap: map });
  },

  setCurrentReviewSession: (session) => set({ currentReviewSession: session, reviewSessionIndex: 0 }),
  setReviewSessionIndex: (index) => set({ reviewSessionIndex: index }),
  setSrsMinutesToday: (minutes) => set({ srsMinutesToday: minutes }),

  updateDeckCardInStore: (deckCardId, updates) => {
    set((state) => ({
      userDeckCards: state.userDeckCards.map((c) =>
        c.id === deckCardId ? { ...c, ...updates } : c
      ),
      dueCards: state.dueCards.map((c) =>
        c.id === deckCardId ? { ...c, ...updates } : c
      ),
    }));
  },

  advanceReviewSession: () => {
    set((state) => ({
      reviewSessionIndex: state.reviewSessionIndex + 1,
    }));
  },

  reset: () => set(initialState),
}));
