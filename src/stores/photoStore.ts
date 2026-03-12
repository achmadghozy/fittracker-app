import { create } from 'zustand';
import type { PhotoEntry } from '@/types/index';
import {
  dbAdd,
  dbPut,
  dbDelete,
  dbGetAll,
  addToSyncQueue,
} from '@db/index';

interface PhotoStore {
  // State
  photos: PhotoEntry[];
  loading: boolean;
  error: string | null;

  // Actions
  loadPhotos: () => Promise<void>;
  addPhoto: (photo: Omit<PhotoEntry, 'id'>) => Promise<string>;
  deletePhoto: (id: string) => Promise<void>;
  updatePhoto: (id: string, photo: Partial<PhotoEntry>) => Promise<void>;

  // Queries
  getPhotosByDate: (date: number) => PhotoEntry[];
  getPhotosByDateRange: (startDate: number, endDate: number) => PhotoEntry[];
  getPhotosByMuscleGroup: (muscleGroup: string) => PhotoEntry[];
  getLatestPhoto: () => PhotoEntry | null;
  getPhotosByMonth: (year: number, month: number) => PhotoEntry[];
}

export const usePhotoStore = create<PhotoStore>((set, get) => ({
  photos: [],
  loading: false,
  error: null,

  loadPhotos: async () => {
    set({ loading: true, error: null });
    try {
      const photos = await dbGetAll<PhotoEntry>('photoEntries');
      set({ photos: photos.sort((a, b) => b.date - a.date), loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  addPhoto: async (photo) => {
    try {
      const id = (await dbAdd('photoEntries', {
        ...photo,
        id: `photo-${Date.now()}`,
      })) as string;

      set(state => ({
        photos: [{ ...photo, id }, ...state.photos],
      }));

      await addToSyncQueue('CREATE', 'photoEntries', { ...photo, id });
      return id;
    } catch (error) {
      set({ error: (error as Error).message });
      throw error;
    }
  },

  deletePhoto: async (id) => {
    try {
      await dbDelete('photoEntries', id);
      set(state => ({
        photos: state.photos.filter(p => p.id !== id),
      }));

      await addToSyncQueue('DELETE', 'photoEntries', { id });
    } catch (error) {
      set({ error: (error as Error).message });
      throw error;
    }
  },

  updatePhoto: async (id, updates) => {
    try {
      const photo = get().photos.find(p => p.id === id);
      if (!photo) throw new Error('Photo not found');

      const updated = { ...photo, ...updates };
      await dbPut('photoEntries', updated);

      set(state => ({
        photos: state.photos.map(p => (p.id === id ? updated : p)),
      }));

      await addToSyncQueue('UPDATE', 'photoEntries', { id, updates });
    } catch (error) {
      set({ error: (error as Error).message });
      throw error;
    }
  },

  getPhotosByDate: (date) => {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return get().photos.filter(
      p => p.date >= startOfDay.getTime() && p.date <= endOfDay.getTime()
    );
  },

  getPhotosByDateRange: (startDate, endDate) => {
    return get().photos.filter(p => p.date >= startDate && p.date <= endDate);
  },

  getPhotosByMuscleGroup: (muscleGroup) => {
    return get().photos.filter(p => p.muscleGroupFocused === muscleGroup);
  },

  getLatestPhoto: () => {
    const photos = get().photos;
    return photos.length > 0 ? photos[0] : null;
  },

  getPhotosByMonth: (year, month) => {
    const monthStart = new Date(year, month - 1, 1);
    monthStart.setHours(0, 0, 0, 0);
    const monthEnd = new Date(year, month, 0);
    monthEnd.setHours(23, 59, 59, 999);

    return get().photos.filter(
      p => p.date >= monthStart.getTime() && p.date <= monthEnd.getTime()
    );
  },
}));
