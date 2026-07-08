// src/store/userStore.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { HealthAnalysis } from '@/src/service/healthApi';

export interface UserData {
    id?: number | string;
    googleId?: string;
    avatarUrl?: string;
    authProvider?: 'email' | 'google' | 'apple';
    name: string;
    email: string;
    phone?: string;
    gender: 'male' | 'female' | null;
    age: string;
    weight: string;
    height: string;
    healthGoal: string;
}

export interface AnalysisData {
    lastAnalysis: HealthAnalysis | null;
    analysisHistory: HealthAnalysis[];
}

export interface UserStore {
    user: UserData | null;
    token: string | null;
    isLoading: boolean;

    lastAnalysis: HealthAnalysis | null;
    analysisHistory: HealthAnalysis[];

    setUser: (user: UserData) => void;
    setAuth: (user: UserData, token: string) => void;
    updateUser: (data: Partial<UserData>) => void;
    clearUser: () => void;

    setLastAnalysis: (analysis: HealthAnalysis) => void;
    addToHistory: (analysis: HealthAnalysis) => void;
    clearHistory: () => void;

    getUserProfile: () => {
        age: number;
        height: number;
        weight: number;
        gender: 'male' | 'female';
    } | null;
}

export const useUserStore = create<UserStore>()(
    persist(
        (set, get) => ({
            user: null,
            token: null,
            isLoading: false,
            lastAnalysis: null,
            analysisHistory: [],
            setUser: (user) => set({ user }),
            setAuth: (user, token) => set({ user, token }),

            updateUser: (data) =>
                set((state) => ({
                    user: state.user ? { ...state.user, ...data } : null
                })),

            clearUser: () => set({ user: null, token: null, lastAnalysis: null, analysisHistory: [] }),

            setLastAnalysis: (analysis) =>
                set((state) => ({
                    lastAnalysis: analysis,
                    analysisHistory: [analysis, ...state.analysisHistory].slice(0, 50)
                })),

            addToHistory: (analysis) =>
                set((state) => ({
                    analysisHistory: [analysis, ...state.analysisHistory].slice(0, 50)
                })),

            clearHistory: () => set({ analysisHistory: [], lastAnalysis: null }),

            getUserProfile: () => {
                const state = get();
                if (!state.user) return null;

                return {
                    age: parseInt(state.user.age) || 0,
                    height: parseFloat(state.user.height) || 0,
                    weight: parseFloat(state.user.weight) || 0,
                    gender: state.user.gender || 'male',
                };
            },
        }),
        {
            name: 'user-storage',
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);
