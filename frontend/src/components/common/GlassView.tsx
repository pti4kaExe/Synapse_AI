import React from "react";
import { ViewStyle, StyleSheet } from "react-native";
import { BlurView, BlurTint } from "expo-blur";
import { useTheme } from '@/src/themes/Context';
import { createTextStyles } from "@/src/constants/TextStyles";

type GlassVariant = "card" | "navigation" | "chip" | "modal" | "input" | "progress" | "profile";

interface GlassViewProps {
    children: React.ReactNode;
    variant?: GlassVariant;
    intensity?: number;
    tint?: BlurTint;
    style?: ViewStyle | (ViewStyle | null | undefined)[] | undefined;
    borderRadius?: number;
    borderWidth?: number;
    borderColor?: string;
    onPress?: () => void;
}

const variantConfig: Record<GlassVariant, { intensity: number; tint: BlurTint }> = {
    card: { intensity: 20, tint: "systemUltraThinMaterial" },
    navigation: { intensity: 20, tint: "systemUltraThinMaterial" },
    chip: { intensity: 30, tint: "systemUltraThinMaterial" },
    modal: { intensity: 80, tint: "systemUltraThinMaterial" },
    input: { intensity: 10, tint: "systemUltraThinMaterial" },
    progress: { intensity: 30, tint: "systemUltraThinMaterial" },
    profile: { intensity: 20, tint: "systemUltraThinMaterial" },
};

export const GlassView = ({
    children,
    variant = "card",
    intensity,
    tint,
    style,
    borderRadius,
    borderWidth,
    borderColor,
}: GlassViewProps) => {
    const { theme } = useTheme(); // Хук внутри компонента!
    const styles = createStyles(theme);
    const FONTS = createTextStyles(theme); // Создаем стили с темой
    const config = variantConfig[variant];

    return (
        <BlurView
            intensity={intensity ?? config.intensity}
            tint={tint ?? config.tint}
            style={[
                styles.base,
                styles[variant],
                borderRadius !== undefined && { borderRadius },
                borderWidth !== undefined && { borderWidth },
                borderColor !== undefined && { borderColor },
                style,
            ]}
        >
            {children}
        </BlurView>
    );
};

// Функция создания стилей с параметром theme
const createStyles = (theme: any) => StyleSheet.create({
    base: {
        overflow: "hidden",
    },
    card: {
        backgroundColor: theme.glassBg,
        borderColor: theme.glassBorder,
        borderWidth: 1,
        borderRadius: 16,
        padding: 16,
    },
    navigation: {
        backgroundColor: theme.glassBgDark,
        borderColor: theme.glassBorder,
        borderTopWidth: 0,
        borderLeftWidth: 0,
        borderRightWidth: 0,
        borderBottomWidth: 0,
        borderRadius: 0,
        paddingVertical: 12,
        paddingHorizontal: 16,
    },
    chip: {
        backgroundColor: theme.inputBackground,
        borderColor: theme.border.accent,
        borderWidth: 1,
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 8,
    },
    modal: {
        backgroundColor: theme.modal,
        borderColor: "rgba(54, 102, 161, 0.25)",
        borderWidth: 1,
        borderRadius: 24,
        padding: 24,
    },
    input: {
        backgroundColor: theme.inputBackground,
        borderColor: theme.glassBorder,
        borderWidth: 1,
        borderRadius: 16,
        paddingVertical: 8,
    },
    progress: {
        backgroundColor: "rgba(77, 159, 255, 0.15)",
        borderColor: "rgba(127, 184, 255, 0.3)",
        borderWidth: 1,
        borderRadius: 12,
        padding: 12,
    },
    profile: {
        backgroundColor: theme.glassBgDark,
        borderColor: theme.glassBorder,
        borderWidth: 1,
        borderRadius: 20,
        padding: 16,
    }
});