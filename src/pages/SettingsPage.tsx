import React from 'react';
import { usePreferencesStore } from '@stores/preferencesStore';
import { useWorkoutStore } from '@stores/workoutStore';
import { useCalorieStore } from '@stores/calorieStore';
import { usePhotoStore } from '@stores/photoStore';

const SettingsPage: React.FC = () => {
  const preferences = usePreferencesStore(state => state.preferences);
  const updatePreferences = usePreferencesStore(state => state.updatePreferences);
  const resetPreferences = usePreferencesStore(state => state.resetPreferences);

  const workoutLoading = useWorkoutStore(state => state.loading);
  const calorieLoading = useCalorieStore(state => state.loading);
  const photoLoading = usePhotoStore(state => state.loading);

  const workoutSessions = useWorkoutStore(state => state.sessions);
  const mealEntries = useCalorieStore(state => state.mealEntries);
  const photos = usePhotoStore(state => state.photos);

  const handleWeightUnitChange = (unit: 'kg' | 'lbs') => {
    updatePreferences({ weightUnit: unit });
  };

  const handleThemeChange = (theme: 'light' | 'dark' | 'system') => {
    updatePreferences({ theme });
    
    // Apply theme
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else if (theme === 'light') {
      document.documentElement.classList.remove('dark');
    } else {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (prefersDark) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }
  };

  const handleNotificationsChange = (enabled: boolean) => {
    updatePreferences({ notificationsEnabled: enabled });
    
    if (enabled && 'Notification' in window && Notification.permission === 'denied') {
      alert('Please enable notifications in your browser settings');
    }
  };

  return (
    <div className="px-4 md:px-6 pt-6 pb-8 space-y-6">
      <h1 className="section-title">⚙️ Settings</h1>

      {/* App Preferences */}
      <div className="space-y-3">
        <h3 className="section-subtitle">
          <span>🎨</span> Preferences
        </h3>
        
        <div className="card-primary card p-5 space-y-5">
          {/* Weight Unit */}
          <div>
            <p className="font-bold text-white text-sm mb-3">Weight Unit</p>
            <div className="flex gap-2">
              {(['kg', 'lbs'] as const).map(unit => (
                <button
                  key={unit}
                  onClick={() => handleWeightUnitChange(unit)}
                  className={`flex-1 py-2 px-4 rounded-lg font-black uppercase text-xs tracking-tight transition-all ${
                    preferences.weightUnit === unit
                      ? 'bg-primary-600 text-white shadow-glow'
                      : 'bg-neutral-800 text-neutral-400 hover:bg-neutral-700'
                  }`}
                >
                  {unit.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <div className="divider"></div>

          {/* Theme */}
          <div>
            <p className="font-bold text-white text-sm mb-3">Theme</p>
            <div className="flex gap-2">
              {(['light', 'dark', 'system'] as const).map(theme => (
                <button
                  key={theme}
                  onClick={() => handleThemeChange(theme)}
                  className={`flex-1 py-2 px-3 rounded-lg font-black text-sm transition-all ${
                    preferences.theme === theme
                      ? 'bg-primary-600 text-white shadow-glow'
                      : 'bg-neutral-800 text-neutral-400 hover:bg-neutral-700'
                  }`}
                >
                  {theme === 'light' ? '☀️' : theme === 'dark' ? '🌙' : '⚙️'}
                </button>
              ))}
            </div>
          </div>

          <div className="divider"></div>

          {/* Notifications */}
          <div className="flex justify-between items-center">
            <p className="font-bold text-white text-sm">Notifications</p>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={preferences.notificationsEnabled}
                onChange={e => handleNotificationsChange(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-neutral-700 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
            </label>
          </div>

          <div className="divider"></div>

          {/* Start Day */}
          <div>
            <p className="font-bold text-white text-sm mb-3">Week Starts On</p>
            <select
              value={preferences.startDay}
              onChange={e => updatePreferences({ startDay: e.target.value as 'monday' | 'sunday' })}
              className="input bg-neutral-800 text-white border-primary-500"
            >
              <option value="monday">Monday</option>
              <option value="sunday">Sunday</option>
            </select>
          </div>

          <div className="divider"></div>

          {/* Language */}
          <div>
            <p className="font-bold text-white text-sm mb-3">Language</p>
            <select
              value={preferences.language}
              onChange={e => updatePreferences({ language: e.target.value })}
              className="input bg-neutral-800 text-white border-primary-500"
            >
              <option value="en">English</option>
              <option value="es">Español</option>
              <option value="fr">Français</option>
              <option value="de">Deutsch</option>
              <option value="ja">日本語</option>
            </select>
          </div>
        </div>
      </div>

      {/* Data Statistics */}
      <div className="space-y-3">
        <h3 className="section-subtitle">
          <span>📊</span> Data Summary
        </h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="card-primary card p-4 text-center animate-pop">
            <div className="text-4xl font-black text-primary-400">{workoutSessions.length}</div>
            <div className="text-xs text-primary-300 mt-1 font-black uppercase tracking-tight">Workouts</div>
          </div>
          
          <div className="card-primary card p-4 text-center animate-pop" style={{ animationDelay: '0.1s' }}>
            <div className="text-4xl font-black text-success-400">{mealEntries.length}</div>
            <div className="text-xs text-success-300 mt-1 font-black uppercase tracking-tight">Meals</div>
          </div>
          
          <div className="card-primary card p-4 text-center animate-pop" style={{ animationDelay: '0.2s' }}>
            <div className="text-4xl font-black text-accent-400">{photos.length}</div>
            <div className="text-xs text-accent-300 mt-1 font-black uppercase tracking-tight">Photos</div>
          </div>
        </div>
      </div>

      {/* Data Management */}
      <div className="space-y-3">
        <h3 className="section-subtitle">
          <span>💾</span> Data Management
        </h3>
        
        <div className="card-primary card p-5 space-y-4">
          <div className="text-sm text-neutral-300 space-y-2">
            <p className="font-semibold">✅ Local Storage</p>
            <p className="text-xs text-neutral-400">Data is stored locally on your device using IndexedDB</p>
            <p className="text-xs text-neutral-400 pt-2">🔐 & nbsp; When paid features are available, you can opt to sync with our servers</p>
            <p className="text-xs text-neutral-400 pt-2">📱 & nbsp; Data persists across browser updates and sessions</p>
          </div>

          <div className="divider"></div>

          <button
            onClick={() => resetPreferences()}
            className="btn-secondary w-full font-black uppercase tracking-tight"
          >
            Reset Preferences
          </button>
        </div>
      </div>

      {/* About */}
      <div className="space-y-3">
        <h3 className="section-subtitle">
          <span>ℹ️</span> About
        </h3>
        
        <div className="card-accent card p-5 space-y-3 text-center">
          <h4 className="font-black text-2xl text-primary-400">💪 FitTracker</h4>
          <p className="text-sm text-neutral-300 font-semibold">Progressive Web App for Fitness Progression</p>
          <p className="text-xs text-neutral-400 font-bold">Version 1.0.0</p>
          
          <div className="divider"></div>

          <p className="text-xs text-neutral-300 font-semibold">
            🏋️ Gym Progression • 🔥 Calorie Tracking • 📸 Progress Photos • 📋 Workout Plans
          </p>

          <p className="text-xs text-neutral-500 mt-3">
            Made with ❤️ for fitness enthusiasts • © 2025
          </p>
        </div>
      </div>

      {/* Loading States */}
      {(workoutLoading || calorieLoading || photoLoading) && (
        <div className="fixed inset-0 bg-black/20 flex items-center justify-center pointer-events-none">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
      )}
    </div>
  );
};

export default SettingsPage;
