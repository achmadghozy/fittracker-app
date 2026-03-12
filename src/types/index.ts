// Workout related types
export interface WorkoutMovement {
  id: string;
  name: string;
  muscleGroup: 'chest' | 'back' | 'shoulders' | 'biceps' | 'triceps' | 'forearms' | 'legs' | 'quads' | 'hamstrings' | 'glutes' | 'core' | 'cardio';
  description?: string;
  isCustom: boolean;
  createdAt: number;
}

export interface WorkoutSet {
  id: string;
  weight: number;
  reps: number;
  unit: 'kg' | 'lbs';
  rpe?: number; // Rate of Perceived Exertion (1-10)
  notes?: string;
}

export interface WorkoutSession {
  id: string;
  date: number; // timestamp
  movementId: string;
  sets: WorkoutSet[];
  notes?: string;
  duration?: number; // minutes
  mood?: number; // 1-10
}

export interface WorkoutPlan {
  id: string;
  name: string;
  type: 'PPL' | 'PushPull' | 'FullBody' | 'BroSplit' | 'Custom';
  movements: WorkoutPlanMovement[];
  duration: number; // weeks
  createdAt: number;
  isActive: boolean;
}

export interface WorkoutPlanMovement {
  movementId: string;
  day: number;
  order: number;
  targetSets?: number;
  targetReps?: number;
}

// Calorie and Macro tracking types
export interface Macros {
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
  salt?: number;
}

export interface Meal {
  id: string;
  name: string;
  calories: number;
  macros: Macros;
  servingSize?: string;
  isCustom: boolean;
  createdAt: number;
}

export interface MealEntry {
  id: string;
  mealId: string;
  date: number; // timestamp
  quantity: number;
  servingSize?: string;
  notes?: string;
}

export interface MealPlan {
  id: string;
  name: string;
  startDate: number;
  endDate: number;
  dailyCalories: number;
  dailyMacros: Macros;
  meals: MealPlanItem[];
  createdAt: number;
}

export interface MealPlanItem {
  mealId: string;
  timesPerWeek: number;
}

export interface DailyCalorieSummary {
  date: number;
  totalCalories: number;
  totalMacros: Macros;
  mealEntries: MealEntry[];
}

export interface WeeklyCalorieSummary {
  week: number;
  year: number;
  startDate: number;
  endDate: number;
  totalCalories: number;
  averageCaloriesPerDay: number;
  totalMacros: Macros;
  days: DailyCalorieSummary[];
}

// Photo tracking types
export interface PhotoEntry {
  id: string;
  date: number;
  imageData: string; // base64 encoded
  thumbnail?: string;
  notes?: string;
  muscleGroupFocused?: string;
}

export interface PhotoProgress {
  startDate: number;
  endDate: number;
  photos: PhotoEntry[];
}

// App preferences
export interface AppPreferences {
  weightUnit: 'kg' | 'lbs';
  theme: 'light' | 'dark' | 'system';
  notificationsEnabled: boolean;
  startDay: 'monday' | 'sunday';
  language: string;
}

// API Response types for future PostgreSQL integration
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}
