// src/services/healthApi.ts (обновленная версия)
import axios from 'axios';
import { API_URL } from '@/src/api/config';
export interface UserProfile {
    name?: string;
    age: number;
    height: number;
    weight: number;
    gender: 'male' | 'female';
    healthGoal?: string;
}

export interface HealthAnalysis {
    success: boolean;
    healthScore: number;
    bmi: number;
    bmiCategory: string;
    analysis: {
        steps?: { value: number; status: string; message: string };
        heart_rate?: { value: number; status: string; message: string };
        calories?: { value: number; status: string; message: string };
        sleep?: { value: number; status: string; message: string };
    };
    anomalies: any;
    recommendation: string;
    message: string;
    data_stats?: {
        total_days: number;
        date_range: { from: string; to: string };
    };
    dataQuality?: {
        totalDays: number;
        metricDays: Record<string, number>;
        availableMetrics: string[];
        missingMetrics: string[];
        hasRealData: boolean;
    };
    timestamp: string;
    userInfo?: {
        name: string;
        goal: string;
    };
}

export interface RecommendationResponse {
    workoutPlan: any[];
    success: boolean;
    goal: string;
    recommendations: string[];
    weeklyPlan: Record<string, string>;
    personalized: boolean;
    message: string;
    options?: Array<{ id: string; text: string; value: string }>;
}

export interface FileInfo {
    uri: string;
    name: string;
    size?: number;
    mimeType?: string;
}

// Создаем экземпляр axios с базовыми настройками
export interface ChatHistoryMessage {
    role: 'user' | 'assistant';
    content: string;
}

export interface AuthUser {
    id: string;
    name: string;
    email: string;
    gender: 'male' | 'female' | null;
    age: string;
    weight: string;
    height: string;
    healthGoal: string;
    authProvider?: 'email' | 'google' | 'apple';
    avatarUrl?: string;
}

export interface AuthResponse {
    success: boolean;
    user: AuthUser;
    token: string;
    message: string;
}

export interface ProfileResponse {
    success: boolean;
    user: AuthUser;
    message: string;
}

export interface ChatResponse {
    success: boolean;
    message: string;
    timestamp: string;
}

export interface NutritionMeal {
    time: string;
    title: string;
    description: string;
    calories: number;
    protein: number;
    tag: string;
}

export interface NutritionPlanResponse {
    success: boolean;
    source: 'ai' | 'local';
    calorieTarget: number;
    macros: {
        protein: number;
        fat: number;
        carbs: number;
    };
    waterTarget: number;
    meals: NutritionMeal[];
    advice: string;
    disclaimer: string;
}

export interface WorkoutLinkSuggestion {
    success: boolean;
    url: string;
    title: string;
    description: string;
    durationMinutes: number;
    difficulty: 'light' | 'medium' | 'hard';
    estimatedCalories: number;
    calorieRange: string;
    exercises: string[];
    warning: string;
}

const api = axios.create({
    baseURL: API_URL,
    timeout: 60000,
    headers: {
        'Accept': 'application/json',
    },
});

// Интерцептор для логирования запросов
api.interceptors.request.use(request => {
    console.log('📤 Request:', request.method?.toUpperCase(), `${request.baseURL}${request.url}`);
    return request;
});

api.interceptors.response.use(
    response => {
        console.log('📥 Response:', response.status, response.config.url);
        return response;
    },
    error => {
        console.log('❌ Response Error:', error.message);
        return Promise.reject(error);
    }
);

class HealthApi {
    private baseUrl: string;

    constructor() {
        this.baseUrl = API_URL || '';
    }

    /**
     * Проверка соединения с сервером
     */
    async testConnection(): Promise<boolean> {
        try {
            const response = await api.get('/health');
            return response.status === 200;
        } catch (error) {
            console.error('❌ Connection test failed:', error);
            return false;
        }
    }

    /**
     * Загрузить CSV файлы (отдельно, без анализа)
     */
    async uploadFiles(files: FileInfo[]): Promise<any> {
        const formData = new FormData();

        files.forEach((file) => {
            formData.append('files', {
                uri: file.uri,
                type: file.mimeType || 'text/csv',
                name: file.name,
            } as any);
        });

        try {
            const response = await api.post('/upload-multiple', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
                onUploadProgress: (progressEvent) => {
                    if (progressEvent.total) {
                        const percentCompleted = Math.round(
                            (progressEvent.loaded * 100) / progressEvent.total
                        );
                        console.log(`📤 Upload progress: ${percentCompleted}%`);
                    }
                },
            });

            return response.data;
        } catch (error) {
            this.handleError(error, 'Ошибка загрузки файлов');
        }
    }

    /**
     * Анализ данных с уже загруженными файлами
     */
    async analyzeData(
        profile: UserProfile,
        files: any[],
        userId: string
    ): Promise<HealthAnalysis> {
        try {
            const response = await api.post<HealthAnalysis>('/analyze', {
                profile,
                files,
                userId,
            });

            return response.data;
        } catch (error) {
            return this.handleError(error, 'Ошибка анализа данных');
        }
    }

    /**
     * Загрузить файлы и сразу проанализировать (комбинированный метод)
     */
    async uploadAndAnalyze(
        userId: string,
        userProfile: UserProfile,
        files: {
            activity?: FileInfo;
            heartrate?: FileInfo;
            sleep?: FileInfo;
        }
    ): Promise<HealthAnalysis> {
        const formData = new FormData();

        // Добавляем профиль пользователя
        formData.append('height', userProfile.height.toString());
        formData.append('weight', userProfile.weight.toString());
        formData.append('age', userProfile.age.toString());
        formData.append('gender', userProfile.gender);
        if (userProfile.name) formData.append('name', userProfile.name);
        if (userProfile.healthGoal) formData.append('healthGoal', userProfile.healthGoal);

        // Добавляем файлы
        if (files.activity) {
            formData.append('activity_file', {
                uri: files.activity.uri,
                type: files.activity.mimeType || 'text/csv',
                name: files.activity.name || 'activity.csv',
            } as any);
        }

        if (files.heartrate) {
            formData.append('heartrate_file', {
                uri: files.heartrate.uri,
                type: files.heartrate.mimeType || 'text/csv',
                name: files.heartrate.name || 'heartrate.csv',
            } as any);
        }

        if (files.sleep) {
            formData.append('sleep_file', {
                uri: files.sleep.uri,
                type: files.sleep.mimeType || 'text/csv',
                name: files.sleep.name || 'sleep.csv',
            } as any);
        }

        try {
            const response = await api.post<HealthAnalysis>(
                `/analyze-from-upload/${userId}`,
                formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                    onUploadProgress: (progressEvent) => {
                        if (progressEvent.total) {
                            const percentCompleted = Math.round(
                                (progressEvent.loaded * 100) / progressEvent.total
                            );
                            console.log(`📤 Upload progress: ${percentCompleted}%`);
                        }
                    },
                }
            );

            return response.data;
        } catch (error) {
            return this.handleError(error, 'Ошибка загрузки и анализа');
        }
    }

    /**
     * Получить рекомендации по цели
     */
    async getRecommendations(
        goal: string,
        userProfile: UserProfile,
        healthHistory: any[] = []
    ): Promise<RecommendationResponse> {
        try {
            const response = await api.post<RecommendationResponse>(
                '/recommend',
                {
                    goal,
                    userProfile,
                    healthHistory,
                },
                {
                    headers: {
                        'Content-Type': 'application/json',
                    },
                }
            );

            return response.data;
        } catch (error) {
            return this.handleError(error, 'Ошибка получения рекомендаций');
        }
    }

    /**
     * Получить историю анализов пользователя
     */
    async getAnalysisHistory(userId: string): Promise<HealthAnalysis[]> {
        try {
            const response = await api.get<HealthAnalysis[]>(`/analyses/${userId}`);
            return response.data;
        } catch (error) {
            return this.handleError(error, 'Ошибка получения истории');
        }
    }

    /**
     * Обработка ошибок (вспомогательный метод)
     */
    async sendChatMessage(
        message: string,
        userProfile: UserProfile,
        analysisContext: any,
        chatHistory: ChatHistoryMessage[] = []
    ): Promise<ChatResponse> {
        try {
            const response = await api.post<ChatResponse>(
                '/chat',
                {
                    message,
                    userProfile,
                    analysisContext,
                    chatHistory,
                },
                {
                    headers: {
                        'Content-Type': 'application/json',
                    },
                }
            );

            return response.data;
        } catch (error) {
            return this.handleError(error, 'Не удалось получить ответ AI');
        }
    }

    async generateNutritionPlan(
        userProfile: UserProfile,
        latestAnalysis: HealthAnalysis | null = null
    ): Promise<NutritionPlanResponse> {
        try {
            const response = await api.post<NutritionPlanResponse>(
                '/nutrition/generate',
                {
                    userProfile,
                    latestAnalysis,
                },
                {
                    headers: {
                        'Content-Type': 'application/json',
                    },
                }
            );

            return response.data;
        } catch (error) {
            return this.handleError(error, 'Не удалось сгенерировать рацион');
        }
    }

    async analyzeWorkoutLink(url: string, userProfile: UserProfile, note?: string): Promise<WorkoutLinkSuggestion> {
        try {
            const response = await api.post<WorkoutLinkSuggestion>('/workouts/from-link', {
                url,
                userProfile,
                note,
            });
            return response.data;
        } catch (error) {
            return this.handleError(error, 'Не удалось проанализировать тренировку по ссылке');
        }
    }

    async register(name: string, email: string, password: string): Promise<AuthResponse> {
        try {
            const response = await api.post<AuthResponse>('/auth/register', {
                name,
                email,
                password,
            });

            return response.data;
        } catch (error) {
            return this.handleError(error, 'Не удалось создать аккаунт');
        }
    }

    async login(email: string, password: string): Promise<AuthResponse> {
        for (let attempt = 0; attempt < 2; attempt += 1) {
            try {
                const response = await api.post<AuthResponse>('/auth/login', {
                    email: email.trim().toLowerCase(),
                    password,
                });

                return response.data;
            } catch (error) {
                const isNetworkFailure = axios.isAxiosError(error) && !error.response;

                if (isNetworkFailure && attempt === 0) {
                    await new Promise(resolve => setTimeout(resolve, 1200));
                    continue;
                }

                return this.handleError(error, 'Не удалось войти');
            }
        }

        throw new Error('Не удалось войти');
    }

    async updateProfile(userId: string, profile: Partial<AuthUser>): Promise<ProfileResponse> {
        try {
            const response = await api.patch<ProfileResponse>(`/users/${userId}/profile`, profile);
            return response.data;
        } catch (error) {
            return this.handleError(error, 'Не удалось сохранить профиль');
        }
    }

    private handleError(error: any, defaultMessage: string): never {
        if (axios.isAxiosError(error)) {
            if (error.code === 'ECONNABORTED') {
                throw new Error('⏱️ Превышено время ожидания. Проверьте соединение с сервером.');
            }
            if (!error.response) {
                throw new Error('Нет связи с сервером. Проверьте интернет, временно отключите блокировщик или попробуйте другую сеть.');
            }
            throw new Error(error.response.data?.detail || error.response.data?.message || defaultMessage);
        }
        console.error('❌ API Error:', error);
        throw new Error(defaultMessage);
    }

    /**
     * Получить базовый URL (для отладки)
     */
    getBaseUrl(): string {
        return this.baseUrl;
    }
}

// Создаем и экспортируем единственный экземпляр
const healthApi = new HealthApi();
export default healthApi;
