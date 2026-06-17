// src/components/feature/SubscriptionModal.tsx
import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TouchableOpacity,
    ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/src/themes/Context';
import { createTextStyles } from '@/src/constants/TextStyles';
import { GlassView } from '../common/GlassView';
import Button from '../common/Button';

interface SubscriptionModalProps {
    visible: boolean;
    onClose: () => void;
    onSubscribe: () => void;
    remainingTime?: string;
}

const SubscriptionModal: React.FC<SubscriptionModalProps> = ({
    visible,
    onClose,
    onSubscribe,
    remainingTime = '24 часа',
}) => {
    const { theme } = useTheme();
    const FONTS = createTextStyles(theme);
    const styles = createStyles(theme, FONTS);
    const features = [
        {
            icon: 'infinite',
            title: 'Безлимитные анализы',
            description: 'Проводите анализы сколько угодно раз'
        },
        {
            icon: 'analytics',
            title: 'Детальный анализ',
            description: 'Расширенная статистика и рекомендации'
        },
        {
            icon: 'time',
            title: 'История изменений',
            description: 'Отслеживайте прогресс во времени'
        },
        {
            icon: 'medal',
            title: 'Приоритетная поддержка',
            description: 'Помощь 24/7'
        }
    ];

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <SafeAreaView style={styles.modalOverlay}>
                <GlassView style={styles.modalContent}>
                    <View style={styles.header}>
                        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                            <Ionicons name="close" size={24} color={theme.text.primary} />
                        </TouchableOpacity>
                    </View>

                    <ScrollView showsVerticalScrollIndicator={false}>
                        <View style={styles.iconContainer}>
                            <Ionicons name="diamond" size={60} color={theme.primary2} />
                        </View>

                        <Text style={styles.title}>Премиум доступ</Text>

                        <View style={styles.limitMessage}>
                            <Ionicons name="time-outline" size={24} color={theme.primary2} />
                            <Text style={styles.limitText}>
                                Вы использовали бесплатный анализ
                            </Text>
                            <Text style={styles.remainingText}>
                                Следующий бесплатный анализ через: {remainingTime}
                            </Text>
                        </View>

                        <View style={styles.featuresContainer}>
                            {features.map((feature, index) => (
                                <View key={index} style={styles.featureItem}>
                                    <Ionicons name={feature.icon as any} size={24} color={theme.primary2} />
                                    <View style={styles.featureTexts}>
                                        <Text style={styles.featureTitle}>{feature.title}</Text>
                                        <Text style={styles.featureDescription}>{feature.description}</Text>
                                    </View>
                                </View>
                            ))}
                        </View>

                        <View style={styles.pricingContainer}>
                            <Text style={styles.price}>499 ₽</Text>
                            <Text style={styles.pricePeriod}>/месяц</Text>
                        </View>

                        <View style={styles.buttonContainer}>
                            <Button
                                title="Оформить подписку"
                                variant="welcome"
                                onPress={onSubscribe}
                            />
                        </View>

                        <TouchableOpacity onPress={onClose} style={styles.cancelButton}>
                            <Text style={styles.cancelText}>Не сейчас</Text>
                        </TouchableOpacity>
                    </ScrollView>
                </GlassView>
            </SafeAreaView>
        </Modal>
    );
};

const createStyles = (theme: any, FONTS: any) => StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        width: '90%',
        maxHeight: '85%',
        borderRadius: 30,
        padding: 20,
        backgroundColor: theme.surfaceElevated,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        marginBottom: 10,
    },
    closeButton: {
        padding: 8,
        borderRadius: 20,
        backgroundColor: theme.inputBackground,
    },
    iconContainer: {
        alignItems: 'center',
        marginBottom: 20,
    },
    title: {
        ...FONTS.secondTitle,
        fontSize: 28,
        color: theme.text.primary,
        textAlign: 'center',
        marginBottom: 20,
    },
    limitMessage: {
        backgroundColor: theme.input,
        padding: 20,
        borderRadius: 16,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: theme.border.accent,
        alignItems: 'center',
        gap: 8,
    },
    limitText: {
        ...FONTS.text,
        color: theme.text.primary,
        textAlign: 'center',
    },
    remainingText: {
        ...FONTS.textSm,
        color: theme.primary2,
        textAlign: 'center',
        fontWeight: '600',
        fontSize: 16,
    },
    featuresContainer: {
        gap: 16,
        marginBottom: 24,
    },
    featureItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        backgroundColor: theme.inputBackground,
        padding: 12,
        borderRadius: 12,
    },
    featureTexts: {
        flex: 1,
    },
    featureTitle: {
        ...FONTS.text,
        color: theme.text.primary,
        fontWeight: '600',
    },
    featureDescription: {
        ...FONTS.textSm,
        color: theme.text.muted,
    },
    pricingContainer: {
        flexDirection: 'row',
        alignItems: 'baseline',
        justifyContent: 'center',
        marginBottom: 24,
    },
    price: {
        ...FONTS.health,
        fontSize: 36,
        color: theme.primary2,
    },
    pricePeriod: {
        ...FONTS.text,
        color: theme.text.muted,
        marginLeft: 4,
    },
    buttonContainer: {
        marginBottom: 16,
    },
    cancelButton: {
        alignItems: 'center',
        padding: 12,
    },
    cancelText: {
        ...FONTS.text,
        color: theme.text.muted,
    },
});

export default SubscriptionModal;