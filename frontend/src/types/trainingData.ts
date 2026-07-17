import { Href } from "expo-router";
import TRENING_ICON from "../../assets/images/Volleyball.png"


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

export const popularTrainings = [
    {
        id: "1",
        title: "Утренняя пробежка",
        duration: "30 мин",
        calories: "250 kcal",
        difficulty: "Средний" as const,
        icon: TRENING_ICON,
        route: "/(training)/medium" as Href,
    },
    {
        id: "2",
        title: "Силовая тренировка",
        duration: "45 мин",
        calories: "320 kcal",
        difficulty: "Сложный" as const,
        icon: TRENING_ICON,
        route: "/(training)/hard" as Href,
    },
    {
        id: "3",
        title: "Вечерняя йога",
        duration: "20 мин",
        calories: "120 kcal",
        difficulty: "Легкий" as const,
        icon: TRENING_ICON,
        route: "/(training)/light" as Href,
    },
];
