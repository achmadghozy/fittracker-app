import React, { useEffect, useState } from 'react';
import { useWorkoutStore } from '@stores/workoutStore';
import { useCalorieStore } from '@stores/calorieStore';
import { usePhotoStore } from '@stores/photoStore';
import { getWeekNumber, formatDate } from '@utils/dateUtils';

const Dashboard: React.FC = () => {
  const sessions = useWorkoutStore(state => state.sessions);
  const mealEntries = useCalorieStore(state => state.mealEntries);
  const photos = usePhotoStore(state => state.photos);
  const getDailySummary = useCalorieStore(state => state.getDailySummary);

  const [todayStats, setTodayStats] = useState({
    workouts: 0,
    calories: 0,
    photos: 0,
  });

  useEffect(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayTime = today.getTime();

    const todayWorkouts = sessions.filter(s => {
      const sessionDate = new Date(s.date);
      sessionDate.setHours(0, 0, 0, 0);
      return sessionDate.getTime() === todayTime;
    }).length;

    const summarySummary = getDailySummary(todayTime);
    const todayPhotos = photos.filter(p => {
      const photoDate = new Date(p.date);
      photoDate.setHours(0, 0, 0, 0);
      return photoDate.getTime() === todayTime;
    }).length;

    setTodayStats({
      workouts: todayWorkouts,
      calories: Math.round(summarySummary.totalCalories),
      photos: todayPhotos,
    });
  }, [sessions, mealEntries, photos, getDailySummary]);

  const weekNumber = getWeekNumber(new Date());
  const recentWorkouts = sessions.slice(0, 5);
  const lastPhoto = photos.length > 0 ? photos[0] : null;

  return (
    <div className="px-4 pt-6 pb-8 md:px-6 space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="section-title">🏋️ FitTracker</h1>
        <p className="text-neutral-400 text-sm font-semibold">Week {weekNumber}, {new Date().getFullYear()}</p>
      </div>

      {/* Quick Stats - Energy Bars */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Workout Energy */}
        <div className="card-primary card p-5 animate-pop">
          <div className="flex items-center justify-between mb-3">
            <span className="text-2xl">💪</span>
            <span className="text-xs font-black text-primary-400 uppercase tracking-tight">Workouts</span>
          </div>
          <div className="stat-value text-3xl mb-2">{todayStats.workouts}</div>
          <div className="energy-bar">
            <div className="energy-bar-fill" style={{ width: `${Math.min(100, todayStats.workouts * 25)}%` }}></div>
          </div>
          <p className="stat-label">Today</p>
        </div>

        {/* Calories Energy */}
        <div className="card-primary card p-5 animate-pop" style={{ animationDelay: '0.1s' }}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-2xl">🔥</span>
            <span className="text-xs font-black text-accent-400 uppercase tracking-tight">Calories</span>
          </div>
          <div className="stat-value text-2xl mb-2">{todayStats.calories}</div>
          <div className="energy-bar">
            <div className="energy-bar-fill bg-gradient-to-r from-accent-500 to-accent-600" style={{ width: `${Math.min(100, (todayStats.calories / 2500) * 100)}%` }}></div>
          </div>
          <p className="stat-label">Target: 2500</p>
        </div>

        {/* Photos Energy */}
        <div className="card-primary card p-5 animate-pop" style={{ animationDelay: '0.2s' }}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-2xl">📸</span>
            <span className="text-xs font-black text-success-400 uppercase tracking-tight">Progress</span>
          </div>
          <div className="stat-value text-3xl mb-2">{todayStats.photos}</div>
          <div className="energy-bar">
            <div className="energy-bar-fill bg-gradient-to-r from-success-500 to-success-600" style={{ width: `${todayStats.photos > 0 ? 100 : 0}%` }}></div>
          </div>
          <p className="stat-label">Logged</p>
        </div>
      </div>

      {/* Recent Workouts */}
      {recentWorkouts.length > 0 && (
        <div className="space-y-3">
          <h2 className="section-subtitle">
            <span>🔥</span> Recent Pushes
          </h2>
          <div className="space-y-2">
            {recentWorkouts.slice(0, 3).map((session, idx) => (
              <div key={session.id} className="card-hover card p-4 animate-slide-up" style={{ animationDelay: `${idx * 0.1}s` }}>
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <p className="font-bold text-white text-sm">{session.movementId}</p>
                    <p className="text-xs text-neutral-400 mt-1">
                      {session.sets.length} sets × {session.sets.map(s => s.reps).join(', ')} reps
                    </p>
                  </div>
                  <span className="badge text-xs bg-primary-600 text-white whitespace-nowrap ml-2">
                    {formatDate(session.date).split(',')[0]}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Latest Photo */}
      {lastPhoto && (
        <div className="space-y-3">
          <h2 className="section-subtitle">
            <span>📸</span> Latest Progress
          </h2>
          <div className="card overflow-hidden animate-pop">
            <div className="bg-neutral-700 w-full aspect-square overflow-hidden">
              <img
                src={lastPhoto.imageData}
                alt="Latest progress"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
              />
            </div>
            <div className="p-4 bg-neutral-800">
              <p className="text-xs text-neutral-400 font-semibold">{formatDate(lastPhoto.date)}</p>
              {lastPhoto.notes && <p className="text-white text-sm mt-2 font-medium">{lastPhoto.notes}</p>}
            </div>
          </div>
        </div>
      )}

      {/* Features Overview */}
      <div className="space-y-3">
        <h2 className="section-subtitle">
          <span>⚡</span> Features
        </h2>
        <div className="card p-5 space-y-3">
          <div className="flex items-center gap-3">
            <span className="text-lg">✅</span>
            <span className="text-sm text-neutral-300">Log daily workouts with progressive overload</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-lg">✅</span>
            <span className="text-sm text-neutral-300">Track caloric intake & macros</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-lg">✅</span>
            <span className="text-sm text-neutral-300">Monitor visual transformation</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-lg">✅</span>
            <span className="text-sm text-neutral-300">Build custom workout plans</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

