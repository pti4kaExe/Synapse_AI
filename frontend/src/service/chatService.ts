// src/services/chatService.ts
import healthApi, { UserProfile, HealthAnalysis, RecommendationResponse } from './healthApi';

class ChatService {
    /**
     * Отправка данных для анализа
     */
    async analyzeData(profile: UserProfile, files: any[], userId: string): Promise<HealthAnalysis> {
        try {
            console.log('📤 Отправляем запрос на анализ через healthApi...');
            const result = await healthApi.analyzeData(profile, files, userId);
            return result;
        } catch (error) {
            console.error('❌ Ошибка анализа:', error);
            throw error;
        }
    }

    /**
     * Получение рекомендаций по цели
     */
    async getRecommendations(goal: string, profile: UserProfile): Promise<RecommendationResponse> {
        try {
            console.log('📤 Запрос рекомендаций для цели:', goal);

            const result = await healthApi.getRecommendations(goal, profile, []);

            return result;
        } catch (error) {
            console.error('❌ Ошибка получения рекомендаций:', error);
            throw error;
        }
    }

    /**
     * Проверка соединения с сервером
     */
    async testConnection(): Promise<boolean> {
        return healthApi.testConnection();
    }

    /**
     * Получить базовый URL (для отладки)
     */
    getBaseUrl(): string {
        return healthApi.getBaseUrl();
    }
}

export default new ChatService();