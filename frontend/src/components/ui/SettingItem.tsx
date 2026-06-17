import { Text, StyleSheet, View, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/src/themes/Context';
import { GlassView } from '../common/GlassView';
import { createTextStyles } from '@/src/constants/TextStyles';

interface SettingsItemProps {
    title: string;
    value?: string;
    icon?: string;
    onPress: () => void;
    hasArrow?: boolean;
}

export default function SettingsItem({
    title,
    value,
    icon,
    onPress,
    hasArrow = true
}: SettingsItemProps) {
    const { theme } = useTheme();
    const FONTS = createTextStyles(theme);
    const styles = createStyles(theme, FONTS);
    return (
        <GlassView variant='profile'>
            <TouchableOpacity style={styles.container} onPress={onPress} >
                <View style={styles.content}>
                    {icon && (
                        <Ionicons
                            name={icon as any}
                            size={22}
                            color={theme.text.primary}
                            style={styles.icon}
                        />
                    )}
                    <View style={styles.textContainer}>
                        <Text style={styles.text}>{title}</Text>
                    </View>
                </View>
                {hasArrow && (
                    <Ionicons
                        name="chevron-forward"
                        size={20}
                        color={theme.text.secondary}
                    />
                )}
            </TouchableOpacity>
        </GlassView>

    );
}

const createStyles = (theme: any, FONTS: any) => StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottomColor: theme.border.accent,
        padding: 8
    },
    content: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    icon: {
        marginRight: 12,
    },
    textContainer: {
        flex: 1,
    },
    value: {
        fontSize: 14,
        color: theme.text.secondary,
        marginTop: 2,
    },

    text: {
        fontSize: 16,
        color: theme.text.primary,
        fontFamily: "Raleway",
        marginBottom: 8,
    },

});