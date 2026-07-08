import { Href, router } from "expo-router";
import { Image, Text, TouchableOpacity, StyleSheet, ImageSourcePropType, View } from "react-native";
import { Ionicons } from '@expo/vector-icons';
import { GlassView } from "../common/GlassView";
import { createTextStyles } from "@/src/constants/TextStyles";
import { useTheme } from '@/src/themes/Context';

interface TrainingCardProps {
    title: string;
    duration: string;
    calories: string;
    difficulty: string;
    icon: ImageSourcePropType;
    route: Href;
    completed?: boolean;
    onPress?: () => void;
}

export const TrainingCard = ({
    title,
    duration,
    calories,
    difficulty,
    icon,
    route,
    completed,
    onPress
}: TrainingCardProps) => {
    const { theme } = useTheme();
    const FONTS = createTextStyles(theme);
    const styles = createStyles(theme, FONTS);

    const handlePress = () => {
        if (onPress) {
            onPress();
        } else {
            router.push(route);
        }
    };

    const getDifficultyColor = (value: string) => {
        const normalized = value.toLowerCase();
        if (['легкий', 'лёгкий', 'light'].includes(normalized)) return theme.status.success;
        if (['средний', 'medium'].includes(normalized)) return theme.status.warning;
        if (['сложный', 'hard'].includes(normalized)) return theme.status.error;
        return theme.text.muted;
    };

    const difficultyColor = getDifficultyColor(difficulty);

    return (
        <TouchableOpacity onPress={handlePress} style={styles.wrapper} activeOpacity={0.8}>
            <GlassView
                variant="card"
                style={[
                    styles.container,
                    completed ? styles.completedCard : null
                ]}
            >
                <View style={styles.imageWrapper}>
                    <Image source={icon} style={styles.image} resizeMode="contain" />
                </View>

                <View style={styles.content}>
                    <View style={styles.titleRow}>
                        <Text style={[FONTS.cardTitle, styles.title]} numberOfLines={1}>
                            {title}
                        </Text>
                        {completed && (
                            <Ionicons name="checkmark-circle" size={20} color={theme.status.success} />
                        )}
                    </View>

                    <View style={styles.details}>
                        <View style={styles.detailItem}>
                            <Ionicons name="time-outline" size={14} color={theme.text.muted} />
                            <Text style={[FONTS.textSm, styles.detailText]}>{duration}</Text>
                        </View>

                        <View style={styles.detailItem}>
                            <Ionicons name="flame-outline" size={14} color={theme.text.muted} />
                            <Text style={[FONTS.textSm, styles.detailText]}>{calories}</Text>
                        </View>

                        <View style={[styles.difficultyBadge, { backgroundColor: difficultyColor + '20' }]}>
                            <Text style={[FONTS.textSm, styles.difficultyText, { color: difficultyColor }]}>
                                {difficulty}
                            </Text>
                        </View>
                    </View>
                </View>
            </GlassView>
        </TouchableOpacity>
    );
};

const createStyles = (theme: any, FONTS: any) => StyleSheet.create({
    wrapper: {
        marginBottom: 8,
    },
    container: {
        flexDirection: "row",
        padding: 12,
        borderRadius: 12,
        alignItems: "center",
    },
    completedCard: {
        opacity: 0.8,
        borderColor: theme.status.success,
        borderWidth: 1,
    },
    imageWrapper: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: theme.primaryDark,
        justifyContent: "center",
        alignItems: "center",
        marginRight: 12,
    },
    image: {
        width: 30,
        height: 30,
        tintColor: theme.white,
    },
    content: {
        flex: 1,
    },
    titleRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
        gap: 8,
    },
    title: {
        color: theme.text.primary,
        flex: 1,
    },
    details: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        flexWrap: 'wrap',
    },
    detailItem: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
    },
    detailText: {
        color: theme.text.muted,
        fontSize: 12,
    },
    difficultyBadge: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 8,
    },
    difficultyText: {
        fontSize: 11,
        fontWeight: "500",
    },
});
