import type { WorkoutMovement } from '@/types/index';

export const DEFAULT_WORKOUT_MOVEMENTS: WorkoutMovement[] = [
  // Chest
  { id: 'mov-001', name: 'Barbell Bench Press', muscleGroup: 'chest', isCustom: false, createdAt: 0 },
  { id: 'mov-002', name: 'Dumbbell Bench Press', muscleGroup: 'chest', isCustom: false, createdAt: 0 },
  { id: 'mov-003', name: 'Incline Bench Press', muscleGroup: 'chest', isCustom: false, createdAt: 0 },
  { id: 'mov-004', name: 'Cable Flyes', muscleGroup: 'chest', isCustom: false, createdAt: 0 },
  { id: 'mov-005', name: 'Push Ups', muscleGroup: 'chest', isCustom: false, createdAt: 0 },

  // Back
  { id: 'mov-101', name: 'Lat Pulldown', muscleGroup: 'back', isCustom: false, createdAt: 0 },
  { id: 'mov-102', name: 'Barbell Rows', muscleGroup: 'back', isCustom: false, createdAt: 0 },
  { id: 'mov-103', name: 'Dumbbell Rows', muscleGroup: 'back', isCustom: false, createdAt: 0 },
  { id: 'mov-104', name: 'Pull Ups', muscleGroup: 'back', isCustom: false, createdAt: 0 },
  { id: 'mov-105', name: 'T-Bar Rows', muscleGroup: 'back', isCustom: false, createdAt: 0 },
  { id: 'mov-106', name: 'Deadlifts', muscleGroup: 'back', isCustom: false, createdAt: 0 },

  // Shoulders
  { id: 'mov-201', name: 'Dumbell Shoulder Press', muscleGroup: 'shoulders', isCustom: false, createdAt: 0 },
  { id: 'mov-202', name: 'Barbell Shoulder Press', muscleGroup: 'shoulders', isCustom: false, createdAt: 0 },
  { id: 'mov-203', name: 'Lateral Raises', muscleGroup: 'shoulders', isCustom: false, createdAt: 0 },
  { id: 'mov-204', name: 'Reverse Flyes', muscleGroup: 'shoulders', isCustom: false, createdAt: 0 },
  { id: 'mov-205', name: 'Shrugs', muscleGroup: 'shoulders', isCustom: false, createdAt: 0 },

  // Biceps
  { id: 'mov-301', name: 'Barbell Curls', muscleGroup: 'biceps', isCustom: false, createdAt: 0 },
  { id: 'mov-302', name: 'Dumbbell Curls', muscleGroup: 'biceps', isCustom: false, createdAt: 0 },
  { id: 'mov-303', name: 'Cable Curls', muscleGroup: 'biceps', isCustom: false, createdAt: 0 },
  { id: 'mov-304', name: 'Hammer Curls', muscleGroup: 'biceps', isCustom: false, createdAt: 0 },

  // Triceps
  { id: 'mov-401', name: 'Tricep Dips', muscleGroup: 'triceps', isCustom: false, createdAt: 0 },
  { id: 'mov-402', name: 'Tricep Pushdowns', muscleGroup: 'triceps', isCustom: false, createdAt: 0 },
  { id: 'mov-403', name: 'Overhead Extensions', muscleGroup: 'triceps', isCustom: false, createdAt: 0 },
  { id: 'mov-404', name: 'Close Grip Bench Press', muscleGroup: 'triceps', isCustom: false, createdAt: 0 },

  // Forearms
  { id: 'mov-501', name: 'Barbell Wrist Curls', muscleGroup: 'forearms', isCustom: false, createdAt: 0 },
  { id: 'mov-502', name: 'Wrist Curls', muscleGroup: 'forearms', isCustom: false, createdAt: 0 },

  // Legs
  { id: 'mov-601', name: 'Squats', muscleGroup: 'quads', isCustom: false, createdAt: 0 },
  { id: 'mov-602', name: 'Leg Press', muscleGroup: 'quads', isCustom: false, createdAt: 0 },
  { id: 'mov-603', name: 'Leg Extensions', muscleGroup: 'quads', isCustom: false, createdAt: 0 },
  { id: 'mov-604', name: 'Hack Squat', muscleGroup: 'quads', isCustom: false, createdAt: 0 },

  // Hamstrings
  { id: 'mov-701', name: 'Leg Curls', muscleGroup: 'hamstrings', isCustom: false, createdAt: 0 },
  { id: 'mov-702', name: 'Romanian Deadlifts', muscleGroup: 'hamstrings', isCustom: false, createdAt: 0 },
  { id: 'mov-703', name: 'Nordic Curls', muscleGroup: 'hamstrings', isCustom: false, createdAt: 0 },

  // Glutes
  { id: 'mov-801', name: 'Hip Thrusts', muscleGroup: 'glutes', isCustom: false, createdAt: 0 },
  { id: 'mov-802', name: 'Leg Press', muscleGroup: 'glutes', isCustom: false, createdAt: 0 },
  { id: 'mov-803', name: 'Bulgarian Split Squats', muscleGroup: 'glutes', isCustom: false, createdAt: 0 },

  // Core
  { id: 'mov-901', name: 'Planks', muscleGroup: 'core', isCustom: false, createdAt: 0 },
  { id: 'mov-902', name: 'Ab Wheel Rollouts', muscleGroup: 'core', isCustom: false, createdAt: 0 },
  { id: 'mov-903', name: 'Crunches', muscleGroup: 'core', isCustom: false, createdAt: 0 },
  { id: 'mov-904', name: 'Cable Crunches', muscleGroup: 'core', isCustom: false, createdAt: 0 },

  // Cardio
  { id: 'mov-1001', name: 'Treadmill Running', muscleGroup: 'cardio', isCustom: false, createdAt: 0 },
  { id: 'mov-1002', name: 'Cycling', muscleGroup: 'cardio', isCustom: false, createdAt: 0 },
  { id: 'mov-1003', name: 'Rowing', muscleGroup: 'cardio', isCustom: false, createdAt: 0 },
  { id: 'mov-1004', name: 'Stair Climber', muscleGroup: 'cardio', isCustom: false, createdAt: 0 },
];

export const PREDEFINED_PLANS = [
  {
    name: 'Push Pull Legs',
    type: 'PPL' as const,
    duration: 1, // 1 week
    description: 'Classic 6-day PPL split repeated weekly',
  },
  {
    name: 'Push Pull',
    type: 'PushPull' as const,
    duration: 1,
    description: 'Upper/Lower push and pull split',
  },
  {
    name: 'Full Body',
    type: 'FullBody' as const,
    duration: 2,
    description: 'Full body workouts every other day, 2-week cycle',
  },
  {
    name: 'Bro Split',
    type: 'BroSplit' as const,
    duration: 1,
    description: 'Body part split training each muscle group once per week',
  },
];

export const MUSCLE_GROUPS = [
  'chest',
  'back',
  'shoulders',
  'biceps',
  'triceps',
  'forearms',
  'quads',
  'hamstrings',
  'glutes',
  'core',
  'cardio',
] as const;

export const getMuscleGroupLabel = (group: string): string => {
  const labels: Record<string, string> = {
    chest: 'Chest',
    back: 'Back',
    shoulders: 'Shoulders',
    biceps: 'Biceps',
    triceps: 'Triceps',
    forearms: 'Forearms',
    quads: 'Quads',
    hamstrings: 'Hamstrings',
    glutes: 'Glutes',
    core: 'Core',
    cardio: 'Cardio',
  };
  return labels[group] || group;
};

export const getMuscleGroupColor = (group: string): string => {
  const colors: Record<string, string> = {
    chest: 'bg-red-500',
    back: 'bg-blue-500',
    shoulders: 'bg-purple-500',
    biceps: 'bg-orange-500',
    triceps: 'bg-pink-500',
    forearms: 'bg-yellow-500',
    quads: 'bg-green-500',
    hamstrings: 'bg-indigo-500',
    glutes: 'bg-rose-500',
    core: 'bg-amber-500',
    cardio: 'bg-cyan-500',
  };
  return colors[group] || 'bg-gray-500';
};
