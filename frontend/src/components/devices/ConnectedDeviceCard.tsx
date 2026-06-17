import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '@/src/themes/Context';
import { GlassView } from '@/src/components/common/GlassView';
import { Battery, BatteryCharging, X, Watch, Smartphone, Activity, Scale, Headphones } from 'lucide-react-native';
import { createTextStyles } from '@/src/constants/TextStyles';

interface ConnectedDeviceCardProps {
    id: string;
    name: string;
    type: string;
    battery: number;
    lastSeen: string;
    isActive: boolean;
    onDisconnect: (id: string) => void;
}

export const ConnectedDeviceCard: React.FC<ConnectedDeviceCardProps> = ({
    id,
    name,
    type,
    battery,
    lastSeen,
    isActive,
    onDisconnect
}) => {
    const { theme } = useTheme();
    const FONTS = createTextStyles(theme);
    const styles = createStyles(theme, FONTS);

    const getDeviceIcon = () => {
        switch (type) {
            case 'Смарт-часы':
                return <Watch size={28} color={theme.primary2} />;
            case 'Смартфон':
                return <Smartphone size={28} color={theme.primary2} />;
            case 'Фитнес-браслет':
                return <Activity size={28} color={theme.primary2} />;
            case 'Умные весы':
                return <Scale size={28} color={theme.primary2} />;
            case 'Наушники':
                return <Headphones size={28} color={theme.primary2} />;
            default:
                return <Watch size={28} color={theme.primary2} />;
        }
    };

    const BatteryIcon = battery >= 90 ? BatteryCharging : Battery;

    return (
        <GlassView variant='card' style={styles.card}>
            <View style={styles.header}>
                <View style={styles.iconContainer}>
                    {getDeviceIcon()}
                </View>

                <View style={styles.info}>
                    <Text style={styles.name}>{name}</Text>
                    <Text style={styles.type}>{type}</Text>

                    <View style={styles.statusRow}>
                        <View style={[
                            styles.statusDot,
                            { backgroundColor: isActive ? theme.status.success : theme.status.error }
                        ]} />
                        <Text style={[
                            styles.statusText,
                            { color: isActive ? theme.status.success : theme.status.error }
                        ]}>
                            {isActive ? 'Активно' : 'Неактивно'}
                        </Text>
                    </View>
                </View>

                <TouchableOpacity
                    style={styles.disconnectButton}
                    onPress={() => onDisconnect(id)}
                >
                    <X size={20} color={theme.status.error} />
                </TouchableOpacity>
            </View>

            <View style={styles.footer}>
                <View style={styles.batteryContainer}>
                    <BatteryIcon size={16} color={theme.text.accent} />
                    <Text style={styles.batteryText}>{battery}%</Text>
                </View>
                <Text style={styles.lastSeen}>{lastSeen}</Text>
            </View>
        </GlassView>
    );
};

const createStyles = (theme: any, FONTS: any) => StyleSheet.create({
    card: {
        padding: 16,
        marginBottom: 12,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    iconContainer: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: 'rgba(77, 159, 255, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    info: {
        flex: 1,
    },
    name: {
        color: theme.text.primary,
        fontSize: 18,
        fontFamily: 'Raleway-SemiBold',
        marginBottom: 2,
    },
    type: {
        color: theme.text.tertiary,
        fontSize: 14,
        fontFamily: 'Raleway',
        marginBottom: 4,
    },
    statusRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    statusDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginRight: 6,
    },
    statusText: {
        fontSize: 12,
        fontFamily: 'Raleway-SemiBold',
    },
    disconnectButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(244, 67, 102, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderTopWidth: 1,
        borderTopColor: theme.border.light,
        paddingTop: 12,
    },
    batteryContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    batteryText: {
        color: theme.text.accent,
        fontSize: 14,
        fontFamily: 'Raleway-SemiBold',
        marginLeft: 6,
    },
    lastSeen: {
        color: theme.text.muted,
        fontSize: 12,
        fontFamily: 'Raleway',
    },
});