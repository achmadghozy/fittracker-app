import React, { useState } from 'react';
import { useWorkoutStore } from '@stores/workoutStore';
import { DEFAULT_WORKOUT_MOVEMENTS, PREDEFINED_PLANS } from '@utils/workoutDefaults';
import { formatDate } from '@utils/dateUtils';

const WorkoutPage: React.FC = () => {
  const [view, setView] = useState<'plans' | 'movements' | 'sessions'>('plans');
  const [showNewPlan, setShowNewPlan] = useState(false);

  const movements = useWorkoutStore(state => state.movements);
  const sessions = useWorkoutStore(state => state.sessions);
  const plans = useWorkoutStore(state => state.plans);
  const activePlan = useWorkoutStore(state => state.activePlan);
  const createPlan = useWorkoutStore(state => state.createPlan);

  const [formData, setFormData] = useState({
    name: '',
    weight: '',
    reps: '',
    sets: '3',
    unit: 'kg' as const,
    notes: '',
  });

  const [planData, setPlanData] = useState({
    name: '',
    type: 'PPL' as const,
  });



  const handleCreatePlan = async () => {
    try {
      await createPlan({
        name: planData.name || `${planData.type} Plan`,
        type: planData.type,
        movements: [],
        duration: 1,
        isActive: false,
      });

      setPlanData({ name: '', type: 'PPL' });
      setShowNewPlan(false);
    } catch (error) {
      console.error('Failed to create plan:', error);
    }
  };

  return (
    <div className="px-4 pt-6 pb-32">
      <h1 className="section-title">Gym Progression Tracker</h1>

      {/* View Tabs */}
      <div className="flex gap-2 mb-6 border-b border-gray-200">
        {(['plans', 'movements', 'sessions'] as const).map(v => (
          <button
            key={v}
            onClick={() => setView(v)}
            className={`py-2 px-4 font-medium border-b-2 transition-colors ${
              view === v
                ? 'text-primary-600 border-primary-600'
                : 'text-gray-600 border-transparent hover:text-gray-900'
            }`}
          >
            {v === 'plans' ? '📋 Plans' : v === 'movements' ? '💪 Movements' : '📈 Sessions'}
          </button>
        ))}
      </div>

      {/* Workout Plans View */}
      {view === 'plans' && (
        <div>
          {activePlan && (
            <div className="card p-4 bg-primary-50 border-primary-200 mb-6">
              <p className="text-sm text-primary-600 font-medium">Active Plan</p>
              <h3 className="text-lg font-bold text-primary-900">{activePlan.name}</h3>
              <p className="text-sm text-primary-700 mt-1">{activePlan.type} • {activePlan.duration} week</p>
            </div>
          )}

          <div className="mb-6">
            <h3 className="section-subtitle">Predefined Plans</h3>
            <div className="space-y-3">
              {PREDEFINED_PLANS.map(plan => (
                <div key={plan.name} className="card p-4">
                  <h4 className="font-semibold text-gray-900">{plan.name}</h4>
                  <p className="text-sm text-gray-600 mt-1">{plan.description}</p>
                  <p className="text-xs text-gray-500 mt-2">{plan.duration}-week cycle</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mb-6">
            <h3 className="section-subtitle">Custom Plans</h3>
            {plans.length > 0 ? (
              <div className="space-y-3">
                {plans.map(plan => (
                  <div key={plan.id} className="card p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-semibold text-gray-900">{plan.name}</h4>
                        <p className="text-sm text-gray-600">{plan.type}</p>
                      </div>
                      {plan.isActive && (
                        <span className="text-xs bg-success-100 text-success-800 px-2 py-1 rounded">Active</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-600 text-center py-4">No custom plans yet</p>
            )}
          </div>

          <button
            onClick={() => setShowNewPlan(!showNewPlan)}
            className="btn-primary w-full"
          >
            {showNewPlan ? '✕ Cancel' : '+ Create New Plan'}
          </button>

          {showNewPlan && (
            <div className="card p-4 mt-4">
              <input
                type="text"
                placeholder="Plan Name (optional)"
                value={planData.name}
                onChange={e => setPlanData({ ...planData, name: e.target.value })}
                className="input mb-4"
              />
              <select
                value={planData.type}
                onChange={e => setPlanData({ ...planData, type: e.target.value as any })}
                className="input mb-4"
              >
                <option value="PPL">Push Pull Legs</option>
                <option value="PushPull">Push Pull</option>
                <option value="FullBody">Full Body</option>
                <option value="BroSplit">Bro Split</option>
                <option value="Custom">Custom</option>
              </select>
              <button
                onClick={handleCreatePlan}
                className="btn-primary w-full"
              >
                Create Plan
              </button>
            </div>
          )}
        </div>
      )}

      {/* Movements View */}
      {view === 'movements' && (
        <div>
          <h3 className="section-subtitle">Available Movements</h3>
          <div className="space-y-3 mb-6">
            {(movements.length > 0 ? movements : DEFAULT_WORKOUT_MOVEMENTS).map(movement => (
              <div
                key={movement.id}
                className="card p-4 cursor-pointer hover:shadow-md transition-shadow"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-semibold text-gray-900">{movement.name}</h4>
                    <p className="text-xs text-gray-600 mt-1">{movement.muscleGroup}</p>
                  </div>
                  <span className="text-2xl">💪</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sessions View */}
      {view === 'sessions' && (
        <div>
          <h3 className="section-subtitle">Workout Sessions</h3>
          {sessions.length > 0 ? (
            <div className="space-y-3">
              {sessions.slice(0, 20).map(session => (
                <div key={session.id} className="card p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium text-gray-900">{session.movementId}</p>
                      <p className="text-sm text-gray-600 mt-1">
                        {session.sets.length} sets • {session.sets.map(s => s.reps).join(', ')} reps
                      </p>
                      {session.notes && <p className="text-xs text-gray-500 mt-1">{session.notes}</p>}
                    </div>
                    <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded whitespace-nowrap">
                      {formatDate(session.date)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="card p-8 text-center">
              <p className="text-gray-600">No sessions logged yet</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default WorkoutPage;
