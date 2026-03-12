import React, { useState } from 'react';
import { useCalorieStore } from '@stores/calorieStore';
import { formatDate, getWeekNumber } from '@utils/dateUtils';

const CaloriePage: React.FC = () => {
  const [view, setView] = useState<'daily' | 'weekly' | 'meals'>('daily');
  const [selectedDate, setSelectedDate] = useState(Date.now());
  const [showMealForm, setShowMealForm] = useState(false);

  const meals = useCalorieStore(state => state.meals);
  const getDailySummary = useCalorieStore(state => state.getDailySummary);
  const getWeeklySummary = useCalorieStore(state => state.getWeeklySummary);
  const addMeal = useCalorieStore(state => state.addMeal);
  const addMealEntry = useCalorieStore(state => state.addMealEntry);

  const [formData, setFormData] = useState({
    name: '',
    calories: '',
    protein: '',
    carbs: '',
    fat: '',
    notes: '',
  });

  const dailySummary = getDailySummary(selectedDate);
  const weekNumber = getWeekNumber(new Date());
  const weeklySummary = getWeeklySummary(new Date().getFullYear(), weekNumber);

  const handleAddMeal = async () => {
    try {
      const mealId = await addMeal({
        name: formData.name,
        calories: parseFloat(formData.calories) || 0,
        macros: {
          protein: parseFloat(formData.protein) || 0,
          carbs: parseFloat(formData.carbs) || 0,
          fat: parseFloat(formData.fat) || 0,
        },
        isCustom: true,
      });

      // Add meal entry for today
      await addMealEntry({
        mealId,
        date: Date.now(),
        quantity: 1,
        notes: formData.notes,
      });

      setFormData({ name: '', calories: '', protein: '', carbs: '', fat: '', notes: '' });
      setShowMealForm(false);
    } catch (error) {
      console.error('Failed to add meal:', error);
    }
  };

  const handleChangeDate = (offset: number) => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + offset);
    setSelectedDate(newDate.getTime());
  };

  return (
    <div className="px-4 md:px-6 pt-6 pb-8 space-y-6">
      <h1 className="section-title">🔥 Nutrition Tracker</h1>

      {/* View Tabs */}
      <div className="flex gap-2 border-b border-neutral-700">
        {(['daily', 'weekly', 'meals'] as const).map(v => (
          <button
            key={v}
            onClick={() => setView(v)}
            className={`py-3 px-4 font-bold uppercase text-xs tracking-tight border-b-2 transition-all ${
              view === v
                ? 'text-accent-400 border-accent-500 shadow-glow'
                : 'text-neutral-500 border-transparent hover:text-neutral-300'
            }`}
          >
            {v === 'daily' ? '📅 Daily' : v === 'weekly' ? '📊 Weekly' : '🥗 Meals'}
          </button>
        ))}
      </div>

      {/* Daily View */}
      {view === 'daily' && (
        <div className="space-y-6">
          {/* Date Navigation */}
          <div className="flex items-center justify-between gap-2">
            <button
              onClick={() => handleChangeDate(-1)}
              className="btn-secondary py-2 px-3 text-xs font-bold uppercase tracking-tight"
            >
              ← Prev
            </button>
            <span className="font-bold text-white text-sm">{formatDate(selectedDate)}</span>
            <button
              onClick={() => handleChangeDate(1)}
              className="btn-secondary py-2 px-3 text-xs font-bold uppercase tracking-tight"
            >
              Next →
            </button>
          </div>

          {/* Daily Summary Card */}
          <div className="card-primary card p-6 shadow-glow animate-pop">
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <p className="text-xs font-black text-accent-400 uppercase tracking-tight">🔥 Total Calories</p>
                <p className="text-4xl font-black text-white mt-1">{dailySummary.totalCalories}</p>
              </div>
              <div className="text-right">
                <p className="text-xs font-black text-success-400 uppercase tracking-tight">✅ Remaining</p>
                <p className="text-4xl font-black text-white mt-1">
                  {Math.max(0, 2500 - dailySummary.totalCalories)}
                </p>
              </div>
            </div>

            <div className="divider"></div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="card-accent p-3 rounded">
                <p className="text-xs font-black text-primary-300 uppercase tracking-tight">Protein</p>
                <p className="text-2xl font-black text-white mt-1">
                  {dailySummary.totalMacros.protein.toFixed(0)}g
                </p>
              </div>
              <div className="card-accent p-3 rounded">
                <p className="text-xs font-black text-primary-300 uppercase tracking-tight">Carbs</p>
                <p className="text-2xl font-black text-white mt-1">
                  {dailySummary.totalMacros.carbs.toFixed(0)}g
                </p>
              </div>
              <div className="card-accent p-3 rounded">
                <p className="text-xs font-black text-primary-300 uppercase tracking-tight">Fat</p>
                <p className="text-2xl font-black text-white mt-1">
                  {dailySummary.totalMacros.fat.toFixed(0)}g
                </p>
              </div>
            </div>
          </div>

          {/* Meal Entries */}
          <div className="space-y-3">
            <h3 className="section-subtitle">
              <span>🍽️</span> Meals Logged
            </h3>
            {dailySummary.mealEntries.length > 0 ? (
              <div className="space-y-2">
                {dailySummary.mealEntries.map((entry, idx) => {
                  const meal = meals.find(m => m.id === entry.mealId);
                  return (
                    <div key={entry.id} className="card-hover card p-4 animate-slide-up" style={{ animationDelay: `${idx * 0.05}s` }}>
                      <div className="flex justify-between items-start gap-3">
                        <div className="flex-1">
                          <p className="font-bold text-white text-sm">{meal?.name}</p>
                          <p className="text-xs text-neutral-400 mt-1 font-semibold">
                            {meal?.calories} kcal • P: {meal?.macros.protein.toFixed(0)}g C: {meal?.macros.carbs.toFixed(0)}g F: {meal?.macros.fat.toFixed(0)}g
                          </p>
                          {entry.notes && <p className="text-xs text-neutral-500 mt-2">{entry.notes}</p>}
                        </div>
                        <span className="badge text-sm font-black bg-accent-600 text-white whitespace-nowrap">+{meal?.calories}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="card p-8 text-center">
                <p className="text-neutral-400 font-semibold">No meals logged yet</p>
              </div>
            )}
          </div>

          <button
            onClick={() => setShowMealForm(!showMealForm)}
            className={`btn-primary w-full font-black uppercase tracking-tight ${showMealForm ? 'bg-danger-600 hover:bg-danger-700' : ''}`}
          >
            {showMealForm ? '✕ Cancel' : '+ Add Meal'}
          </button>

          {showMealForm && (
            <div className="card-primary card p-5 space-y-4 animate-pop">
              <input
                type="text"
                placeholder="Meal Name"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                className="input bg-neutral-800 text-white placeholder-neutral-500 border-primary-500"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  placeholder="Calories"
                  value={formData.calories}
                  onChange={e => setFormData({ ...formData, calories: e.target.value })}
                  className="input bg-neutral-800 text-white placeholder-neutral-500 border-primary-500"
                />
                <input
                  type="number"
                  placeholder="Protein (g)"
                  value={formData.protein}
                  onChange={e => setFormData({ ...formData, protein: e.target.value })}
                  className="input bg-neutral-800 text-white placeholder-neutral-500 border-primary-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  placeholder="Carbs (g)"
                  value={formData.carbs}
                  onChange={e => setFormData({ ...formData, carbs: e.target.value })}
                  className="input bg-neutral-800 text-white placeholder-neutral-500 border-primary-500"
                />
                <input
                  type="number"
                  placeholder="Fat (g)"
                  value={formData.fat}
                  onChange={e => setFormData({ ...formData, fat: e.target.value })}
                  className="input bg-neutral-800 text-white placeholder-neutral-500 border-primary-500"
                />
              </div>
              <textarea
                placeholder="Notes (optional)"
                value={formData.notes}
                onChange={e => setFormData({ ...formData, notes: e.target.value })}
                className="input bg-neutral-800 text-white placeholder-neutral-500 border-primary-500"
                rows={2}
              />
              <button onClick={handleAddMeal} className="btn-primary w-full font-black uppercase tracking-tight">
                Add Meal
              </button>
            </div>
          )}
        </div>
      )}

      {/* Weekly View */}
      {view === 'weekly' && (
        <div className="space-y-6">
          <h3 className="section-subtitle">
            <span>📊</span> Week {weekNumber} - {new Date().getFullYear()}
          </h3>
          
          <div className="card p-6 bg-gradient-to-br from-success-900 to-success-950 border border-success-700 shadow-glow animate-pop">
            <div className="text-center">
              <p className="text-xs font-black text-success-400 uppercase tracking-tight">Weekly Total</p>
              <p className="text-5xl font-black text-white mt-2">{weeklySummary.totalCalories}</p>
              <p className="text-sm text-success-300 mt-3 font-bold">
                Average: {weeklySummary.averageCaloriesPerDay.toFixed(0)} cal/day
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="section-subtitle">
              <span>📈</span> Daily Breakdown
            </h3>
            {weeklySummary.days.map((day, idx) => (
              <div key={idx} className="card-hover card p-4 animate-slide-up" style={{ animationDelay: `${idx * 0.05}s` }}>
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-bold text-white text-sm">
                      {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })}
                    </p>
                    <p className="text-xs text-neutral-400 mt-1 font-semibold">{formatDate(day.date)}</p>
                  </div>
                  <span className="badge text-sm font-black bg-success-600 text-white">{day.totalCalories} kcal</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Meals View */}
      {view === 'meals' && (
        <div className="space-y-3">
          <h3 className="section-subtitle">
            <span>🥗</span> Saved Meals
          </h3>
          {meals.length > 0 ? (
            <div className="space-y-2">
              {meals.map((meal, idx) => (
                <div key={meal.id} className="card-hover card p-4 animate-slide-up" style={{ animationDelay: `${idx * 0.05}s` }}>
                  <h4 className="font-bold text-white text-sm mb-3">{meal.name}</h4>
                  <div className="grid grid-cols-4 gap-2">
                    <div className="card-accent p-2 rounded text-center">
                      <p className="text-xs text-primary-300 font-black uppercase tracking-tight">Cal</p>
                      <p className="font-black text-white text-sm mt-1">{meal.calories}</p>
                    </div>
                    <div className="card-accent p-2 rounded text-center">
                      <p className="text-xs text-primary-300 font-black uppercase tracking-tight">P</p>
                      <p className="font-black text-white text-sm mt-1">{meal.macros.protein.toFixed(0)}g</p>
                    </div>
                    <div className="card-accent p-2 rounded text-center">
                      <p className="text-xs text-primary-300 font-black uppercase tracking-tight">C</p>
                      <p className="font-black text-white text-sm mt-1">{meal.macros.carbs.toFixed(0)}g</p>
                    </div>
                    <div className="card-accent p-2 rounded text-center">
                      <p className="text-xs text-primary-300 font-black uppercase tracking-tight">F</p>
                      <p className="font-black text-white text-sm mt-1">{meal.macros.fat.toFixed(0)}g</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="card p-8 text-center">
              <p className="text-neutral-400 font-semibold">No meals saved yet</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CaloriePage;
