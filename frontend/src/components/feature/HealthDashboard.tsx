import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { useTheme } from '@/src/themes/Context';
import Svg, { Circle as SvgCircle } from "react-native-svg";
import { GlassView } from "../common/GlassView";
import { useUserStore } from "@/src/store/userStore";

const SIZE = 92;
const STROKE = 8;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

interface CircleProps {
    percent: number;
    label: string;
    color: string;
}

function Circle({ percent, label, color }: CircleProps) {
    const { theme } = useTheme();
    const styles = createCircleStyles(theme);
    const value = Math.max(0, Math.min(100, Math.round(percent)));
    const strokeDashoffset = CIRCUMFERENCE - (value / 100) * CIRCUMFERENCE;

    return (
        <View style={styles.circleWrap}>
            <View style={styles.circleBg} />
            <Svg width={SIZE} height={SIZE} style={styles.svg}>
                <SvgCircle
                    cx={SIZE / 2}
                    cy={SIZE / 2}
                    r={RADIUS}
                    stroke={theme.placeholderCurcle}
                    strokeWidth={STROKE}
                    fill="transparent"
                />
                <SvgCircle
                    cx={SIZE / 2}
                    cy={SIZE / 2}
                    r={RADIUS}
                    stroke={color}
                    strokeWidth={STROKE}
                    fill="transparent"
                    strokeDasharray={CIRCUMFERENCE}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    rotation="-90"
                    origin={`${SIZE / 2}, ${SIZE / 2}`}
                />
            </Svg>
            <View style={styles.center}>
                <Text style={styles.percent}>{value}%</Text>
            </View>
            <Text style={styles.label}>{label}</Text>
        </View>
    );
}

const createCircleStyles = (theme: any) => StyleSheet.create({
    circleWrap: {
        width: SIZE,
        alignItems: "center",
    },
    circleBg: {
        position: "absolute",
        width: SIZE,
        height: SIZE,
        borderRadius: 999,
        borderWidth: STROKE,
        borderColor: theme.card,
    },
    svg: {
        position: "absolute",
    },
    center: {
        width: SIZE,
        height: SIZE,
        justifyContent: "center",
        alignItems: "center"
    },
    percent: {
        color: theme.text.primary,
        fontSize: 16,
        fontFamily: "SpaceGrotesk",
        fontWeight: "600",
    },
    label: {
        marginTop: 6,
        color: theme.text.tertiary,
        fontSize: 13,
        fontFamily: "Raleway",
    },
});

const toPercent = (value: number, target: number) => {
    if (!value || !target) return 0;
    return Math.min(100, (value / target) * 100);
};

export default function HealthDashboard() {
    const { theme } = useTheme();
    const styles = createDashboardStyles(theme);
    const { lastAnalysis } = useUserStore();

    const stepsValue = lastAnalysis?.analysis?.steps?.value || 0;
    const caloriesValue = lastAnalysis?.analysis?.calories?.value || 0;
    const sleepValue = lastAnalysis?.analysis?.sleep?.value || 0;
    const heartRateValue = lastAnalysis?.analysis?.heart_rate?.value || 0;

    const steps = toPercent(stepsValue, 10000);
    const calories = toPercent(caloriesValue, 2500);
    const sleep = toPercent(sleepValue, 8);

    const days = [
        { d: "Шаги", n: "S", active: stepsValue > 0 },
        { d: "Ккал", n: "C", active: caloriesValue > 0 },
        { d: "Сон", n: "Z", active: sleepValue > 0 },
        { d: "Пульс", n: "H", active: heartRateValue > 0 },
    ];

    return (
        <GlassView
            variant="card"
            intensity={20}
            tint="systemUltraThinMaterial"
            style={styles.container}
        >
            <View style={styles.row}>
                <Circle percent={steps} label="Шаги" color={theme.primary2} />
                <Circle percent={calories} label="Калории" color="#FFB020" />
                <Circle percent={sleep} label="Сон" color="#8FB9FF" />
            </View>

            <GlassView
                variant="modal"
                intensity={10}
                tint="systemUltraThinMaterial"
                borderRadius={16}
                borderColor={theme.border.light}
                style={styles.diary}
            >
                <Text style={styles.diaryTitle}>
                    {lastAnalysis ? `Последний анализ: ${lastAnalysis.healthScore}/100` : 'Загрузите данные в Synapse AI'}
                </Text>
                <View style={styles.daysRow}>
                    {days.map((item) => (
                        <View key={item.d} style={styles.day}>
                            <Text style={styles.dayText}>{item.d}</Text>
                            <GlassView
                                variant="chip"
                                intensity={25}
                                borderRadius={999}
                                style={styles.dayCircle}
                            >
                                <Text style={styles.dayNumber}>{item.n}</Text>
                            </GlassView>
                            {item.active && <Text style={styles.tick}>✓</Text>}
                        </View>
                    ))}
                </View>
            </GlassView>
        </GlassView>
    );
}

const createDashboardStyles = (theme: any) => StyleSheet.create({
    container: {
        marginTop: 20,
        padding: 16,
        marginBottom: 8,
    },
    row: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 18,
    },
    diary: {
        padding: 14,
    },
    diaryTitle: {
        color: theme.text.primary,
        fontFamily: "SpaceGrotesk",
        fontSize: 15,
        marginBottom: 10,
        fontWeight: "600",
    },
    daysRow: {
        flexDirection: "row",
        justifyContent: "space-between",
    },
    day: {
        alignItems: "center",
        minWidth: 52,
    },
    dayText: {
        color: theme.text.tertiary,
        fontSize: 12,
        marginBottom: 4,
        fontFamily: "Raleway",
    },
    dayCircle: {
        width: 36,
        height: 36,
        justifyContent: "center",
        alignItems: "center",
    },
    dayNumber: {
        color: theme.text.primary,
        fontSize: 13,
        fontWeight: "500",
    },
    tick: {
        marginTop: 2,
        fontSize: 12,
        color: theme.primary2,
        fontWeight: "bold",
    },
});
