export interface AnalysisResult {
    healthScore: number;
    bmi: number;
    bmiCategory: string;
    analysis: {
        steps?: { value: number; message: string };
        heart_rate?: { value: number; message: string };
        sleep?: { value: number; message: string };
        calories?: { value: number; message: string };
        distance?: { value: number; message: string };
    };
    recommendation: string;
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
    userInfo?: {
        name: string;
    };
}

const formatMetricCount = (label: string, count?: number) => {
    const days = count || 0;
    return `${label}: ${days} дн.`;
};

export const formatAnalysisMessage = (result: AnalysisResult, userName: string): string => {
    const { healthScore, bmi, bmiCategory, analysis, recommendation, data_stats, dataQuality } = result;
    const name = result.userInfo?.name || userName || 'Готово';
    const metricDays = dataQuality?.metricDays || {};
    const availableMetrics = dataQuality?.availableMetrics || [];
    const missingMetrics = dataQuality?.missingMetrics || [];

    let message = `${name}, я проанализировал загруженные данные.\n\n`;
    message += `Итог\n`;
    message += `- Health Score: ${healthScore}/100\n`;
    message += `- ИМТ: ${bmi} (${getBMICategoryText(bmiCategory)})\n`;

    if (data_stats) {
        message += `- Период: ${data_stats.total_days} дн. (${data_stats.date_range.from} - ${data_stats.date_range.to})\n`;
    }

    if (dataQuality) {
        message += `\nДанные\n`;
        message += `- Найдено: ${availableMetrics.length ? availableMetrics.join(', ') : 'нет полезных метрик'}\n`;
        message += `- Покрытие: ${[
            formatMetricCount('шаги', metricDays.steps),
            formatMetricCount('калории', metricDays.calories),
            formatMetricCount('пульс', metricDays.heart_rate),
            formatMetricCount('сон', metricDays.sleep),
            formatMetricCount('дистанция', metricDays.distance),
        ].join('; ')}\n`;

        if (missingMetrics.length) {
            message += `- Не хватило данных: ${missingMetrics.join(', ')}\n`;
        }
    }

    message += `\nМетрики\n`;
    if (analysis?.steps) {
        message += `- Шаги: ${analysis.steps.message}\n`;
    }
    if (analysis?.heart_rate) {
        message += `- Пульс: ${analysis.heart_rate.message}\n`;
    }
    if (analysis?.sleep) {
        message += `- Сон: ${analysis.sleep.message}\n`;
    }
    if (analysis?.calories) {
        message += `- Калории: ${analysis.calories.message}\n`;
    }
    if (analysis?.distance) {
        message += `- Дистанция: ${analysis.distance.message}\n`;
    }

    message += `\nРекомендация\n${recommendation}\n\n`;
    message += `Теперь можно выбрать цель ниже или задать мне вопрос по этим данным.`;

    return message;
};

export const formatRecommendationsMessage = (result: any): string => {
    const goalMap: Record<string, string> = {
        lose_weight: 'похудение',
        gain_mass: 'набор мышечной массы',
        maintain: 'поддержание формы',
    };
    const goalText = goalMap[result.goal] || result.goal;

    let message = `План для цели: ${goalText}\n\n`;

    if (Array.isArray(result.recommendations) && result.recommendations.length > 0) {
        message += `Рекомендации\n`;
        result.recommendations.forEach((rec: string, index: number) => {
            message += `${index + 1}. ${rec}\n`;
        });
    }

    if (result.weeklyPlan && Object.keys(result.weeklyPlan).length > 0) {
        message += `\nНедельный план\n`;

        const days: Record<string, string> = {
            monday: 'Пн',
            tuesday: 'Вт',
            wednesday: 'Ср',
            thursday: 'Чт',
            friday: 'Пт',
            saturday: 'Сб',
            sunday: 'Вс',
        };

        Object.entries(days).forEach(([key, label]) => {
            if (result.weeklyPlan[key]) {
                message += `- ${label}: ${result.weeklyPlan[key]}\n`;
            }
        });

        if (result.weeklyPlan.recommendation) {
            message += `\nСовет: ${result.weeklyPlan.recommendation}\n`;
        }
    }

    return message;
};

export const getBMICategoryText = (category: string): string => {
    const categories: Record<string, string> = {
        underweight: 'недостаточный вес',
        normal: 'норма',
        overweight: 'избыточный вес',
        obese: 'ожирение',
    };
    return categories[category] || category;
};

export const GOAL_OPTIONS = [
    { id: '1', text: 'Похудеть', value: 'lose_weight' },
    { id: '2', text: 'Набрать массу', value: 'gain_mass' },
    { id: '3', text: 'Поддерживать форму', value: 'maintain' },
];

export const NEXT_STEP_OPTIONS = [
    { id: 'restart', text: 'Новый анализ', value: 'restart' },
    { id: 'another', text: 'Другая цель', value: 'another_goal' },
];
