// src/components/ai/GoalOptionButton.tsx
import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/src/themes/Context';
import { createTextStyles } from '@/src/constants/TextStyles';
import { GlassView } from '../common/GlassView';

export interface GoalOption {
    id: string;
    text: string;
    value: string;
    icon?: string;
}

interface GoalOptionButtonProps {
    option: GoalOption;
    onSelect: (option: GoalOption) => void;
    disabled?: boolean;
}

const GoalOptionButton: React.FC<GoalOptionButtonProps> = ({

    option,
    onSelect,
    disabled
}) => {
    const { theme } = useTheme();
    const FONTS = createTextStyles(theme);
    const styles = createStyles(theme, FONTS);
    return (
        <TouchableOpacity
            onPress={() => onSelect(option)}
            disabled={disabled}
            style={styles.container}
        >
            <GlassView style={styles.button}>
                <Text style={styles.text}>{option.text}</Text>
            </GlassView>
        </TouchableOpacity>
    );
};

const createStyles = (theme: any, FONTS: any) => StyleSheet.create({
    container: {
        width: '100%',
    },
    button: {
        padding: 16,
        borderRadius: 16,
        backgroundColor: theme.inputBackground,
        borderWidth: 1,
        borderColor: theme.border.accent,
        alignItems: 'center',
        justifyContent: 'center',
    },
    text: {
        ...FONTS.text,
        color: theme.primary2,
        fontWeight: '600',
        textAlign: "center"
    },
});

export default GoalOptionButton;