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
    <div className="px-4 pt-6 pb-32">
      <h1 className="section-title">Settings</h1>

      {/* App Preferences */}
      <div className="mb-8">
        <h3 className="section-subtitle">Preferences</h3>
        
        <div className="card p-4 space-y-6">
          {/* Weight Unit */}
          <div>
            <p className="font-medium text-gray-900 mb-3">Weight Unit</p>
            <div className="flex gap-3">
              {(['kg', 'lbs'] as const).map(unit => (
                <button
                  key={unit}
                  onClick={() => handleWeightUnitChange(unit)}
                  className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                    preferences.weightUnit === unit
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-200 text-gray-900 hover:bg-gray-300'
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
            <p className="font-medium text-gray-900 mb-3">Theme</p>
            <div className="flex gap-3">
              {(['light', 'dark', 'system'] as const).map(theme => (
                <button
                  key={theme}
                  onClick={() => handleThemeChange(theme)}
                  className={`flex-1 py-2 px-3 rounded-lg font-medium text-sm transition-colors ${
                    preferences.theme === theme
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-200 text-gray-900 hover:bg-gray-300'
                  }`}
                >
                  {theme === 'light' ? '☀️' : theme === 'dark' ? '🌙' : '⚙️'}
                  <span className="block text-xs capitalize">{theme}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="divider"></div>

          {/* Notifications */}
          <div>
            <div className="flex justify-between items-center">
              <p className="font-medium text-gray-900">Notifications</p>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={preferences.notificationsEnabled}
                  onChange={e => handleNotificationsChange(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
              </label>
            </div>
          </div>

          <div className="divider"></div>

          {/* Start Day */}
          <div>
            <p className="font-medium text-gray-900 mb-3">Week Starts On</p>
            <select
              value={preferences.startDay}
              onChange={e => updatePreferences({ startDay: e.target.value as 'monday' | 'sunday' })}
              className="input"
            >
              <option value="monday">Monday</option>
              <option value="sunday">Sunday</option>
            </select>
          </div>

          <div className="divider"></div>

          {/* Language */}
          <div>
            <p className="font-medium text-gray-900 mb-3">Language</p>
            <select
              value={preferences.language}
              onChange={e => updatePreferences({ language: e.target.value })}
              className="input"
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
      <div className="mb-8">
        <h3 className="section-subtitle">Data Summary</h3>
        
        <div className="grid grid-cols-3 gap-3">
          <div className="card p-4 text-center">
            <div className="text-3xl font-bold text-primary-600">{workoutSessions.length}</div>
            <div className="text-xs text-gray-600 mt-1">Workouts</div>
          </div>
          
          <div className="card p-4 text-center">
            <div className="text-3xl font-bold text-success-600">{mealEntries.length}</div>
            <div className="text-xs text-gray-600 mt-1">Meals</div>
          </div>
          
          <div className="card p-4 text-center">
            <div className="text-3xl font-bold text-warning-600">{photos.length}</div>
            <div className="text-xs text-gray-600 mt-1">Photos</div>
          </div>
        </div>
      </div>

      {/* Data Management */}
      <div className="mb-8">
        <h3 className="section-subtitle">Data Management</h3>
        
        <div className="card p-4 space-y-3">
          <div className="text-sm text-gray-600">
            <p className="mb-2">💾 Your data is stored locally on this device using IndexedDB.</p>
            <p className="mb-2">🔐 When paid features become available, you'll have the option to sync with our servers.</p>
            <p>📱 Data persists across app sessions and browser updates.</p>
          </div>

          <div className="divider"></div>

          <button
            onClick={() => resetPreferences()}
            className="btn-secondary w-full"
          >
            Reset Preferences
          </button>
        </div>
      </div>

      {/* About */}
      <div className="mb-8">
        <h3 className="section-subtitle">About</h3>
        
        <div className="card p-4 space-y-3 text-center">
          <h4 className="font-bold text-xl text-primary-600">FitTracker</h4>
          <p className="text-sm text-gray-600">Progressive Web App for Fitness Progression</p>
          <p className="text-xs text-gray-500">Version 1.0.0</p>
          
          <div className="divider"></div>

          <p className="text-xs text-gray-600">
            ✨ Features: Gym Progression • Calorie Tracking • Progress Photos • Workout Plans
          </p>

          <p className="text-xs text-gray-500 mt-4">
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
