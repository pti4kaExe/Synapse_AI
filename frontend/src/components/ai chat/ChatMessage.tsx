// src/components/ai/ChatMessage.tsx
import React from 'react';
import { Pressable, View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/src/themes/Context';
import { createTextStyles } from '@/src/constants/TextStyles';
import { GlassView } from '../common/GlassView';
import GoalOptionButton, { GoalOption } from './GoalOptionButton';
import { AnalysisResult, getBMICategoryText } from '@/src/utils/messageFormatters';
import { RecommendationResponse, WorkoutLinkSuggestion } from '@/src/service/healthApi';

export type MessageType = 'user' | 'assistant' | 'options' | 'analysis' | 'recommendations' | 'workout-link';

export interface Message {
    id: string;
    type: MessageType;
    content: string;
    timestamp: Date;
    options?: GoalOption[];
    analysisResult?: AnalysisResult;
    recommendationResult?: RecommendationResponse;
    workoutSuggestion?: WorkoutLinkSuggestion;
    workoutSaved?: boolean;
}

interface ChatMessageProps {
    message: Message;
    onOptionSelect?: (option: GoalOption) => void;
    onSaveWorkout?: (messageId: string, suggestion: WorkoutLinkSuggestion) => void;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message, onOptionSelect, onSaveWorkout }) => {
    const { theme } = useTheme();
    const FONTS = createTextStyles(theme);
    const styles = createStyles(theme, FONTS);
    const isUser = message.type === 'user';
    const isAssistant = message.type === 'assistant';
    const isOptions = message.type === 'options';
    const isAnalysis = message.type === 'analysis';
    const isRecommendations = message.type === 'recommendations';
    const isWorkoutLink = message.type === 'workout-link';

    const goalLabel: Record<string, string> = {
        lose_weight: 'Похудение',
        gain_mass: 'Набор массы',
        maintain: 'Поддержание формы',
    };

    const weekDays: Array<[string, string]> = [
        ['monday', 'Пн'],
        ['tuesday', 'Вт'],
        ['wednesday', 'Ср'],
        ['thursday', 'Чт'],
        ['friday', 'Пт'],
        ['saturday', 'Сб'],
        ['sunday', 'Вс'],
    ];

    const renderMetric = (label: string, value: string, status?: string) => (
        <View style={styles.metricRow}>
            <Text style={styles.metricLabel}>{label}</Text>
            <Text style={styles.metricValue}>{value}</Text>
            {status ? <Text style={styles.metricStatus}>{status}</Text> : null}
        </View>
    );

    const renderAnalysisCard = (result: AnalysisResult) => {
        const metricDays = result.dataQuality?.metricDays || {};
        const availableMetrics = result.dataQuality?.availableMetrics || [];
        const missingMetrics = result.dataQuality?.missingMetrics || [];
        const score = Math.max(0, Math.min(100, result.healthScore || 0));

        return (
            <GlassView style={styles.analysisCard}>
                <View style={styles.analysisHeader}>
                    <View>
                        <Text style={styles.analysisEyebrow}>Synapse AI</Text>
                        <Text style={styles.analysisTitle}>Анализ готов</Text>
                    </View>
                    <View style={styles.scoreBadge}>
                        <Text style={styles.scoreValue}>{score}</Text>
                        <Text style={styles.scoreLabel}>/100</Text>
                    </View>
                </View>

                <View style={styles.scoreTrack}>
                    <View style={[styles.scoreFill, { width: `${score}%` }]} />
                </View>

                <View style={styles.summaryGrid}>
                    <View style={styles.summaryItem}>
                        <Text style={styles.summaryLabel}>ИМТ</Text>
                        <Text style={styles.summaryValue}>{result.bmi}</Text>
                        <Text style={styles.summaryHint}>{getBMICategoryText(result.bmiCategory)}</Text>
                    </View>
                    <View style={styles.summaryItem}>
                        <Text style={styles.summaryLabel}>Период</Text>
                        <Text style={styles.summaryValue}>{result.data_stats?.total_days || result.dataQuality?.totalDays || 0}</Text>
                        <Text style={styles.summaryHint}>дней</Text>
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Данные</Text>
                    <Text style={styles.sectionText}>
                        {availableMetrics.length ? `Найдено: ${availableMetrics.join(', ')}` : 'Полезные метрики не найдены'}
                    </Text>
                    {missingMetrics.length ? (
                        <Text style={styles.warningText}>Не хватило: {missingMetrics.join(', ')}</Text>
                    ) : null}
                </View>

                <View style={styles.metricList}>
                    {renderMetric('Шаги', `${metricDays.steps || 0} дн.`, result.analysis?.steps?.message)}
                    {renderMetric('Расход', `${metricDays.calories || 0} дн.`, result.analysis?.calories?.message)}
                    {renderMetric('Пульс', `${metricDays.heart_rate || 0} дн.`, result.analysis?.heart_rate?.message)}
                    {renderMetric('Сон', `${metricDays.sleep || 0} дн.`, result.analysis?.sleep?.message)}
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Рекомендация</Text>
                    <Text style={styles.sectionText}>{result.recommendation}</Text>
                </View>

                <Text style={styles.disclaimerText}>
                    Synapse AI не является врачом. Рекомендации носят информационный характер и не заменяют консультацию специалиста.
                </Text>

                <Text style={styles.timestamp}>
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Text>
            </GlassView>
        );
    };

    const renderRecommendationsCard = (result: RecommendationResponse) => {
        const savedCount = Array.isArray(result.workoutPlan) ? result.workoutPlan.length : 0;
        const recommendations = Array.isArray(result.recommendations) ? result.recommendations.slice(0, 5) : [];

        return (
            <GlassView style={styles.planCard}>
                <View style={styles.planHeader}>
                    <View>
                        <Text style={styles.analysisEyebrow}>План тренировок</Text>
                        <Text style={styles.analysisTitle}>{goalLabel[result.goal] || result.goal}</Text>
                    </View>
                    <View style={styles.planBadge}>
                        <Text style={styles.planBadgeValue}>{savedCount}</Text>
                        <Text style={styles.planBadgeLabel}>трен.</Text>
                    </View>
                </View>

                <Text style={styles.disclaimerText}>
                    План создан AI и не является медицинским назначением. Остановитесь при ухудшении самочувствия.
                </Text>

                {recommendations.length > 0 && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Главные рекомендации</Text>
                        {recommendations.map((item, index) => (
                            <View key={`${index}-${item}`} style={styles.tipRow}>
                                <Text style={styles.tipIndex}>{index + 1}</Text>
                                <Text style={styles.tipText}>{item}</Text>
                            </View>
                        ))}
                    </View>
                )}

                {result.weeklyPlan && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Неделя</Text>
                        <View style={styles.weekList}>
                            {weekDays.map(([key, label]) => {
                                const value = result.weeklyPlan[key];
                                if (!value) return null;

                                return (
                                    <View key={key} style={styles.weekRow}>
                                        <Text style={styles.weekDay}>{label}</Text>
                                        <Text style={styles.weekText}>{value}</Text>
                                    </View>
                                );
                            })}
                        </View>
                    </View>
                )}

                {result.weeklyPlan?.recommendation ? (
                    <View style={styles.planNote}>
                        <Text style={styles.planNoteText}>{result.weeklyPlan.recommendation}</Text>
                    </View>
                ) : null}

                <Text style={styles.savedText}>
                    {savedCount > 0
                        ? `Сохранено в раздел тренировок: ${savedCount}`
                        : 'План готов. Можно уточнить его в чате.'}
                </Text>

                <Text style={styles.timestamp}>
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Text>
            </GlassView>
        );
    };

    const renderWorkoutLinkCard = (result: WorkoutLinkSuggestion) => (
        <GlassView style={styles.linkWorkoutCard}>
            <Text style={styles.analysisEyebrow}>Тренировка по ссылке</Text>
            <Text style={styles.analysisTitle}>{result.title}</Text>
            <Text style={styles.linkDescription}>{result.description}</Text>
            <View style={styles.linkStats}>
                <View style={styles.linkStat}><Text style={styles.linkStatValue}>{result.durationMinutes}</Text><Text style={styles.linkStatLabel}>мин</Text></View>
                <View style={styles.linkStat}><Text style={styles.linkStatValue}>≈{result.estimatedCalories}</Text><Text style={styles.linkStatLabel}>ккал</Text></View>
                <View style={styles.linkStat}><Text style={styles.linkStatValue}>{result.exercises.length}</Text><Text style={styles.linkStatLabel}>упр.</Text></View>
            </View>
            <Text style={styles.linkRange}>Оценка расхода: {result.calorieRange}</Text>
            <Text style={styles.linkWarning}>{result.warning}</Text>
            <Pressable
                style={[styles.addWorkoutButton, message.workoutSaved && styles.addWorkoutButtonSaved]}
                onPress={() => onSaveWorkout?.(message.id, result)}
                disabled={message.workoutSaved}
            >
                <Text style={styles.addWorkoutButtonText}>{message.workoutSaved ? 'Добавлено в тренировки' : 'Добавить тренировку'}</Text>
            </Pressable>
        </GlassView>
    );

    return (
        <View style={[
            styles.container,
            isUser ? styles.userContainer : styles.assistantContainer
        ]}>
            <View style={[
                styles.messageWrapper,
                (isAnalysis || isRecommendations || isWorkoutLink) ? styles.analysisWrapper : null,
                isUser ? styles.userWrapper : styles.assistantWrapper
            ]}>
                {isOptions ? (
                    <GlassView style={styles.optionsContainer}>
                        <Text style={styles.optionsTitle}>{message.content}</Text>
                        <View style={styles.optionsGrid}>
                            {message.options?.map((option) => (
                                <GoalOptionButton
                                    key={option.id}
                                    option={option}
                                    onSelect={onOptionSelect!}
                                />
                            ))}
                        </View>
                    </GlassView>
                ) : isAnalysis && message.analysisResult ? (
                    renderAnalysisCard(message.analysisResult)
                ) : isRecommendations && message.recommendationResult ? (
                    renderRecommendationsCard(message.recommendationResult)
                ) : isWorkoutLink && message.workoutSuggestion ? (
                    renderWorkoutLinkCard(message.workoutSuggestion)
                ) : (
                    <View style={[
                        styles.messageBubble,
                        isUser ? styles.userBubble : styles.assistantBubble
                    ]}>
                        <Text style={[
                            styles.messageText,
                            isUser ? styles.userText : styles.assistantText
                        ]}>
                            {message.content}
                        </Text>
                        <Text style={styles.timestamp}>
                            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </Text>
                    </View>
                )}
            </View>
        </View>
    );
};

const createStyles = (theme: any, FONTS: any) => StyleSheet.create({
    container: {
        flexDirection: 'row',
        marginVertical: 6,
        paddingHorizontal: 16,
    },
    userContainer: {
        justifyContent: 'flex-end',
    },
    assistantContainer: {
        justifyContent: 'flex-start',
    },
    messageWrapper: {
        maxWidth: '85%',
    },
    analysisWrapper: {
        maxWidth: '94%',
    },
    userWrapper: {
        alignSelf: 'flex-end',
    },
    assistantWrapper: {
        alignSelf: 'flex-start',
    },
    messageBubble: {
        padding: 12,
        paddingHorizontal: 16,
        borderRadius: 20,
        maxWidth: '100%',
    },
    userBubble: {
        backgroundColor: theme.primary2,
        borderBottomRightRadius: 4,
    },
    assistantBubble: {
        backgroundColor: theme.surfaceElevated,
        borderBottomLeftRadius: 4,
        borderWidth: 1,
        borderColor: theme.border.light,
    },
    messageText: {
        ...FONTS.text,
        fontSize: 15,
        lineHeight: 20,
        marginBottom: 4,
    },
    userText: {
        color: theme.white,
    },
    assistantText: {
        color: theme.text.primary,
    },
    timestamp: {
        ...FONTS.textSm,
        fontSize: 10,
        color: theme.text.muted,
        alignSelf: 'flex-end',
        marginTop: 2,
    },
    optionsContainer: {
        padding: 16,
        borderRadius: 20,
        backgroundColor: theme.surfaceElevated,
        borderWidth: 1,
        borderColor: theme.border.accent,
    },
    optionsTitle: {
        ...FONTS.text,
        fontSize: 16,
        color: theme.text.primary,
        marginBottom: 16,
        textAlign: 'center',
    },
    optionsGrid: {
        flexDirection: 'column',
        justifyContent: 'space-around',
        gap: 8,
    },
    analysisCard: {
        width: '100%',
        padding: 16,
        borderRadius: 20,
        backgroundColor: theme.surfaceElevated,
        borderWidth: 1,
        borderColor: theme.border.accent,
    },
    planCard: {
        width: '100%',
        padding: 16,
        borderRadius: 20,
        backgroundColor: theme.surfaceElevated,
        borderWidth: 1,
        borderColor: theme.border.accent,
    },
    linkWorkoutCard: { width: '100%', padding: 16, borderRadius: 20, backgroundColor: theme.surfaceElevated, borderWidth: 1, borderColor: theme.primary2 },
    linkDescription: { ...FONTS.textSm, color: theme.text.secondary, lineHeight: 19, marginTop: 8, marginBottom: 12 },
    linkStats: { flexDirection: 'row', gap: 8, marginBottom: 10 },
    linkStat: { flex: 1, alignItems: 'center', padding: 10, borderRadius: 12, backgroundColor: theme.surfaceHigh },
    linkStatValue: { color: theme.text.primary, fontSize: 17, fontWeight: '800' },
    linkStatLabel: { color: theme.text.muted, fontSize: 11, marginTop: 2 },
    linkRange: { color: theme.primary2, fontSize: 13, fontWeight: '700', marginBottom: 8 },
    linkWarning: { color: theme.text.muted, fontSize: 12, lineHeight: 17, marginBottom: 12 },
    addWorkoutButton: { minHeight: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.primary2 },
    addWorkoutButtonSaved: { backgroundColor: theme.status.success },
    addWorkoutButtonText: { color: theme.white, fontWeight: '800', fontSize: 14 },
    analysisHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 12,
    },
    analysisEyebrow: {
        ...FONTS.textSm,
        color: theme.primary2,
        fontSize: 12,
        marginBottom: 2,
    },
    analysisTitle: {
        ...FONTS.cardTitle,
        color: theme.text.primary,
        fontSize: 20,
        marginBottom: 0,
    },
    scoreBadge: {
        minWidth: 72,
        height: 72,
        borderRadius: 36,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.input,
        borderWidth: 1,
        borderColor: theme.primary2,
    },
    scoreValue: {
        ...FONTS.cardTitle,
        color: theme.primary2,
        fontSize: 24,
        marginBottom: 0,
    },
    scoreLabel: {
        ...FONTS.textSm,
        color: theme.text.muted,
        fontSize: 11,
        marginBottom: 0,
    },
    scoreTrack: {
        height: 8,
        borderRadius: 4,
        backgroundColor: theme.inputBackground,
        overflow: 'hidden',
        marginTop: 14,
        marginBottom: 14,
    },
    scoreFill: {
        height: '100%',
        borderRadius: 4,
        backgroundColor: theme.primary2,
    },
    summaryGrid: {
        flexDirection: 'row',
        gap: 10,
        marginBottom: 14,
    },
    summaryItem: {
        flex: 1,
        padding: 12,
        borderRadius: 12,
        backgroundColor: theme.inputBackground,
        borderWidth: 1,
        borderColor: theme.border.light,
    },
    summaryLabel: {
        ...FONTS.textSm,
        color: theme.text.muted,
        fontSize: 12,
        marginBottom: 4,
    },
    summaryValue: {
        ...FONTS.cardTitle,
        color: theme.text.primary,
        fontSize: 19,
        marginBottom: 2,
    },
    summaryHint: {
        ...FONTS.textSm,
        color: theme.text.secondary,
        fontSize: 12,
        marginBottom: 0,
    },
    section: {
        marginTop: 8,
    },
    sectionTitle: {
        ...FONTS.text,
        color: theme.text.primary,
        fontWeight: '700',
        marginBottom: 6,
    },
    sectionText: {
        ...FONTS.textSm,
        color: theme.text.secondary,
        lineHeight: 19,
        marginBottom: 4,
    },
    warningText: {
        ...FONTS.textSm,
        color: theme.status.warning,
        lineHeight: 18,
        marginBottom: 4,
    },
    disclaimerText: {
        ...FONTS.textSm,
        color: theme.text.muted,
        lineHeight: 17,
        marginTop: 10,
        marginBottom: 0,
    },
    metricList: {
        gap: 8,
        marginTop: 10,
    },
    metricRow: {
        padding: 10,
        borderRadius: 12,
        backgroundColor: theme.input,
        borderWidth: 1,
        borderColor: theme.border.light,
    },
    metricLabel: {
        ...FONTS.textSm,
        color: theme.text.muted,
        fontSize: 12,
        marginBottom: 2,
    },
    metricValue: {
        ...FONTS.text,
        color: theme.text.primary,
        fontWeight: '700',
        marginBottom: 2,
    },
    metricStatus: {
        ...FONTS.textSm,
        color: theme.text.secondary,
        lineHeight: 18,
        marginBottom: 0,
    },
    planHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 12,
        marginBottom: 10,
    },
    planBadge: {
        minWidth: 68,
        height: 68,
        borderRadius: 34,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.input,
        borderWidth: 1,
        borderColor: theme.primary2,
    },
    planBadgeValue: {
        ...FONTS.cardTitle,
        color: theme.primary2,
        fontSize: 22,
        marginBottom: 0,
    },
    planBadgeLabel: {
        ...FONTS.textSm,
        color: theme.text.muted,
        fontSize: 11,
        marginBottom: 0,
    },
    tipRow: {
        flexDirection: 'row',
        gap: 10,
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: theme.border.light,
    },
    tipIndex: {
        width: 24,
        height: 24,
        borderRadius: 12,
        textAlign: 'center',
        textAlignVertical: 'center',
        color: theme.white,
        backgroundColor: theme.primary2,
        fontSize: 12,
        fontWeight: '700',
    },
    tipText: {
        ...FONTS.textSm,
        flex: 1,
        color: theme.text.secondary,
        lineHeight: 18,
        marginBottom: 0,
    },
    weekList: {
        gap: 8,
    },
    weekRow: {
        flexDirection: 'row',
        gap: 10,
        padding: 10,
        borderRadius: 12,
        backgroundColor: theme.input,
        borderWidth: 1,
        borderColor: theme.border.light,
    },
    weekDay: {
        width: 28,
        color: theme.primary2,
        fontWeight: '700',
        fontSize: 13,
    },
    weekText: {
        ...FONTS.textSm,
        flex: 1,
        color: theme.text.secondary,
        lineHeight: 18,
        marginBottom: 0,
    },
    planNote: {
        marginTop: 10,
        padding: 10,
        borderRadius: 12,
        backgroundColor: theme.inputBackground,
        borderWidth: 1,
        borderColor: theme.border.light,
    },
    planNoteText: {
        ...FONTS.textSm,
        color: theme.text.primary,
        lineHeight: 18,
        marginBottom: 0,
    },
    savedText: {
        ...FONTS.textSm,
        color: theme.primary2,
        marginTop: 12,
        marginBottom: 0,
    },
});

export default ChatMessage;
