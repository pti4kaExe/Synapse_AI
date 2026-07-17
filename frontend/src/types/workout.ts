// src/types/workout.ts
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

export interface Exercise {
    name: string;
    sets?: number;
    reps?: string;
    duration?: string;
    rest?: string;
    description: string;
}

export interface WorkoutFilters {
    difficulty?: 'light' | 'medium' | 'hard';
    category?: string;
    goal?: string;
    completed?: boolean;
    search?: string;
}

// Маппинг для иконок тренировок
export const WORKOUT_ICONS = {
    strength: '💪',
    cardio: '🏃',
    full_body: '🤸',
    yoga: '🧘',
    custom: '🎯',
} as const;

// Маппинг для сложности
export const DIFFICULTY_LABELS = {
    light: 'Легкая',
    medium: 'Средняя',
    hard: 'Сложная',
} as const;

// Маппинг для категорий
export const CATEGORY_LABELS = {
    strength: 'Силовая',
    cardio: 'Кардио',
    full_body: 'Все тело',
    yoga: 'Йога',
    custom: 'Другое',
} as const;
