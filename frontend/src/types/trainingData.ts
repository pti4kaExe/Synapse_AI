import { Href } from "expo-router";
import RUNNING_ICON from "../../assets/images/Running.png"
import WALK_ICON from "../../assets/images/Walking.png"
import RIDE_ICON from "../../assets/images/Cycling.png"
import JUMPING_ICON from "../../assets/images/Jumping.png"
import TREADMILL_ICON from "../../assets/images/Treadmill.png"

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

export const sportIcons = [
    {
        id: "running",
        title: "Бег",
        icon: RUNNING_ICON,
        screen: "/(sports)/running" as Href,
        color: "#FF6B6B",
    },
    {
        id: "walk",
        title: "Ходьба",
        icon: WALK_ICON,
        screen: "/(sports)/walk" as Href,
        color: "#4ECDC4",
    },
    {
        id: "ride",
        title: "Велосипед",
        icon: RIDE_ICON,
        screen: "/(sports)/cycling" as Href,
        color: "#45B7D1",
    },
    {
        id: "jumping",
        title: "Скакалка",
        icon: JUMPING_ICON,
        screen: "/(sports)/jumping" as Href,
        color: "#96CEB4",
    },
    {
        id: "treadmill",
        title: "Дорожка",
        icon: TREADMILL_ICON,
        screen: "/(sports)/treadmill" as Href,
        color: "#FFB347",
    },
];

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