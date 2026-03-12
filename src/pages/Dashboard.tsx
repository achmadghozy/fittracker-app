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
    <div className="px-4 pt-6 pb-32">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">FitTracker</h1>
        <p className="text-gray-600 mt-1">Week {weekNumber}, {new Date().getFullYear()}</p>
      </div>

      {/* Quick Stats Cards */}
      <div className="grid grid-cols-3 gap-3 mb-8">
        <div className="card p-4">
          <div className="text-gray-600 text-xs font-medium mb-1">Workouts</div>
          <div className="text-2xl font-bold text-primary-600">{todayStats.workouts}</div>
          <div className="text-xs text-gray-500 mt-1">Today</div>
        </div>
        
        <div className="card p-4">
          <div className="text-gray-600 text-xs font-medium mb-1">Calories</div>
          <div className="text-2xl font-bold text-success-600">{todayStats.calories}</div>
          <div className="text-xs text-gray-500 mt-1">Today</div>
        </div>

        <div className="card p-4">
          <div className="text-gray-600 text-xs font-medium mb-1">Photos</div>
          <div className="text-2xl font-bold text-warning-600">{todayStats.photos}</div>
          <div className="text-xs text-gray-500 mt-1">Today</div>
        </div>
      </div>

      {/* Recent Workouts */}
      <div className="mb-8">
        <h2 className="section-subtitle">Recent Workouts</h2>
        {recentWorkouts.length > 0 ? (
          <div className="space-y-3">
            {recentWorkouts.map(session => (
              <div key={session.id} className="card p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-medium text-gray-900">{session.movementId}</p>
                    <p className="text-sm text-gray-600">{session.sets.length} sets</p>
                  </div>
                  <span className="text-xs bg-primary-100 text-primary-800 px-2 py-1 rounded">
                    {formatDate(session.date)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="card p-8 text-center">
            <p className="text-gray-600">No recent workouts</p>
          </div>
        )}
      </div>

      {/* Latest Photo */}
      {lastPhoto && (
        <div className="mb-8">
          <h2 className="section-subtitle">Latest Progress Photo</h2>
          <div className="card overflow-hidden">
            <div className="bg-gray-200 w-full h-80">
              <img
                src={lastPhoto.imageData}
                alt="Latest progress"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-4">
              <p className="text-sm text-gray-600">{formatDate(lastPhoto.date)}</p>
              {lastPhoto.notes && <p className="text-gray-800 mt-2">{lastPhoto.notes}</p>}
            </div>
          </div>
        </div>
      )}

      {/* App Features Overview */}
      <div className="mb-8">
        <h2 className="section-subtitle">Features</h2>
        <div className="space-y-2">
          <p className="text-sm text-gray-600">✅ Track daily workouts with progressive overload</p>
          <p className="text-sm text-gray-600">✅ Monitor caloric intake and macros</p>
          <p className="text-sm text-gray-600">✅ Log visual progress with photos</p>
          <p className="text-sm text-gray-600">✅ Predefined workout plans</p>
          <p className="text-sm text-gray-600">✅ Custom workout creation</p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
