import { createTextStyles } from '@/src/constants/TextStyles';
import { useTheme } from '@/src/themes/Context';
import { Pressable, PressableProps, Text, StyleSheet, ViewStyle } from 'react-native';

interface ButtonProps extends Omit<PressableProps, 'style'> {
    title: string;
    variant?: "welcome" | "primary" | "secondary";
    style?: ViewStyle | ViewStyle[];
}

const Button: React.FC<ButtonProps> = ({
    onPress,
    title,
    style,
    variant = 'primary'
}) => {
    const { theme } = useTheme();
    const styles = createStyles(theme);
    const FONTS = createTextStyles(theme);

    return (
        <Pressable
            onPress={onPress}
            style={[styles[variant], style]}
        >
            <Text style={[styles.text, { color: theme.white }]}>
                {title}
            </Text>
        </Pressable>
    );
};

const createStyles = (theme: any) => StyleSheet.create({
    welcome: {
        backgroundColor: theme.primary2,
        padding: 20,
        borderRadius: 16,
        alignItems: 'center',
        elevation: 16,
        shadowColor: theme.primary2,
        shadowOffset: {
            width: 0,
            height: 8,
        },
        shadowOpacity: 1,
        shadowRadius: 6,
        width: "100%",
    },
    primary: {
        backgroundColor: theme.primary,
        padding: 12,
        borderRadius: 8,
        alignItems: 'center',
        elevation: 4,
        shadowColor: theme.primary,
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        width: "100%",
    },
    secondary: {
        backgroundColor: theme.secondary,
        padding: 12,
        borderRadius: 8,
        alignItems: 'center',
        elevation: 4,
        shadowColor: theme.secondary,
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        width: "100%",
    },
    text: {
        fontWeight: '600',
        fontSize: 16,
    }
});

export default Button;