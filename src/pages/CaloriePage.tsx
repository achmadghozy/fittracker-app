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
    <div className="px-4 pt-6 pb-32">
      <h1 className="section-title">Nutrition Tracker</h1>

      {/* View Tabs */}
      <div className="flex gap-2 mb-6 border-b border-gray-200">
        {(['daily', 'weekly', 'meals'] as const).map(v => (
          <button
            key={v}
            onClick={() => setView(v)}
            className={`py-2 px-4 font-medium border-b-2 transition-colors ${
              view === v
                ? 'text-primary-600 border-primary-600'
                : 'text-gray-600 border-transparent hover:text-gray-900'
            }`}
          >
            {v === 'daily' ? '📅 Daily' : v === 'weekly' ? '📊 Weekly' : '🥗 Meals'}
          </button>
        ))}
      </div>

      {/* Daily View */}
      {view === 'daily' && (
        <div>
          {/* Date Navigation */}
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={() => handleChangeDate(-1)}
              className="btn-secondary py-2 px-3 text-sm"
            >
              ← Prev
            </button>
            <span className="font-semibold">{formatDate(selectedDate)}</span>
            <button
              onClick={() => handleChangeDate(1)}
              className="btn-secondary py-2 px-3 text-sm"
            >
              Next →
            </button>
          </div>

          {/* Daily Summary Card */}
          <div className="card p-6 mb-6 bg-gradient-to-br from-primary-50 to-primary-100 border-primary-200">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-primary-700 font-medium">Total Calories</p>
                <p className="text-3xl font-bold text-primary-900">{dailySummary.totalCalories}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-primary-700 font-medium">Remaining</p>
                <p className="text-3xl font-bold text-primary-900">
                  {Math.max(0, 2500 - dailySummary.totalCalories)}
                </p>
              </div>
            </div>

            <div className="divider"></div>

            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-xs text-primary-700 font-medium">Protein</p>
                <p className="text-lg font-bold text-primary-900">
                  {dailySummary.totalMacros.protein.toFixed(0)}g
                </p>
              </div>
              <div>
                <p className="text-xs text-primary-700 font-medium">Carbs</p>
                <p className="text-lg font-bold text-primary-900">
                  {dailySummary.totalMacros.carbs.toFixed(0)}g
                </p>
              </div>
              <div>
                <p className="text-xs text-primary-700 font-medium">Fat</p>
                <p className="text-lg font-bold text-primary-900">
                  {dailySummary.totalMacros.fat.toFixed(0)}g
                </p>
              </div>
            </div>
          </div>

          {/* Meal Entries */}
          <h3 className="section-subtitle">Meals Logged</h3>
          {dailySummary.mealEntries.length > 0 ? (
            <div className="space-y-3 mb-6">
              {dailySummary.mealEntries.map(entry => {
                const meal = meals.find(m => m.id === entry.mealId);
                return (
                  <div key={entry.id} className="card p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium text-gray-900">{meal?.name}</p>
                        <p className="text-sm text-gray-600 mt-1">
                          {meal?.calories} cal • P: {meal?.macros.protein}g
                        </p>
                        {entry.notes && <p className="text-xs text-gray-500 mt-1">{entry.notes}</p>}
                      </div>
                      <span className="text-lg font-bold text-primary-600">+{meal?.calories}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="card p-8 text-center mb-6">
              <p className="text-gray-600">No meals logged yet</p>
            </div>
          )}

          <button
            onClick={() => setShowMealForm(!showMealForm)}
            className="btn-primary w-full"
          >
            {showMealForm ? '✕ Cancel' : '+ Add Meal'}
          </button>

          {showMealForm && (
            <div className="card p-4 mt-4">
              <input
                type="text"
                placeholder="Meal Name"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                className="input mb-3"
              />
              <div className="grid grid-cols-2 gap-3 mb-3">
                <input
                  type="number"
                  placeholder="Calories"
                  value={formData.calories}
                  onChange={e => setFormData({ ...formData, calories: e.target.value })}
                  className="input"
                />
                <input
                  type="number"
                  placeholder="Protein (g)"
                  value={formData.protein}
                  onChange={e => setFormData({ ...formData, protein: e.target.value })}
                  className="input"
                />
              </div>
              <div className="grid grid-cols-2 gap-3 mb-3">
                <input
                  type="number"
                  placeholder="Carbs (g)"
                  value={formData.carbs}
                  onChange={e => setFormData({ ...formData, carbs: e.target.value })}
                  className="input"
                />
                <input
                  type="number"
                  placeholder="Fat (g)"
                  value={formData.fat}
                  onChange={e => setFormData({ ...formData, fat: e.target.value })}
                  className="input"
                />
              </div>
              <textarea
                placeholder="Notes (optional)"
                value={formData.notes}
                onChange={e => setFormData({ ...formData, notes: e.target.value })}
                className="input mb-4"
                rows={2}
              />
              <button onClick={handleAddMeal} className="btn-primary w-full">
                Add Meal
              </button>
            </div>
          )}
        </div>
      )}

      {/* Weekly View */}
      {view === 'weekly' && (
        <div>
          <h3 className="section-subtitle">Week {weekNumber} - {new Date().getFullYear()}</h3>
          
          <div className="card p-6 mb-6 bg-gradient-to-br from-success-50 to-success-100 border-success-200">
            <div className="text-center">
              <p className="text-sm text-success-700 font-medium">Weekly Total</p>
              <p className="text-4xl font-bold text-success-900">{weeklySummary.totalCalories}</p>
              <p className="text-sm text-success-700 mt-2">
                Avg: {weeklySummary.averageCaloriesPerDay.toFixed(0)} cal/day
              </p>
            </div>
          </div>

          <h3 className="section-subtitle">Daily Breakdown</h3>
          <div className="space-y-3">
            {weeklySummary.days.map((day, idx) => (
              <div key={idx} className="card p-4">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-medium text-gray-900">
                      {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })}
                    </p>
                    <p className="text-sm text-gray-600">{formatDate(day.date)}</p>
                  </div>
                  <span className="text-lg font-bold text-primary-600">{day.totalCalories}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Meals View */}
      {view === 'meals' && (
        <div>
          <h3 className="section-subtitle">Saved Meals</h3>
          {meals.length > 0 ? (
            <div className="space-y-3 mb-6">
              {meals.map(meal => (
                <div key={meal.id} className="card p-4">
                  <h4 className="font-semibold text-gray-900">{meal.name}</h4>
                  <div className="grid grid-cols-4 gap-2 mt-3 text-center">
                    <div className="bg-gray-50 p-2 rounded">
                      <p className="text-xs text-gray-600">Cal</p>
                      <p className="font-bold text-gray-900">{meal.calories}</p>
                    </div>
                    <div className="bg-gray-50 p-2 rounded">
                      <p className="text-xs text-gray-600">P</p>
                      <p className="font-bold text-gray-900">{meal.macros.protein.toFixed(0)}g</p>
                    </div>
                    <div className="bg-gray-50 p-2 rounded">
                      <p className="text-xs text-gray-600">C</p>
                      <p className="font-bold text-gray-900">{meal.macros.carbs.toFixed(0)}g</p>
                    </div>
                    <div className="bg-gray-50 p-2 rounded">
                      <p className="text-xs text-gray-600">F</p>
                      <p className="font-bold text-gray-900">{meal.macros.fat.toFixed(0)}g</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="card p-8 text-center mb-6">
              <p className="text-gray-600">No meals saved yet</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CaloriePage;
