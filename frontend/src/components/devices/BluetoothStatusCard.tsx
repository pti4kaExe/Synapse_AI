import React from 'react';
import { View, Text, Switch, StyleSheet } from 'react-native';
import { useTheme } from '@/src/themes/Context';
import { GlassView } from '@/src/components/common/GlassView';
import { Bluetooth } from 'lucide-react-native';
import { createTextStyles } from '@/src/constants/TextStyles';

interface BluetoothStatusCardProps {
    isEnabled: boolean;
    connectedCount: number;
    onToggle: () => void;
}

export const BluetoothStatusCard: React.FC<BluetoothStatusCardProps> = ({
    isEnabled,
    connectedCount,
    onToggle,

}) => {
    const { theme } = useTheme();
    const FONTS = createTextStyles(theme);
    const styles = createStyles(theme, FONTS);
    return (
        <GlassView variant='card' style={styles.card}>
            <View style={styles.header}>
                <View style={[
                    styles.iconContainer,
                    { backgroundColor: isEnabled ? 'rgba(76, 175, 122, 0.1)' : 'rgba(139, 139, 139, 0.1)' }
                ]}>
                    <Bluetooth
                        size={24}
                        color={isEnabled ? theme.primary2 : theme.text.tertiary}
                    />
                </View>

                <View style={styles.info}>
                    <Text style={styles.title}>
                        Bluetooth {isEnabled ? 'активен' : 'выключен'}
                    </Text>
                    <Text style={styles.subtitle}>
                        {connectedCount} {connectedCount === 1 ? 'устройство подключено' : 'устройства подключено'}
                    </Text>
                </View>

                <Switch
                    value={isEnabled}
                    onValueChange={onToggle}
                    trackColor={{ false: theme.surfaceHigh, true: theme.primary2 }}
                    thumbColor={theme.white}
                    ios_backgroundColor={theme.surfaceHigh}
                />
            </View>
        </GlassView>
    );
};

const createStyles = (theme: any, FONTS: any) => StyleSheet.create({
    card: {
        padding: 16,
        marginBottom: 24,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    info: {
        flex: 1,
    },
    title: {
        color: theme.text.primary,
        fontSize: 18,
        fontFamily: 'Raleway-SemiBold',
        marginBottom: 4,
    },
    subtitle: {
        color: theme.text.tertiary,
        fontSize: 14,
        fontFamily: 'Raleway',
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.inputBackground,
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 8,
    },
    searchIcon: {
        marginRight: 8,
    },
    searchInput: {
        flex: 1,
        color: theme.text.primary,
        fontSize: 16,
        fontFamily: 'Raleway',
        paddingVertical: 8,
    },
});