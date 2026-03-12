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
    <div className="px-4 md:px-6 pt-6 pb-8 space-y-6">
      <h1 className="section-title">💪 Gym Progression</h1>

      {/* View Tabs */}
      <div className="flex gap-2 border-b border-neutral-700">
        {(['plans', 'movements', 'sessions'] as const).map(v => (
          <button
            key={v}
            onClick={() => setView(v)}
            className={`py-3 px-4 font-bold uppercase text-xs tracking-tight border-b-2 transition-all ${
              view === v
                ? 'text-primary-400 border-primary-500 shadow-glow'
                : 'text-neutral-500 border-transparent hover:text-neutral-300'
            }`}
          >
            {v === 'plans' ? '📋 Plans' : v === 'movements' ? '💪 Movements' : '📈 Sessions'}
          </button>
        ))}
      </div>

      {/* Workout Plans View */}
      {view === 'plans' && (
        <div className="space-y-6">
          {activePlan && (
            <div className="card-primary card p-5 border border-primary-500 shadow-glow animate-pop">
              <p className="text-xs font-black text-primary-400 uppercase tracking-tight mb-1">🎯 Active Plan</p>
              <h3 className="text-xl font-black text-white">{activePlan.name}</h3>
              <p className="text-sm text-primary-300 mt-2 font-semibold">{activePlan.type} • {activePlan.duration} week</p>
            </div>
          )}

          <div className="space-y-3">
            <h3 className="section-subtitle">
              <span>📋</span> Predefined Plans
            </h3>
            {PREDEFINED_PLANS.map((plan, idx) => (
              <div key={plan.name} className="card-hover card p-4 animate-slide-up" style={{ animationDelay: `${idx * 0.05}s` }}>
                <h4 className="font-bold text-white">{plan.name}</h4>
                <p className="text-xs text-neutral-400 mt-2">{plan.description}</p>
                <p className="text-xs text-neutral-500 mt-2 font-semibold">{plan.duration}-week cycle</p>
              </div>
            ))}
          </div>

          <div className="space-y-3">
            <h3 className="section-subtitle">
              <span>⚙️</span> Custom Plans
            </h3>
            {plans.length > 0 ? (
              <div className="space-y-2">
                {plans.map((plan, idx) => (
                  <div key={plan.id} className="card-hover card p-4 animate-slide-up" style={{ animationDelay: `${idx * 0.05}s` }}>
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-white">{plan.name}</h4>
                        <p className="text-xs text-neutral-400 mt-1 font-semibold">{plan.type}</p>
                      </div>
                      {plan.isActive && (
                        <span className="badge text-xs bg-success-600 text-white font-bold">ACTIVE</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="card p-6 text-center">
                <p className="text-neutral-400 font-semibold">No custom plans yet</p>
              </div>
            )}
          </div>

          <button
            onClick={() => setShowNewPlan(!showNewPlan)}
            className={`btn-primary w-full font-black uppercase tracking-tight ${showNewPlan ? 'bg-danger-600 hover:bg-danger-700' : ''}`}
          >
            {showNewPlan ? '✕ Cancel' : '+ Create New Plan'}
          </button>

          {showNewPlan && (
            <div className="card-primary card p-5 space-y-4 animate-pop">
              <input
                type="text"
                placeholder="Plan Name (optional)"
                value={planData.name}
                onChange={e => setPlanData({ ...planData, name: e.target.value })}
                className="input bg-neutral-800 text-white placeholder-neutral-500 border-primary-500"
              />
              <select
                value={planData.type}
                onChange={e => setPlanData({ ...planData, type: e.target.value as any })}
                className="input bg-neutral-800 text-white border-primary-500"
              >
                <option value="PPL">Push Pull Legs</option>
                <option value="PushPull">Push Pull</option>
                <option value="FullBody">Full Body</option>
                <option value="BroSplit">Bro Split</option>
                <option value="Custom">Custom</option>
              </select>
              <button
                onClick={handleCreatePlan}
                className="btn-primary w-full font-black uppercase tracking-tight"
              >
                Create Plan
              </button>
            </div>
          )}
        </div>
      )}

      {/* Movements View */}
      {view === 'movements' && (
        <div className="space-y-3">
          <h3 className="section-subtitle">
            <span>💪</span> Available Movements
          </h3>
          {(movements.length > 0 ? movements : DEFAULT_WORKOUT_MOVEMENTS).map((movement, idx) => (
            <div
              key={movement.id}
              className="card-hover card p-4 cursor-pointer animate-slide-up"
              style={{ animationDelay: `${idx * 0.02}s` }}
            >
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-bold text-white">{movement.name}</h4>
                  <p className="text-xs text-neutral-400 mt-1 font-semibold uppercase tracking-tight">{movement.muscleGroup}</p>
                </div>
                <span className="text-2xl">💪</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Sessions View */}
      {view === 'sessions' && (
        <div className="space-y-3">
          <h3 className="section-subtitle">
            <span>📈</span> Workout Sessions
          </h3>
          {sessions.length > 0 ? (
            <div className="space-y-2">
              {sessions.slice(0, 20).map((session, idx) => (
                <div key={session.id} className="card-hover card p-4 animate-slide-up" style={{ animationDelay: `${idx * 0.02}s` }}>
                  <div className="flex justify-between items-start gap-3">
                    <div className="flex-1">
                      <p className="font-bold text-white text-sm">{session.movementId}</p>
                      <p className="text-xs text-neutral-400 mt-1 font-semibold">
                        {session.sets.length} sets • {session.sets.map(s => s.reps).join(', ')} reps
                      </p>
                      {session.notes && <p className="text-xs text-neutral-500 mt-2">{session.notes}</p>}
                    </div>
                    <span className="badge text-xs bg-primary-600 text-white font-bold whitespace-nowrap">
                      {formatDate(session.date).split(',')[0]}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="card p-8 text-center">
              <p className="text-neutral-400 font-semibold">No sessions logged yet</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default WorkoutPage;
