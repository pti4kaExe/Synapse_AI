// app/components/HealthMessage.tsx
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/src/themes/Context';
import { HealthAnalysis } from '../../service/healthApi';
import { GlassView } from '../common/GlassView';
import { useUserStore } from '@/src/store/userStore';
import { createTextStyles } from '@/src/constants/TextStyles';

interface HealthMessageProps {
    analysis?: HealthAnalysis;
    isUser?: boolean;
    showLastAnalysis?: boolean;
}

const HealthMessage: React.FC<HealthMessageProps> = ({
    analysis: propAnalysis,
    isUser = false,
    showLastAnalysis = false
}) => {
    const { theme } = useTheme();
    const FONTS = createTextStyles(theme);
    const styles = createStyles(theme, FONTS);
    const { lastAnalysis } = useUserStore();
    const [displayAnalysis, setDisplayAnalysis] = useState<HealthAnalysis | null>(
        propAnalysis || (showLastAnalysis ? lastAnalysis : null)
    );

    useEffect(() => {
        if (showLastAnalysis && lastAnalysis) {
            setDisplayAnalysis(lastAnalysis);
        } else if (propAnalysis) {
            setDisplayAnalysis(propAnalysis);
        }
    }, [propAnalysis, lastAnalysis, showLastAnalysis]);

    if (!displayAnalysis) {
        return null;
    }

    const getScoreColor = (score: number) => {
        if (score >= 80) return theme.status.success;
        if (score >= 60) return theme.status.warning;
        if (score >= 40) return theme.status.warning;
        return theme.status.error;
    };

    const getBmiCategoryText = (category: string) => {
        const categories: Record<string, string> = {
            underweight: 'Недостаточный вес',
            normal: 'Нормальный вес',
            overweight: 'Избыточный вес',
            obese: 'Ожирение',
        };
        return categories[category] || category;
    };

    const getStatusColor = (status?: string) => {
        switch (status) {
            case 'good': return theme.status.success;
            case 'warning': return theme.status.warning;
            case 'bad': return theme.status.error;
            default: return theme.text.muted;
        }
    };

    return (
        <GlassView
            variant={isUser ? "profile" : "card"}
            style={[styles.container, isUser ? styles.userMessage : styles.botMessage]}
        >
            <View style={styles.header}>
                <View style={[styles.scoreBadge, { backgroundColor: getScoreColor(displayAnalysis.healthScore) }]}>
                    <Text style={styles.scoreText}>{displayAnalysis.healthScore}</Text>
                </View>
                <Text style={[FONTS.text, styles.messageText]}>{displayAnalysis.message}</Text>
            </View>

            <View style={styles.metricsGrid}>
                {displayAnalysis.analysis.steps && (
                    <GlassView variant="progress" style={styles.metricCard}>
                        <Text style={styles.metricEmoji}>👣</Text>
                        <Text style={[FONTS.cardDesc, styles.metricValue]}>
                            {Math.round(displayAnalysis.analysis.steps.value)}
                        </Text>
                        <Text style={[FONTS.textSm, styles.metricLabel]}>шагов/день</Text>
                        {displayAnalysis.analysis.steps.status && (
                            <View style={[styles.statusDot, { backgroundColor: getStatusColor(displayAnalysis.analysis.steps.status) }]} />
                        )}
                    </GlassView>
                )}

                {displayAnalysis.analysis.heart_rate && (
                    <GlassView variant="progress" style={styles.metricCard}>
                        <Text style={styles.metricEmoji}>❤️</Text>
                        <Text style={[FONTS.cardDesc, styles.metricValue]}>
                            {Math.round(displayAnalysis.analysis.heart_rate.value)}
                        </Text>
                        <Text style={[FONTS.textSm, styles.metricLabel]}>уд/мин</Text>
                        {displayAnalysis.analysis.heart_rate.status && (
                            <View style={[styles.statusDot, { backgroundColor: getStatusColor(displayAnalysis.analysis.heart_rate.status) }]} />
                        )}
                    </GlassView>
                )}

                {displayAnalysis.analysis.sleep && (
                    <GlassView variant="progress" style={styles.metricCard}>
                        <Text style={styles.metricEmoji}>😴</Text>
                        <Text style={[FONTS.cardDesc, styles.metricValue]}>
                            {displayAnalysis.analysis.sleep.value.toFixed(1)}
                        </Text>
                        <Text style={[FONTS.textSm, styles.metricLabel]}>часов сна</Text>
                        {displayAnalysis.analysis.sleep.status && (
                            <View style={[styles.statusDot, { backgroundColor: getStatusColor(displayAnalysis.analysis.sleep.status) }]} />
                        )}
                    </GlassView>
                )}

                {displayAnalysis.analysis.calories && (
                    <GlassView variant="progress" style={styles.metricCard}>
                        <Text style={styles.metricEmoji}>🔥</Text>
                        <Text style={[FONTS.cardDesc, styles.metricValue]}>
                            {Math.round(displayAnalysis.analysis.calories.value)}
                        </Text>
                        <Text style={[FONTS.textSm, styles.metricLabel]}>сожжено/день</Text>
                        {displayAnalysis.analysis.calories.status && (
                            <View style={[styles.statusDot, { backgroundColor: getStatusColor(displayAnalysis.analysis.calories.status) }]} />
                        )}
                    </GlassView>
                )}
            </View>

            <View style={styles.infoRow}>
                <Text style={[FONTS.textSm, styles.infoLabel]}>BMI:</Text>
                <Text style={[FONTS.text, styles.infoValue]}>{displayAnalysis.bmi}</Text>
                <GlassView variant="chip" style={[styles.infoBadge, { backgroundColor: getScoreColor(100 - Math.abs(25 - displayAnalysis.bmi) * 5) }]}>
                    <Text style={[FONTS.textSm, styles.infoBadgeText]}>
                        {getBmiCategoryText(displayAnalysis.bmiCategory)}
                    </Text>
                </GlassView>
            </View>

            {displayAnalysis.data_stats && (
                <Text style={[FONTS.textSm, styles.statsText]}>
                    📊 Анализ за {displayAnalysis.data_stats.total_days} дней
                    {displayAnalysis.data_stats.date_range &&
                        ` (${displayAnalysis.data_stats.date_range.from} - ${displayAnalysis.data_stats.date_range.to})`
                    }
                </Text>
            )}

            <GlassView variant="input" style={styles.recommendationBox}>
                <Text style={[FONTS.cardTitle, styles.recommendationTitle]}>💡 Рекомендация:</Text>
                <Text style={[FONTS.textSm, styles.recommendationText]}>{displayAnalysis.recommendation}</Text>
            </GlassView>

            <Text style={[FONTS.textSm, styles.timestamp]}>
                {new Date(displayAnalysis.timestamp).toLocaleString()}
            </Text>
        </GlassView>
    );
};

const createStyles = (theme: any, FONTS: any) => StyleSheet.create({
    container: {
        maxWidth: '85%',
        padding: 12,
        borderRadius: 16,
        marginVertical: 4,
        alignSelf: 'flex-start',
    },
    userMessage: {
        alignSelf: 'flex-end',
        backgroundColor: theme.primaryDark,
    },
    botMessage: {
        alignSelf: 'flex-start',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    scoreBadge: {
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 8,
    },
    scoreText: {
        color: theme.text.primary,
        fontWeight: 'bold',
        fontSize: 16,
    },
    messageText: {
        flex: 1,
        color: theme.text.primary,
    },
    metricsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-around',
        marginVertical: 8,
        gap: 8,
    },
    metricCard: {
        alignItems: 'center',
        padding: 8,
        borderRadius: 8,
        minWidth: 70,
        position: 'relative',
    },
    metricEmoji: {
        fontSize: 20,
    },
    metricValue: {
        color: theme.text.primary,
        fontSize: 16,
    },
    metricLabel: {
        color: theme.text.muted,
        fontSize: 10,
    },
    statusDot: {
        position: 'absolute',
        top: 4,
        right: 4,
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 8,
        gap: 8,
    },
    infoLabel: {
        color: theme.text.muted,
    },
    infoValue: {
        color: theme.text.primary,
        fontWeight: '600',
    },
    infoBadge: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 12,
    },
    infoBadgeText: {
        color: theme.text.primary,
        fontSize: 10,
    },
    statsText: {
        color: theme.text.muted,
        marginTop: 4,
    },
    recommendationBox: {
        padding: 8,
        borderRadius: 8,
        marginTop: 8,
    },
    recommendationTitle: {
        color: theme.primary2,
        marginBottom: 4,
        fontSize: 13,
    },
    recommendationText: {
        color: theme.text.secondary,
        lineHeight: 18,
    },
    timestamp: {
        color: theme.text.muted,
        marginTop: 4,
        alignSelf: 'flex-end',
        fontSize: 10,
    },
});

export default HealthMessage;
