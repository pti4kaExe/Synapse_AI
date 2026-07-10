// src/components/common/SuccessNotification.tsx
import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/src/themes/Context';
import { createTextStyles } from '@/src/constants/TextStyles';
import { GlassView } from './GlassView';

interface SuccessNotificationProps {
    visible: boolean;
    message: string;
    onHide: () => void;
    duration?: number;
}

const SuccessNotification: React.FC<SuccessNotificationProps> = ({
    visible,
    message,
    onHide,
    duration = 5000
}) => {
    const { theme } = useTheme();
    const FONTS = createTextStyles(theme);
    const styles = createStyles(theme, FONTS);
    const translateY = useRef(new Animated.Value(-100)).current;

    useEffect(() => {
        if (visible) {
            const animation = Animated.sequence([
                Animated.spring(translateY, {
                    toValue: 0,
                    useNativeDriver: true,
                    tension: 50,
                    friction: 8,
                }),
                Animated.delay(duration),
                Animated.spring(translateY, {
                    toValue: -100,
                    useNativeDriver: true,
                    tension: 50,
                    friction: 8,
                })
            ]);

            animation.start(({ finished }) => {
                if (finished) {
                    onHide();
                }
            });

            return () => {
                animation.stop();
            };
        }
    }, [duration, onHide, translateY, visible]);

    if (!visible) return null;

    return (
        <Animated.View style={[styles.container, { transform: [{ translateY }] }]}>
            <GlassView style={styles.content}>
                <View style={styles.iconContainer}>
                    <Ionicons name="checkmark-circle" size={32} color={theme.status.success} />
                </View>
                <Text style={styles.message}>{message}</Text>
            </GlassView>
        </Animated.View>
    );
};

const createStyles = (theme: any, FONTS: any) => StyleSheet.create({
    container: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
        paddingHorizontal: 16,
        paddingTop: 50,
    },
    content: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.surfaceElevated,
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: theme.status.success,
        shadowColor: theme.status.success,
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    iconContainer: {
        marginRight: 12,
    },
    message: {
        ...FONTS.text,
        color: theme.text.primary,
        flex: 1,
        fontSize: 16,
    },
});

export default SuccessNotification;
