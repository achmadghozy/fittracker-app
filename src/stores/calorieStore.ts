import { create } from 'zustand';
import type { Meal, MealEntry, MealPlan, DailyCalorieSummary, WeeklyCalorieSummary, Macros } from '@/types/index';
import {
  dbAdd,
  dbPut,
  dbGet,
  dbGetAll,
  dbDelete,
  addToSyncQueue,
} from '@db/index';

interface CalorieStore {
  // State
  meals: Meal[];
  mealEntries: MealEntry[];
  mealPlans: MealPlan[];
  loading: boolean;
  error: string | null;

  // Actions
  loadMeals: () => Promise<void>;
  loadMealEntries: () => Promise<void>;
  loadMealPlans: () => Promise<void>;

  addMeal: (meal: Omit<Meal, 'id' | 'createdAt'>) => Promise<string>;
  addMealEntry: (entry: Omit<MealEntry, 'id'>) => Promise<string>;
  updateMealEntry: (id: string, entry: Partial<MealEntry>) => Promise<void>;
  deleteMealEntry: (id: string) => Promise<void>;

  createMealPlan: (plan: Omit<MealPlan, 'id' | 'createdAt'>) => Promise<string>;
  deleteMealPlan: (id: string) => Promise<void>;

  // Queries
  getDailySummary: (date: number) => DailyCalorieSummary;
  getWeeklySummary: (year: number, weekNumber: number) => WeeklyCalorieSummary;
  getMealEntriesByDate: (date: number) => MealEntry[];
  getRemainingCalories: (date: number, dailyTarget: number) => number;
}

export const useCalorieStore = create<CalorieStore>((set, get) => ({
  meals: [],
  mealEntries: [],
  mealPlans: [],
  loading: false,
  error: null,

  loadMeals: async () => {
    set({ loading: true, error: null });
    try {
      const meals = await dbGetAll<Meal>('meals');
      set({ meals, loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  loadMealEntries: async () => {
    set({ loading: true, error: null });
    try {
      const entries = await dbGetAll<MealEntry>('mealEntries');
      set({ mealEntries: entries.sort((a, b) => b.date - a.date), loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  loadMealPlans: async () => {
    set({ loading: true, error: null });
    try {
      const plans = await dbGetAll<MealPlan>('mealPlans');
      set({ mealPlans: plans, loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  addMeal: async (meal) => {
    try {
      const id = (await dbAdd('meals', {
        ...meal,
        id: `meal-${Date.now()}`,
        createdAt: Date.now(),
      })) as string;

      set(state => ({
        meals: [...state.meals, { ...meal, id, createdAt: Date.now() }],
      }));

      if (meal.isCustom) {
        await addToSyncQueue('CREATE', 'meals', { ...meal, id });
      }

      return id;
    } catch (error) {
      set({ error: (error as Error).message });
      throw error;
    }
  },

  addMealEntry: async (entry) => {
    try {
      const id = (await dbAdd('mealEntries', {
        ...entry,
        id: `entry-${Date.now()}`,
      })) as string;

      set(state => ({
        mealEntries: [{ ...entry, id }, ...state.mealEntries],
      }));

      await addToSyncQueue('CREATE', 'mealEntries', { ...entry, id });
      return id;
    } catch (error) {
      set({ error: (error as Error).message });
      throw error;
    }
  },

  updateMealEntry: async (id, updates) => {
    try {
      const entry = await dbGet<MealEntry>('mealEntries', id);
      if (!entry) throw new Error('Meal entry not found');

      const updated = { ...entry, ...updates };
      await dbPut('mealEntries', updated);

      set(state => ({
        mealEntries: state.mealEntries.map(e => (e.id === id ? updated : e)),
      }));

      await addToSyncQueue('UPDATE', 'mealEntries', { id, updates });
    } catch (error) {
      set({ error: (error as Error).message });
      throw error;
    }
  },

  deleteMealEntry: async (id) => {
    try {
      await dbDelete('mealEntries', id);
      set(state => ({
        mealEntries: state.mealEntries.filter(e => e.id !== id),
      }));

      await addToSyncQueue('DELETE', 'mealEntries', { id });
    } catch (error) {
      set({ error: (error as Error).message });
      throw error;
    }
  },

  createMealPlan: async (plan) => {
    try {
      const id = (await dbAdd('mealPlans', {
        ...plan,
        id: `plan-${Date.now()}`,
        createdAt: Date.now(),
      })) as string;

      set(state => ({
        mealPlans: [...state.mealPlans, { ...plan, id, createdAt: Date.now() }],
      }));

      await addToSyncQueue('CREATE', 'mealPlans', { ...plan, id });
      return id;
    } catch (error) {
      set({ error: (error as Error).message });
      throw error;
    }
  },

  deleteMealPlan: async (id) => {
    try {
      await dbDelete('mealPlans', id);
      set(state => ({
        mealPlans: state.mealPlans.filter(p => p.id !== id),
      }));

      await addToSyncQueue('DELETE', 'mealPlans', { id });
    } catch (error) {
      set({ error: (error as Error).message });
      throw error;
    }
  },

  getDailySummary: (date) => {
    const state = get();
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const dayEntries = state.mealEntries.filter(
      e => e.date >= startOfDay.getTime() && e.date <= endOfDay.getTime()
    );

    let totalCalories = 0;
    const totalMacros: Macros = {
      protein: 0,
      carbs: 0,
      fat: 0,
      fiber: 0,
      salt: 0,
    };

    dayEntries.forEach(entry => {
      const meal = state.meals.find(m => m.id === entry.mealId);
      if (meal) {
        totalCalories += meal.calories * entry.quantity;
        totalMacros.protein += (meal.macros.protein || 0) * entry.quantity;
        totalMacros.carbs += (meal.macros.carbs || 0) * entry.quantity;
        totalMacros.fat += (meal.macros.fat || 0) * entry.quantity;
        if (totalMacros.fiber) totalMacros.fiber += (meal.macros.fiber || 0) * entry.quantity;
        if (totalMacros.salt) totalMacros.salt += (meal.macros.salt || 0) * entry.quantity;
      }
    });

    return {
      date,
      totalCalories,
      totalMacros,
      mealEntries: dayEntries,
    };
  },

  getWeeklySummary: (year, weekNumber) => {
    const firstDay = new Date(year, 0, 1);
    const daysToMonday = (firstDay.getDay() === 1 ? 0 : (8 - firstDay.getDay()) % 7) || 1;
    const weekStart = new Date(year, 0, 1 + daysToMonday + (weekNumber - 1) * 7);
    
    weekStart.setHours(0, 0, 0, 0);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);
    weekEnd.setHours(23, 59, 59, 999);

    const days: DailyCalorieSummary[] = [];
    let totalWeekCalories = 0;
    const totalWeekMacros: Macros = {
      protein: 0,
      carbs: 0,
      fat: 0,
      fiber: 0,
      salt: 0,
    };

    for (let i = 0; i < 7; i++) {
      const currentDay = new Date(weekStart);
      currentDay.setDate(currentDay.getDate() + i);
      const summary = get().getDailySummary(currentDay.getTime());
      days.push(summary);
      
      totalWeekMacros.protein += summary.totalMacros.protein || 0;
      totalWeekMacros.carbs += summary.totalMacros.carbs || 0;
      totalWeekMacros.fat += summary.totalMacros.fat || 0;
      if (totalWeekMacros.fiber) totalWeekMacros.fiber += summary.totalMacros.fiber || 0;
      if (totalWeekMacros.salt) totalWeekMacros.salt += summary.totalMacros.salt || 0;
    }

    return {
      week: weekNumber,
      year,
      startDate: weekStart.getTime(),
      endDate: weekEnd.getTime(),
      totalCalories: totalWeekCalories,
      averageCaloriesPerDay: totalWeekCalories / 7,
      totalMacros: totalWeekMacros,
      days,
    };
  },

  getMealEntriesByDate: (date) => {
    const state = get();
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return state.mealEntries.filter(
      e => e.date >= startOfDay.getTime() && e.date <= endOfDay.getTime()
    );
  },

  getRemainingCalories: (date, dailyTarget) => {
    const summary = get().getDailySummary(date);
    return Math.max(0, dailyTarget - summary.totalCalories);
  },
}));
