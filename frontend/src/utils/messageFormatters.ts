// src/utils/messageFormatters.ts
export interface AnalysisResult {
    healthScore: number;
    bmi: number;
    bmiCategory: string;
    analysis: {
        steps?: { value: number; message: string };
        heart_rate?: { value: number; message: string };
        sleep?: { value: number; message: string };
        calories?: { value: number; message: string };
    };
    recommendation: string;
    data_stats?: {
        total_days: number;
        date_range: { from: string; to: string };
    };
    userInfo?: {
        name: string;
    };
}

/**
 * Форматирование сообщения с результатами анализа
 * Исправлено: убрано дублирование, теперь используется только message с сервера
 */
export const formatAnalysisMessage = (result: AnalysisResult, userName: string): string => {
    const { healthScore, bmi, bmiCategory, analysis, recommendation, data_stats } = result;
    const name = result.userInfo?.name || userName;

    let message = `👋 ${name}, вот результаты анализа ваших данных:\n\n`;
    message += `✦ Общий показатель здоровья: ${healthScore}/100\n`;
    message += `✦ Индекс массы тела (ИМТ): ${bmi} (${getBMICategoryText(bmiCategory)})\n\n`;

    // Используем только message с сервера, без дублирования значения
    if (analysis?.steps) {
        message += `✦ Шаги: ${analysis.steps.message}\n`;
    }
    if (analysis?.heart_rate) {
        message += `✦ Пульс: ${analysis.heart_rate.message}\n`;
    }
    if (analysis?.sleep) {
        message += `✦ Сон: ${analysis.sleep.message}\n`;
    }
    if (analysis?.calories) {
        message += `✦ Калории: ${analysis.calories.message}\n`;
    }

    if (data_stats) {
        message += `\n📅Период анализа: ${data_stats.total_days} дней (с ${data_stats.date_range.from} по ${data_stats.date_range.to})\n`;
    }

    message += `\n💡 Персональная рекомендация:\n${recommendation}\n\n`;
    message += `Теперь выберите вашу цель, и я составлю персонализированный план тренировок! 🎯`;

    return message;
};

/**
 * Форматирование сообщения с рекомендациями
 */
export const formatRecommendationsMessage = (result: any): string => {
    const goalMap: Record<string, string> = {
        'lose_weight': 'похудение',
        'gain_mass': 'набор мышечной массы',
        'maintain': 'поддержание формы'
    };
    const goalText = goalMap[result.goal] || result.goal;

    let message = `🎯 План для цели "${goalText}"\n\n`;
    message += `📋 Рекомендации:\n`;

    result.recommendations.forEach((rec: string, index: number) => {
        message += `${index + 1}. ${rec}\n`;
    });

    if (result.weeklyPlan && Object.keys(result.weeklyPlan).length > 0) {
        message += `\n📅 Недельный план тренировок:\n`;

        const days = ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС'];
        let dayIndex = 0;

        Object.entries(result.weeklyPlan).forEach(([key, value]) => {
            if (key !== 'goal' && key !== 'focus' && key !== 'recommendation') {
                message += `✦ ${days[dayIndex] || key}: ${value}\n`;
                dayIndex++;
            }
        });

        if (result.weeklyPlan.recommendation) {
            message += `\n💪 Совет: ${result.weeklyPlan.recommendation}\n`;
        }
    }

    return message;
};

/**
 * Получение текстового описания категории BMI
 */
export const getBMICategoryText = (category: string): string => {
    const categories: Record<string, string> = {
        'underweight': 'недостаточный вес',
        'normal': 'норма',
        'overweight': 'избыточный вес',
        'obese': 'ожирение'
    };
    return categories[category] || category;
};

/**
 * Константы с опциями целей
 */
export const GOAL_OPTIONS = [
    { id: '1', text: '🔥 Похудеть', value: 'lose_weight' },
    { id: '2', text: '💪 Набрать массу', value: 'gain_mass' },
    { id: '3', text: '✨ Поддерживать форму', value: 'maintain' }
];

export const NEXT_STEP_OPTIONS = [
    { id: 'restart', text: '🔄 Новый анализ', value: 'restart' },
    { id: 'another', text: '🎯 Другая цель', value: 'another_goal' }
];