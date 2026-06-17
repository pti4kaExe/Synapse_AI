
import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
} from 'react-native';
import { useTheme } from '@/src/themes/Context';
import { createTextStyles } from '@/src/constants/TextStyles';
import { GlassView } from '../common/GlassView';

interface GoalSelectorProps {
    selectedGoal: string | null;
    onSelectGoal: (goal: string) => void;
    disabled?: boolean;
}

const GoalSelector: React.FC<GoalSelectorProps> = ({
    selectedGoal,
    onSelectGoal,
    disabled = false,
}) => {
    const { theme } = useTheme();
    const FONTS = createTextStyles(theme);
    const styles = createStyles(theme, FONTS);
    const goals = [
        { id: 'lose_weight', title: 'Похудеть', icon: '⚖️', description: 'Снизить вес' },
        { id: 'gain_mass', title: 'Набрать массу', icon: '💪', description: 'Увеличить мышечную массу' },
        { id: 'maintain', title: 'Поддерживать', icon: '🌟', description: 'Сохранить форму' },
    ];

    return (
        <GlassView variant="card" style={styles.container}>
            <Text style={[FONTS.cardTitle, styles.title]}>Выберите вашу цель:</Text>

            <View style={styles.goalsContainer}>
                {goals.map((goal) => (
                    <TouchableOpacity
                        key={goal.id}
                        onPress={() => !disabled && onSelectGoal(goal.id)}
                        disabled={disabled}
                        style={styles.goalWrapper}
                    >
                        <GlassView
                            variant="chip"
                            style={[
                                styles.goalCard,
                            ]}
                        >
                            <Text style={styles.goalIcon}>{goal.icon}</Text>
                            <Text style={[
                                FONTS.textSm,
                                styles.goalTitle,
                                selectedGoal === goal.id && styles.selectedText,
                            ]}>
                                {goal.title}
                            </Text>
                            <Text style={[FONTS.textSm, styles.goalDescription]}>
                                {goal.description}
                            </Text>
                        </GlassView>
                    </TouchableOpacity>
                ))}
            </View>
        </GlassView>
    );
};

const createStyles = (theme: any, FONTS: any) => StyleSheet.create({
    container: {
        marginVertical: 8,
    },
    title: {
        marginBottom: 12,
        color: theme.text.primary,
    },
    goalsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        gap: 8,
    },
    goalWrapper: {
        flex: 1,
    },
    goalCard: {
        alignItems: 'center',
        padding: 12,
        borderRadius: 12,
        backgroundColor: theme.inputBackground,
        borderWidth: 1,
        borderColor: theme.border.accent,
    },
    selectedCard: {
        backgroundColor: theme.primaryDark,
        borderColor: theme.primary2,
    },
    disabledCard: {
        opacity: 0.5,
    },
    goalIcon: {
        fontSize: 24,
        marginBottom: 4,
    },
    goalTitle: {
        color: theme.text.secondary,
        fontSize: 12,
        textAlign: 'center',
    },
    selectedText: {
        color: theme.primary2,
    },
    goalDescription: {
        color: theme.text.muted,
        fontSize: 10,
        textAlign: 'center',
    },
});

export default GoalSelector;