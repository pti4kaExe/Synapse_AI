import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface FoodEntry {
  id: string;
  title: string;
  mealType: MealType;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  portion: string;
  eatenAt: string;
}

interface NutritionStore {
  entries: FoodEntry[];
  addEntry: (entry: FoodEntry) => void;
  updateEntry: (id: string, entry: Partial<FoodEntry>) => void;
  removeEntry: (id: string) => void;
}

export const useNutritionStore = create<NutritionStore>()(
  persist(
    (set) => ({
      entries: [],
      addEntry: (entry) => set((state) => ({ entries: [entry, ...state.entries] })),
      updateEntry: (id, entry) => set((state) => ({
        entries: state.entries.map((item) => item.id === id ? { ...item, ...entry } : item),
      })),
      removeEntry: (id) => set((state) => ({
        entries: state.entries.filter((item) => item.id !== id),
      })),
    }),
    {
      name: 'nutrition-storage',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
