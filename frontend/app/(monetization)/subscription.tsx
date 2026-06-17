// src/app/(monetization)/subscription/index.tsx
import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/src/themes/Context';
import { createTextStyles } from '@/src/constants/TextStyles';
import Background from '@/src/components/feature/Background';
import { GlassView } from '@/src/components/common/GlassView';
import Button from '@/src/components/common/Button';
import { useSubscriptionStore } from '@/src/store/subscriptionStore';
import SuccessNotification from '@/src/components/common/SuccessNotification';

export default function SubscriptionScreen() {
    const { theme } = useTheme();
    const FONTS = createTextStyles(theme);
    const styles = createStyles(theme, FONTS);
    const router = useRouter();
    const { setSubscribed } = useSubscriptionStore();
    const [showSuccess, setShowSuccess] = useState(false);

    const handleSubscribe = () => {
        // Имитация успешной оплаты
        const endDate = new Date();
        endDate.setMonth(endDate.getMonth() + 1);

        setSubscribed(true, endDate.toISOString());
        setShowSuccess(true);
    };

    const handleSuccessHide = () => {
        setShowSuccess(false);
        // Возвращаемся и принудительно обновляем данные
        router.back();
    };

    const features = [
        {
            icon: 'infinite',
            title: 'Безлимитные анализы',
            description: 'Проводите анализы сколько угодно раз без ограничений'
        },
        {
            icon: 'analytics',
            title: 'Детальный анализ',
            description: 'Расширенная статистика, графики и персональные рекомендации'
        },
        {
            icon: 'time',
            title: 'История изменений',
            description: 'Отслеживайте свой прогресс в динамике'
        },
        {
            icon: 'medal',
            title: 'Приоритетная поддержка',
            description: 'Помощь 24/7 от наших специалистов'
        },
        {
            icon: 'document-text',
            title: 'Экспорт данных',
            description: 'Выгружайте отчеты в PDF и CSV'
        },
        {
            icon: 'people',
            title: 'Семейный доступ',
            description: 'Добавьте до 3 членов семьи'
        }
    ];

    return (
        <Background scrollable={false} noPadding={false}>
            <SafeAreaView style={styles.container} edges={['top']}>
                <SuccessNotification
                    visible={showSuccess}
                    message="Платёж успешно выполнен! Подписка активирована."
                    onHide={handleSuccessHide}
                />

                <View style={styles.header}>
                    <TouchableOpacity
                        onPress={() => router.back()}
                        style={styles.backButton}
                    >
                        <Ionicons name="arrow-back" size={24} color={theme.text.primary} />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Премиум подписка</Text>
                    <View style={styles.placeholder} />
                </View>

                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scrollContent}
                >
                    <GlassView style={styles.promoCard}>
                        <Ionicons name="diamond" size={80} color={theme.primary2} />
                        <Text style={styles.promoTitle}>SynapseAI Premium</Text>
                        <Text style={styles.promoSubtitle}>
                            Разблокируйте все возможности AI-ассистента
                        </Text>

                        <View style={styles.pricingCard}>
                            <Text style={styles.price}>499 ₽</Text>
                            <Text style={styles.pricePeriod}>/месяц</Text>
                        </View>

                        <Text style={styles.savingText}>
                            Экономия до 70% при годовой подписке
                        </Text>
                    </GlassView>

                    <View style={styles.featuresSection}>
                        <Text style={styles.sectionTitle}>Что включено:</Text>

                        {features.map((feature, index) => (
                            <View key={index} style={styles.featureItem}>
                                <View style={styles.featureIcon}>
                                    <Ionicons name={feature.icon as any} size={24} color={theme.primary2} />
                                </View>
                                <View style={styles.featureContent}>
                                    <Text style={styles.featureTitle}>{feature.title}</Text>
                                    <Text style={styles.featureDescription}>{feature.description}</Text>
                                </View>
                            </View>
                        ))}
                    </View>

                    <View style={styles.footer}>
                        <Button
                            title="Оформить подписку"
                            variant="welcome"
                            onPress={handleSubscribe}
                        />

                        {__DEV__ && (
                            <TouchableOpacity
                                onPress={() => {
                                    setSubscribed(false);
                                    Alert.alert("Успешно", "Подписка сброшена");
                                    router.back();
                                }}
                                style={[styles.restoreButton, { borderColor: theme.status.error }]}
                            >
                                <Text style={[styles.restoreText, { color: theme.status.error }]}>
                                    🗑️ Сбросить подписку (тест)
                                </Text>
                            </TouchableOpacity>
                        )}

                        <Text style={styles.termsText}>
                            Оплата будет списана с вашего аккаунта при подтверждении покупки.
                            Подписка автоматически продлевается, если отключить автопродление
                            не позднее чем за 24 часа до окончания текущего периода.
                        </Text>
                    </View>
                </ScrollView>
            </SafeAreaView>
        </Background>
    );
}

const createStyles = (theme: any, FONTS: any) => StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: 'transparent',
    },
    backButton: {
        padding: 8,
        borderRadius: 20,
        backgroundColor: theme.inputBackground,
    },
    headerTitle: {
        ...FONTS.cardTitle,
        fontSize: 18,
        color: theme.text.primary,
    },
    placeholder: {
        width: 40,
    },
    scrollContent: {
        paddingBottom: 20,
    },
    promoCard: {
        margin: 16,
        padding: 24,
        borderRadius: 30,
        alignItems: 'center',
        backgroundColor: theme.surfaceElevated,
    },
    promoTitle: {
        ...FONTS.secondTitle,
        fontSize: 24,
        color: theme.text.primary,
        marginTop: 16,
        marginBottom: 8,
    },
    promoSubtitle: {
        ...FONTS.text,
        color: theme.text.secondary,
        textAlign: 'center',
        marginBottom: 24,
    },
    pricingCard: {
        flexDirection: 'row',
        alignItems: 'baseline',
        justifyContent: 'center',
        marginBottom: 8,
    },
    price: {
        ...FONTS.health,
        fontSize: 48,
        color: theme.primary2,
    },
    pricePeriod: {
        ...FONTS.textBig,
        color: theme.text.muted,
        marginLeft: 4,
    },
    savingText: {
        ...FONTS.textSm,
        color: theme.status.success,
        fontWeight: '600',
    },
    featuresSection: {
        padding: 16,
    },
    sectionTitle: {
        ...FONTS.cardTitle,
        fontSize: 20,
        color: theme.text.primary,
        marginBottom: 16,
    },
    featureItem: {
        flexDirection: 'row',
        marginBottom: 16,
        gap: 12,
    },
    featureIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: theme.input,
        alignItems: 'center',
        justifyContent: 'center',
    },
    featureContent: {
        flex: 1,
    },
    featureTitle: {
        ...FONTS.text,
        color: theme.text.primary,
        fontWeight: '600',
        marginBottom: 4,
    },
    featureDescription: {
        ...FONTS.textSm,
        color: theme.text.muted,
    },
    footer: {
        padding: 16,
        gap: 16,
    },
    restoreButton: {
        alignItems: 'center',
        padding: 12,
    },
    restoreText: {
        ...FONTS.text,
        color: theme.primary2,
    },
    termsText: {
        ...FONTS.textSm,
        color: theme.text.muted,
        textAlign: 'center',
        fontSize: 12,
        marginTop: 16,
    },
});