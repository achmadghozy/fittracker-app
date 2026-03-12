import { format, isToday, isYesterday, differenceInDays } from 'date-fns';

export const formatDate = (date: number): string => {
  return format(new Date(date), 'MMM dd, yyyy');
};

export const formatDateShort = (date: number): string => {
  return format(new Date(date), 'MMM dd');
};

export const formatDay = (date: number): string => {
  return format(new Date(date), 'EEEE');
};

export const formatTime = (date: number): string => {
  return format(new Date(date), 'hh:mm a');
};

export const getDateLabel = (date: number): string => {
  const d = new Date(date);
  if (isToday(d)) return 'Today';
  if (isYesterday(d)) return 'Yesterday';
  return formatDate(date);
};

export const startOfDay = (date: number): number => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

export const endOfDay = (date: number): number => {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d.getTime();
};

export const getWeekNumber = (date: Date): number => {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
};

export const getMonday = (date: Date): Date => {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(d.setDate(diff));
};

export const formatMacros = (protein: number, carbs: number, fat: number): string => {
  return `P: ${protein.toFixed(1)}g | C: ${carbs.toFixed(1)}g | F: ${fat.toFixed(1)}g`;
};

export const calculateCaloriesFromMacros = (protein: number, carbs: number, fat: number): number => {
  return protein * 4 + carbs * 4 + fat * 9;
};

export const formatWeight = (weight: number, unit: 'kg' | 'lbs'): string => {
  return `${weight.toFixed(2)} ${unit}`;
};

export const getDaysSinceLastSession = (lastSessionDate: number): number => {
  return differenceInDays(new Date(), new Date(lastSessionDate));
};

export const isRecent = (date: number, days: number = 7): boolean => {
  return getDaysSinceLastSession(date) <= days;
};

export const getStreak = (dates: number[]): number => {
  if (dates.length === 0) return 0;

  const sorted = dates.sort((a, b) => b - a);
  let streak = 1;

  for (let i = 0; i < sorted.length - 1; i++) {
    const daysDiff = differenceInDays(new Date(sorted[i]), new Date(sorted[i + 1]));
    if (daysDiff === 1) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
};

export const getPRLabel = (current: number, previous: number | null): string => {
  if (!previous || current <= previous) return '';
  return `+${(current - previous).toFixed(2)}`;
};
