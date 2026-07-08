import { useTheme } from '@/src/themes/Context';
import { ActivityIndicator, Image, ImageSourcePropType, Pressable, StyleSheet, Text } from "react-native";
import { GlassView } from "../common/GlassView";
import { createTextStyles } from '@/src/constants/TextStyles';

interface SocialButtonProps {
    icon: ImageSourcePropType;
    text: string;
    onPress: () => void;
    disabled?: boolean;
    loading?: boolean;
}


export const SocialButton = ({ text, icon, onPress, disabled = false, loading = false }: SocialButtonProps) => {
    const { theme } = useTheme();
    const FONTS = createTextStyles(theme);
    const styles = createStyles(theme, FONTS);
    return (
        <GlassView>
            <Pressable
                style={[styles.socialButton, disabled && styles.socialButtonDisabled]}
                onPress={onPress}
                disabled={disabled}
            >
                {loading ? (
                    <ActivityIndicator size="small" color={theme.text.primary} />
                ) : (
                    <Image
                        source={icon}
                        style={styles.icon}
                        resizeMode="contain"
                        tintColor={theme.text.primary}
                    />
                )}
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
    socialButtonDisabled: {
        opacity: 0.6,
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
