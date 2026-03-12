import { create } from 'zustand';
import type { AppPreferences } from '@/types/index';
import { dbPut, dbGet, addToSyncQueue } from '@db/index';

const DEFAULT_PREFERENCES: AppPreferences = {
  weightUnit: 'kg',
  theme: 'system',
  notificationsEnabled: true,
  startDay: 'monday',
  language: 'en',
};

const PREFS_KEY = 'app-preferences';

interface PreferencesStore {
  preferences: AppPreferences;
  loading: boolean;

  loadPreferences: () => Promise<void>;
  updatePreferences: (updates: Partial<AppPreferences>) => Promise<void>;
  resetPreferences: () => Promise<void>;
}

export const usePreferencesStore = create<PreferencesStore>((set) => ({
  preferences: DEFAULT_PREFERENCES,
  loading: false,

  loadPreferences: async () => {
    set({ loading: true });
    try {
      const saved = await dbGet<AppPreferences>('appPreferences', PREFS_KEY);
      set({ preferences: saved || DEFAULT_PREFERENCES, loading: false });
    } catch {
      set({ preferences: DEFAULT_PREFERENCES, loading: false });
    }
  },

  updatePreferences: async (updates) => {
    try {
      const current = (await dbGet<AppPreferences>('appPreferences', PREFS_KEY)) || DEFAULT_PREFERENCES;
      const updated = { ...current, ...updates, key: PREFS_KEY };

      await dbPut('appPreferences', updated);
      set({ preferences: updated });

      await addToSyncQueue('UPDATE', 'appPreferences', updated);
    } catch (error) {
      console.error('Failed to update preferences:', error);
      throw error;
    }
  },

  resetPreferences: async () => {
    try {
      await dbPut('appPreferences', { ...DEFAULT_PREFERENCES, key: PREFS_KEY });
      set({ preferences: DEFAULT_PREFERENCES });

      await addToSyncQueue('UPDATE', 'appPreferences', DEFAULT_PREFERENCES);
    } catch (error) {
      console.error('Failed to reset preferences:', error);
      throw error;
    }
  },
}));
