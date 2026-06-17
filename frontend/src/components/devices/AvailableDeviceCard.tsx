import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '@/src/themes/Context';
import { GlassView } from '@/src/components/common/GlassView';
import { Plus, Watch, Smartphone, Activity, Scale, Headphones } from 'lucide-react-native';
import { createTextStyles } from '@/src/constants/TextStyles';

interface AvailableDeviceCardProps {
    id: string;
    name: string;
    type: string;
    onConnect: (id: string) => void;
}

export const AvailableDeviceCard: React.FC<AvailableDeviceCardProps> = ({
    id,
    name,
    type,
    onConnect
}) => {
    const { theme } = useTheme();
    const FONTS = createTextStyles(theme);
    const styles = createStyles(theme, FONTS);
    const getDeviceIcon = () => {
        switch (type) {
            case 'Смарт-часы':
                return <Watch size={28} color={theme.text.tertiary} />;
            case 'Смартфон':
                return <Smartphone size={28} color={theme.text.tertiary} />;
            case 'Фитнес-браслет':
                return <Activity size={28} color={theme.text.tertiary} />;
            case 'Умные весы':
                return <Scale size={28} color={theme.text.tertiary} />;
            case 'Наушники':
                return <Headphones size={28} color={theme.text.tertiary} />;
            default:
                return <Watch size={28} color={theme.text.tertiary} />;
        }
    };

    return (
        <GlassView variant='card' style={styles.card}>
            <View style={styles.header}>
                <View style={styles.iconContainer}>
                    {getDeviceIcon()}
                </View>

                <View style={styles.info}>
                    <Text style={styles.name}>{name}</Text>
                    <Text style={styles.type}>{type}</Text>
                </View>

                <TouchableOpacity
                    style={styles.connectButton}
                    onPress={() => onConnect(id)}
                >
                    <Plus size={20} color={theme.white} />
                </TouchableOpacity>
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
    },
    iconContainer: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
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
    },
    connectButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: theme.primary2,
        justifyContent: 'center',
        alignItems: 'center',
    },
});