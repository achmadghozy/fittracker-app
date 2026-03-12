import { useEffect, useState } from 'react';
import { useWorkoutStore } from '@stores/workoutStore';
import { useCalorieStore } from '@stores/calorieStore';
import { usePhotoStore } from '@stores/photoStore';
import { usePreferencesStore } from '@stores/preferencesStore';
import { initDB } from '@db/index';
import Navigation from '@components/Navigation';
import Dashboard from '@pages/Dashboard';
import WorkoutPage from '@pages/WorkoutPage';
import CaloriePage from '@pages/CaloriePage';
import PhotoPage from '@pages/PhotoPage';
import SettingsPage from '@pages/SettingsPage';
import './index.css';

type Page = 'dashboard' | 'workout' | 'calorie' | 'photo' | 'settings';

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [isLoading, setIsLoading] = useState(true);

  // Load all stores
  const loadWorkout = useWorkoutStore(state => state.loadMovements);
  const loadWorkoutSessions = useWorkoutStore(state => state.loadSessions);
  const loadWorkoutPlans = useWorkoutStore(state => state.loadPlans);
  
  const loadMeals = useCalorieStore(state => state.loadMeals);
  const loadMealEntries = useCalorieStore(state => state.loadMealEntries);
  const loadMealPlans = useCalorieStore(state => state.loadMealPlans);
  
  const loadPhotos = usePhotoStore(state => state.loadPhotos);
  
  const loadPreferences = usePreferencesStore(state => state.loadPreferences);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Initialize IndexedDB
        await initDB();

        // Load all data in parallel
        await Promise.all([
          loadWorkout(),
          loadWorkoutSessions(),
          loadWorkoutPlans(),
          loadMeals(),
          loadMealEntries(),
          loadMealPlans(),
          loadPhotos(),
          loadPreferences(),
        ]);

        // Register Service Worker for PWA
        if ('serviceWorker' in navigator) {
          navigator.serviceWorker.register('/sw.js').catch(err => {
            console.log('Service Worker registration failed:', err);
          });
        }

        setIsLoading(false);
      } catch (error) {
        console.error('App initialization failed:', error);
        setIsLoading(false);
      }
    };

    initializeApp();
  }, [
    loadWorkout,
    loadWorkoutSessions,
    loadWorkoutPlans,
    loadMeals,
    loadMealEntries,
    loadMealPlans,
    loadPhotos,
    loadPreferences,
  ]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-primary-600 to-primary-800">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white mx-auto mb-4"></div>
          <h1 className="text-3xl font-bold text-white">FitTracker</h1>
          <p className="text-primary-100 mt-2">Loading your fitness data...</p>
        </div>
      </div>
    );
  }

  return (
    <main className="flex flex-col h-screen bg-gray-50">
      <div className="flex-1 overflow-y-auto pb-20">
        {currentPage === 'dashboard' && <Dashboard />}
        {currentPage === 'workout' && <WorkoutPage />}
        {currentPage === 'calorie' && <CaloriePage />}
        {currentPage === 'photo' && <PhotoPage />}
        {currentPage === 'settings' && <SettingsPage />}
      </div>

      <Navigation currentPage={currentPage} onNavigate={setCurrentPage} />
    </main>
  );
}

export default App;
