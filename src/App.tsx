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
      <div className="flex items-center justify-center h-screen bg-gradient-sporty">
        <div className="text-center">
          <div className="animate-spin rounded-full h-20 w-20 border-4 border-white/20 border-t-white mx-auto mb-6"></div>
          <h1 className="text-4xl md:text-5xl font-black text-white mb-2">FitTracker</h1>
          <p className="text-white/80 mt-2 font-semibold">Unlocking your potential...</p>
          <div className="flex gap-1 justify-center mt-4">
            <div className="h-1 w-1 rounded-full bg-white/60 animate-pulse"></div>
            <div className="h-1 w-1 rounded-full bg-white/60 animate-pulse animation-delay-100"></div>
            <div className="h-1 w-1 rounded-full bg-white/60 animate-pulse animation-delay-200"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <main className="flex flex-col h-screen w-screen bg-gradient-to-br from-neutral-900 to-neutral-950 overflow-hidden">
      <div className="flex-1 overflow-y-auto pb-28 md:pb-20 scrollbar-thin scrollbar-track-neutral-900 scrollbar-thumb-primary-600">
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
