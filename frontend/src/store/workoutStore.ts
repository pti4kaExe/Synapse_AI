// src/store/workoutStore.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Exercise {
  name: string;
  sets?: number;
  reps?: string;
  duration?: string;
  rest?: string;
  description: string;
}

export interface Workout {
  id: string;
  userId: string;
  title: string;
  description: string;
  duration: string;
  difficulty: 'light' | 'medium' | 'hard';
  category: 'strength' | 'cardio' | 'full_body' | 'yoga' | 'custom';
  goal: string;
  exercises: Exercise[];
  dateRecommended: string;
  dateCompleted?: string;
  completed: boolean;
  calories?: number;
  icon?: string;
  source?: 'ai' | 'custom';
  externalUrl?: string;
  plannedForToday?: boolean;
}

export interface WorkoutFilters {
  difficulty?: 'light' | 'medium' | 'hard';
  category?: string;
  goal?: string;
  completed?: boolean;
  search?: string;
}

export interface WorkoutStore {
  workouts: Workout[];
  isLoading: boolean;
  error: string | null;

  // Методы
  setWorkouts: (workouts: Workout[]) => void;
  addWorkouts: (newWorkouts: Workout[]) => void;
  addWorkout: (workout: Workout) => void;
  updateWorkout: (workoutId: string, updates: Partial<Workout>) => void;
  markAsCompleted: (workoutId: string) => void;
  toggleCompleted: (workoutId: string) => void;
  togglePlannedForToday: (workoutId: string) => void;
  removeWorkout: (workoutId: string) => void;
  clearWorkouts: () => void;
  removeDuplicates: () => void; // Новый метод

  // Геттеры
  getWorkoutsByGoal: (goal: string) => Workout[];
  getWorkoutsByCategory: (category: string) => Workout[];
  getWorkoutsByDifficulty: (difficulty: string) => Workout[];
  getFilteredWorkouts: (filters?: WorkoutFilters) => Workout[];
  getCompletedWorkouts: () => Workout[];
  getRecentWorkouts: (limit?: number) => Workout[];
  getRandomWorkouts: (count: number) => Workout[]; // Новый метод

  // Статистика
  getTotalCaloriesBurned: () => number;
  getTotalWorkoutsCompleted: () => number;
  getWorkoutsByDate: (date: string) => Workout[];
}

// Функция для создания уникального ключа тренировки
const getWorkoutKey = (workout: Workout): string => {
  return `${workout.title}|${workout.difficulty}|${workout.goal}|${workout.category}`;
};

export const useWorkoutStore = create<WorkoutStore>()(
  persist(
    (set, get) => ({
      workouts: [],
      isLoading: false,
      error: null,

      setWorkouts: (workouts) => set({ workouts }),

      addWorkouts: (newWorkouts) =>
        set((state) => {
          const existingWorkoutsMap = new Map<string, Workout>();
          state.workouts
            .filter(workout => workout?.title && workout?.difficulty && workout?.category)
            .forEach(workout => existingWorkoutsMap.set(getWorkoutKey(workout), workout));

          newWorkouts.forEach((rawWorkout, index) => {
            const workout: Workout = {
              ...rawWorkout,
              id: rawWorkout.id || `ai-${Date.now()}-${index}`,
              userId: rawWorkout.userId || 'ai-user',
              dateRecommended: rawWorkout.dateRecommended || new Date().toISOString(),
              completed: Boolean(rawWorkout.completed),
              source: rawWorkout.source || 'ai',
              plannedForToday: rawWorkout.plannedForToday ?? true,
              exercises: Array.isArray(rawWorkout.exercises) ? rawWorkout.exercises : [],
            };
            // Новый AI-план заменяет старую версию той же тренировки.
            existingWorkoutsMap.set(getWorkoutKey(workout), workout);
          });

          const uniqueWorkouts = Array.from(existingWorkoutsMap.values())
            .sort((a, b) =>
              new Date(b.dateRecommended).getTime() - new Date(a.dateRecommended).getTime()
            );

          console.log(`✅ После добавления: ${uniqueWorkouts.length} уникальных тренировок`);
          return { workouts: uniqueWorkouts };
        }),

      addWorkout: (workout) =>
        set((state) => {
          const key = getWorkoutKey(workout);
          const exists = state.workouts.some(w => getWorkoutKey(w) === key);

          if (exists) {
            console.log('⚠️ Тренировка уже существует:', workout.title);
            return state;
          }

          return { workouts: [workout, ...state.workouts] };
        }),

      updateWorkout: (workoutId, updates) =>
        set((state) => ({
          workouts: state.workouts.map(w =>
            w.id === workoutId ? { ...w, ...updates } : w
          )
        })),

      markAsCompleted: (workoutId) =>
        set((state) => ({
          workouts: state.workouts.map(w =>
            w.id === workoutId
              ? {
                ...w,
                completed: true,
                dateCompleted: new Date().toISOString()
              }
              : w
          )
        })),

      toggleCompleted: (workoutId) =>
        set((state) => ({
          workouts: state.workouts.map(w => w.id === workoutId
            ? { ...w, completed: !w.completed, dateCompleted: !w.completed ? new Date().toISOString() : undefined }
            : w)
        })),

      togglePlannedForToday: (workoutId) =>
        set((state) => ({
          workouts: state.workouts.map(w => w.id === workoutId
            ? { ...w, plannedForToday: !w.plannedForToday }
            : w)
        })),

      removeWorkout: (workoutId) =>
        set((state) => ({ workouts: state.workouts.filter(w => w.id !== workoutId) })),

      clearWorkouts: () => set({ workouts: [] }),

      removeDuplicates: () =>
        set((state) => {
          const uniqueMap = new Map();
          state.workouts.forEach(workout => {
            const key = getWorkoutKey(workout);
            if (!uniqueMap.has(key)) {
              uniqueMap.set(key, workout);
            }
          });
          const uniqueWorkouts = Array.from(uniqueMap.values());
          console.log(`🧹 Удалено дубликатов: ${state.workouts.length - uniqueWorkouts.length}`);
          return { workouts: uniqueWorkouts };
        }),

      // Геттеры
      getWorkoutsByGoal: (goal) => {
        return get().workouts.filter(w => w.goal === goal);
      },

      getWorkoutsByCategory: (category) => {
        return get().workouts.filter(w => w.category === category);
      },

      getWorkoutsByDifficulty: (difficulty) => {
        return get().workouts.filter(w => w.difficulty === difficulty);
      },

      getFilteredWorkouts: (filters) => {
        let filtered = [...get().workouts];

        if (filters?.difficulty) {
          filtered = filtered.filter(w => w.difficulty === filters.difficulty);
        }
        if (filters?.category) {
          filtered = filtered.filter(w => w.category === filters.category);
        }
        if (filters?.goal) {
          filtered = filtered.filter(w => w.goal === filters.goal);
        }
        if (filters?.completed !== undefined) {
          filtered = filtered.filter(w => w.completed === filters.completed);
        }
        if (filters?.search) {
          const searchLower = filters.search.toLowerCase();
          filtered = filtered.filter(w =>
            w.title.toLowerCase().includes(searchLower) ||
            w.description.toLowerCase().includes(searchLower)
          );
        }

        return filtered.sort((a, b) =>
          new Date(b.dateRecommended).getTime() - new Date(a.dateRecommended).getTime()
        );
      },

      getCompletedWorkouts: () => {
        return get().workouts.filter(w => w.completed);
      },

      getRecentWorkouts: (limit = 5) => {
        return [...get().workouts]
          .sort((a, b) =>
            new Date(b.dateRecommended).getTime() - new Date(a.dateRecommended).getTime()
          )
          .slice(0, limit);
      },

      getRandomWorkouts: (count: number) => {
        const workouts = get().workouts;
        if (workouts.length === 0) return [];

        // Перемешиваем массив
        const shuffled = [...workouts].sort(() => 0.5 - Math.random());
        return shuffled.slice(0, Math.min(count, workouts.length));
      },

      getTotalCaloriesBurned: () => {
        return get().workouts
          .filter(w => w.completed && w.calories)
          .reduce((sum, w) => sum + (w.calories || 0), 0);
      },

      getTotalWorkoutsCompleted: () => {
        return get().workouts.filter(w => w.completed).length;
      },

      getWorkoutsByDate: (date) => {
        return get().workouts.filter(w =>
          w.dateRecommended.startsWith(date) ||
          (w.dateCompleted && w.dateCompleted.startsWith(date))
        );
      }
    }),
    {
      name: 'workout-storage',
      storage: createJSONStorage(() => AsyncStorage),
      // При загрузке из хранилища можно выполнить дедупликацию
      onRehydrateStorage: () => (state) => {
        if (state) {
          console.log('🔄 Загрузка тренировок из хранилища...');
          // Можно вызвать removeDuplicates при необходимости
          state.removeDuplicates();
        }
      },
    }
  )
);
