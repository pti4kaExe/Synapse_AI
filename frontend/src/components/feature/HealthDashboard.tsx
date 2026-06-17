import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { useTheme } from '@/src/themes/Context';
import Svg, { Circle as SvgCircle } from "react-native-svg";
import { GlassView } from "../common/GlassView";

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

    const value = Math.max(0, Math.min(100, percent));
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

// Стили для Circle компонента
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

export default function HealthDashboard() {
    const { theme } = useTheme(); // ВАЖНО: получаем тему здесь!
    const styles = createDashboardStyles(theme); // создаем стили для Dashboard

    const steps = 38;
    const calories = 75;
    const sleep = 100;

    const days = [
        { d: "Пн", n: 3, active: true },
        { d: "Вт", n: 4, active: true },
        { d: "Ср", n: 5, active: true },
        { d: "Чт", n: 6, active: true },
        { d: "Пт", n: 7, active: false },
        { d: "Сб", n: 8, active: false },
        { d: "Вс", n: 9, active: false },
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
                <Text style={styles.diaryTitle}>Ваш дневник здоровья</Text>
                <View style={styles.daysRow}>
                    {days.map((d, i) => (
                        <View key={i} style={styles.day}>
                            <Text style={styles.dayText}>{d.d}</Text>
                            <GlassView
                                variant="chip"
                                intensity={25}
                                borderRadius={999}
                                style={[
                                    styles.dayCircle,
                                ]}
                            >
                                <Text style={styles.dayNumber}>{d.n}</Text>
                            </GlassView>
                            {d.active && <Text style={styles.tick}>✓</Text>}
                        </View>
                    ))}
                </View>
            </GlassView>
        </GlassView>
    );
}

// Стили для основного компонента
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
    dayActive: {
        backgroundColor: "rgba(77, 159, 255, 0.2)",
        borderColor: theme.primary2,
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