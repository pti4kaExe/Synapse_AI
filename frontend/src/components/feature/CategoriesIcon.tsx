import { Href, router } from "expo-router";
import { Image, Text, TouchableOpacity, StyleSheet, ImageSourcePropType, View } from "react-native";
import { GlassView } from "../common/GlassView";
import { createTextStyles } from "@/src/constants/TextStyles";
import { useTheme } from '@/src/themes/Context';

interface CategoriesIconProps {
    title: string;
    icon: ImageSourcePropType;
    screen: Href;
    color: string;
}

export const CategoriesIcon = ({ title, icon, screen, color }: CategoriesIconProps) => {
    const { theme } = useTheme();
    const FONTS = createTextStyles(theme);
    const styles = createStyles(theme, FONTS);
    
    return (
        <TouchableOpacity onPress={() => router.push(screen)}>
            <GlassView variant="card" style={[styles.container, { backgroundColor: color + '60' }]}>
                <View style={[styles.iconCircle, { backgroundColor: color }]}>
                    <Image source={icon} style={styles.icon} resizeMode="contain" />
                </View>
                <Text style={styles.title} numberOfLines={1}>{title}</Text>
            </GlassView>
        </TouchableOpacity>
    );
};

const createStyles = (theme: any, FONTS: any) => StyleSheet.create({
    wrapper: {
        flex: 1,
    },
    container: {
        alignItems: "center",
        justifyContent: "center",
        padding: 8,
        minHeight: 80,
    },
    iconCircle: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 8,
    },
    icon: {
        width: 24,
        height: 24,
        tintColor: theme.white,
    },
    title: {
        ...FONTS.textSm,
        color: theme.text.primary,
        textAlign: "center",
        fontSize: 11,
    },
});