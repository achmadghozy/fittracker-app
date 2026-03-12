import { create } from 'zustand';
import type { WorkoutMovement, WorkoutSession, WorkoutPlan } from '@/types/index';
import {
  dbAdd,
  dbPut,
  dbGet,
  dbGetAll,
  dbDelete,
  addToSyncQueue,
} from '@db/index';

interface WorkoutStore {
  // State
  movements: WorkoutMovement[];
  sessions: WorkoutSession[];
  plans: WorkoutPlan[];
  activePlan: WorkoutPlan | null;
  loading: boolean;
  error: string | null;

  // Actions
  loadMovements: () => Promise<void>;
  loadSessions: () => Promise<void>;
  loadPlans: () => Promise<void>;
  
  addMovement: (movement: Omit<WorkoutMovement, 'id' | 'createdAt'>) => Promise<string>;
  addSession: (session: Omit<WorkoutSession, 'id'>) => Promise<string>;
  updateSession: (id: string, session: Partial<WorkoutSession>) => Promise<void>;
  deleteSession: (id: string) => Promise<void>;
  
  createPlan: (plan: Omit<WorkoutPlan, 'id' | 'createdAt'>) => Promise<string>;
  setActivePlan: (planId: string) => Promise<void>;
  
  getSessionsByDate: (date: number) => WorkoutSession[];
  getSessionsByMovement: (movementId: string) => WorkoutSession[];
  getRecentSessions: (limit: number) => WorkoutSession[];
}

export const useWorkoutStore = create<WorkoutStore>((set, get) => ({
  movements: [],
  sessions: [],
  plans: [],
  activePlan: null,
  loading: false,
  error: null,

  loadMovements: async () => {
    set({ loading: true, error: null });
    try {
      const movements = await dbGetAll<WorkoutMovement>('workoutMovements');
      set({ movements, loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  loadSessions: async () => {
    set({ loading: true, error: null });
    try {
      const sessions = await dbGetAll<WorkoutSession>('workoutSessions');
      set({ sessions: sessions.sort((a, b) => b.date - a.date), loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  loadPlans: async () => {
    set({ loading: true, error: null });
    try {
      const plans = await dbGetAll<WorkoutPlan>('workoutPlans');
      const active = plans.find(p => p.isActive);
      set({ plans, activePlan: active || null, loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  addMovement: async (movement) => {
    try {
      const id = (await dbAdd('workoutMovements', {
        ...movement,
        id: `movement-${Date.now()}`,
        createdAt: Date.now(),
      })) as string;

      set(state => ({
        movements: [...state.movements, { ...movement, id, createdAt: Date.now() }],
      }));

      if (movement.isCustom) {
        await addToSyncQueue('CREATE', 'workoutMovements', { ...movement, id });
      }

      return id;
    } catch (error) {
      set({ error: (error as Error).message });
      throw error;
    }
  },

  addSession: async (session) => {
    try {
      const id = (await dbAdd('workoutSessions', {
        ...session,
        id: `session-${Date.now()}`,
      })) as string;

      set(state => ({
        sessions: [{ ...session, id }, ...state.sessions],
      }));

      await addToSyncQueue('CREATE', 'workoutSessions', { ...session, id });
      return id;
    } catch (error) {
      set({ error: (error as Error).message });
      throw error;
    }
  },

  updateSession: async (id, updates) => {
    try {
      const session = await dbGet<WorkoutSession>('workoutSessions', id);
      if (!session) throw new Error('Session not found');

      const updated = { ...session, ...updates };
      await dbPut('workoutSessions', updated);

      set(state => ({
        sessions: state.sessions.map(s => (s.id === id ? updated : s)),
      }));

      await addToSyncQueue('UPDATE', 'workoutSessions', { id, updates });
    } catch (error) {
      set({ error: (error as Error).message });
      throw error;
    }
  },

  deleteSession: async (id) => {
    try {
      await dbDelete('workoutSessions', id);
      set(state => ({
        sessions: state.sessions.filter(s => s.id !== id),
      }));

      await addToSyncQueue('DELETE', 'workoutSessions', { id });
    } catch (error) {
      set({ error: (error as Error).message });
      throw error;
    }
  },

  createPlan: async (plan) => {
    try {
      const id = (await dbAdd('workoutPlans', {
        ...plan,
        id: `plan-${Date.now()}`,
        createdAt: Date.now(),
      })) as string;

      set(state => ({
        plans: [...state.plans, { ...plan, id, createdAt: Date.now() }],
      }));

      await addToSyncQueue('CREATE', 'workoutPlans', { ...plan, id });
      return id;
    } catch (error) {
      set({ error: (error as Error).message });
      throw error;
    }
  },

  setActivePlan: async (planId) => {
    try {
      const plan = await dbGet<WorkoutPlan>('workoutPlans', planId);
      if (!plan) throw new Error('Plan not found');

      // Deactivate other plans
      get().plans.forEach(async p => {
        if (p.isActive && p.id !== planId) {
          await dbPut('workoutPlans', { ...p, isActive: false });
        }
      });

      await dbPut('workoutPlans', { ...plan, isActive: true });
      set(state => ({
        plans: state.plans.map(p => ({
          ...p,
          isActive: p.id === planId,
        })),
        activePlan: { ...plan, isActive: true },
      }));

      await addToSyncQueue('UPDATE', 'workoutPlans', { id: planId, isActive: true });
    } catch (error) {
      set({ error: (error as Error).message });
      throw error;
    }
  },

  getSessionsByDate: (date) => {
    const state = get();
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return state.sessions.filter(
      s => s.date >= startOfDay.getTime() && s.date <= endOfDay.getTime()
    );
  },

  getSessionsByMovement: (movementId) => {
    return get().sessions.filter(s => s.movementId === movementId);
  },

  getRecentSessions: (limit) => {
    return get().sessions.slice(0, limit);
  },
}));
