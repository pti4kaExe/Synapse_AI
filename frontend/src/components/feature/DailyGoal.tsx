import React from "react";
import { Text, View, StyleSheet } from "react-native";
import { createTextStyles } from "@/src/constants/TextStyles";
import { GlassView } from "../common/GlassView";
import { Flame } from 'lucide-react-native';
import { useTheme } from "@/src/themes/Context";

interface DailyGoalProps {
    currentCalories: number;
    targetCalories: number;
}

export const DailyGoal = ({
    currentCalories,
    targetCalories,
}: DailyGoalProps) => {
    const percentage = targetCalories > 0 ? (currentCalories / targetCalories) * 100 : 0;
    const iconColor = "#4d9fff";
    const { theme } = useTheme();
    const FONTS = createTextStyles(theme);
    const styles = createStyles(theme, FONTS);

    return (
        <GlassView variant="card" style={styles.container}>
            <View style={styles.headerContainer}>
                <View style={styles.textBlock}>
                    <Text style={styles.title}>Цель на сегодня</Text>
                    <Text style={styles.subtitle}>Сожгите {targetCalories} ккал</Text>
                </View>

                <View style={[styles.iconContainer, { backgroundColor: iconColor + '20' }]}>
                    <Flame
                        size={42}
                        color={iconColor}
                        strokeWidth={2.5}
                    />
                </View>
            </View>

            <View style={styles.progressContainer}>
                <View style={styles.progressBar}>
                    <View
                        style={[
                            styles.progressFill,
                            { width: `${Math.min(percentage, 100)}%` },
                        ]}
                    />
                </View>
                <View style={styles.progressTextContainer}>
                    <Text style={styles.caloriesText}>{currentCalories} ккал</Text>
                    <Text style={styles.percentageText}>{Math.round(percentage)}%</Text>
                </View>
            </View>
        </GlassView>
    );
};

const createStyles = (theme: any, FONTS: any) => StyleSheet.create({
    container: {
        marginTop: 20,
        marginBottom: 24,
        padding: 16,
    },
    headerContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 8,
        gap: 12,
    },
    textBlock: {
        flex: 1,
    },
    title: {
        ...FONTS.textBig,
        fontWeight: "600",
    },
    iconContainer: {
        width: 60,
        height: 60,
        borderRadius: 99,
        justifyContent: "center",
        alignItems: "center",
        borderWidth: 1.5,
        borderColor: "#4d9fff",
    },
    subtitle: {
        ...FONTS.text,
        fontFamily: "Poppins",
        marginBottom: 0,
        color: theme.text.secondary,
    },
    progressContainer: {
        marginTop: 8,
    },
    progressBar: {
        height: 8,
        backgroundColor: "rgba(255,255,255,0.2)",
        borderRadius: 4,
        overflow: "hidden",
        marginBottom: 8,
    },
    progressFill: {
        height: "100%",
        backgroundColor: "#4d9fff",
        borderRadius: 4,
    },
    progressTextContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
    },
    caloriesText: {
        ...FONTS.textBig,
        fontFamily: "Poppins"
    },
    percentageText: {
        ...FONTS.textBig,
        fontFamily: "Poppins",
    },
});
