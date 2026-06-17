// src/components/ui/Card.tsx
import { StyleSheet, Text, View, TouchableOpacity } from "react-native";
import { GlassView } from "../common/GlassView";
import { CardProps } from "@/src/types/Card";

import { router } from "expo-router";
import { useTheme } from "@/src/themes/Context";
import { createTextStyles } from "@/src/constants/TextStyles";

const Card = ({ image: Icon, title, desc, unit, color, screen }: CardProps) => {

    const { theme } = useTheme();
    const FONTS = createTextStyles(theme);
    const styles = createStyles(theme, FONTS);

    const handlePress = () => {
        if (screen) {
            router.push(screen as any);
        }
    };

    return (
        <TouchableOpacity onPress={handlePress} activeOpacity={0.8} style={styles.container}>
            <GlassView
                variant="card"
            >
                <View style={[styles.iconContainer, color && { backgroundColor: color + '20' }]}>
                    <Icon
                        size={24}
                        color={color}
                    />
                </View>
                <View style={styles.textContainer}>
                    <Text style={FONTS.cardTitle}>{title}</Text>
                    <View style={styles.stats}>
                        <Text style={FONTS.cardDesc}>{desc}</Text>
                        <Text style={FONTS.cardUnic}>{unit}</Text>
                    </View>
                </View>
            </GlassView>
        </TouchableOpacity>
    );
};

export default Card;

const createStyles = (theme: any, FONTS: any) => StyleSheet.create({
    container: {
        flex: 1,
        minWidth: "45%",
        flexDirection: "column",
    },
    iconContainer: {
        width: 50,
        height: 50,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    textContainer: {
    },
    stats: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "flex-start",
        gap: 8,
    }
});