import { useTheme } from '@/src/themes/Context';
import { Image, ImageSourcePropType, Pressable, StyleSheet, Text } from "react-native";
import { GlassView } from "../common/GlassView";
import { createTextStyles } from '@/src/constants/TextStyles';

interface SocialButtonProps {
    icon: ImageSourcePropType;
    text: string;
    onPress: () => void;
}


export const SocialButton = ({ text, icon, onPress }: SocialButtonProps) => {
    const { theme } = useTheme();
    const FONTS = createTextStyles(theme);
    const styles = createStyles(theme, FONTS);
    return (
        <GlassView>
            <Pressable style={styles.socialButton} onPress={onPress}>
                <Image
                    source={icon}
                    style={styles.icon}
                    resizeMode="contain"
                    tintColor={theme.text.primary}
                />
                <Text style={styles.socialButtonText}>{text}</Text>
            </Pressable>
        </GlassView>
    );
};

const createStyles = (theme: any, FONTS: any) => StyleSheet.create({
    socialButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        minWidth: 95,
    },
    icon: {
        width: 24,
        height: 24,
    },
    socialButtonText: {
        color: theme.text.primary,
        fontSize: 16,
        fontFamily: 'Poppins',
        fontWeight: '500',
    },
});