// src/components/ai/WelcomeHeader.tsx
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useTheme } from '@/src/themes/Context';
import { createTextStyles } from '@/src/constants/TextStyles';
import { useSubscriptionStore } from '@/src/store/subscriptionStore';
import icon from "../../../assets/icons/icon.png";
import Button from '../common/Button';
import HealthAnalysisModal from '../API/HealthAnalysisModal';
import SubscriptionModal from '../feature/SubscriptionModal';

interface WelcomeHeaderProps {
    hasMessages?: boolean;
    onAnalysisComplete?: (data: { profile: any; files: any[] }) => void;
    autoOpenAnalysisKey?: number;
}

const WelcomeHeader: React.FC<WelcomeHeaderProps> = ({ hasMessages, onAnalysisComplete, autoOpenAnalysisKey = 0 }) => {
    const { theme } = useTheme();
    const FONTS = createTextStyles(theme);
    const styles = createStyles(theme, FONTS);
    const router = useRouter();
    const [modalVisible, setModalVisible] = useState(false);
    const [subscriptionModalVisible, setSubscriptionModalVisible] = useState(false);
    const lastAutoOpenKey = useRef(0);

    const {
        canPerformAnalysis,
        getRemainingTime,
        checkSubscriptionStatus,
        isSubscribed,
        lastAnalysisDate,
        analysesCount
    } = useSubscriptionStore();

    // Обновляем статус при каждом фокусе на экране
    useFocusEffect(
        useCallback(() => {
            console.log('WelcomeHeader focused, checking status...');
            checkSubscriptionStatus();
        }, [checkSubscriptionStatus])
    );

    // Также обновляем при монтировании
    useEffect(() => {
        checkSubscriptionStatus();
    }, [checkSubscriptionStatus]);

    const handleAnalysisPress = useCallback(() => {
        console.log('Analysis pressed, checking permissions...');
        console.log('isSubscribed:', isSubscribed);
        console.log('analysesCount:', analysesCount);
        console.log('lastAnalysisDate:', lastAnalysisDate);

        // Проверяем актуальный статус подписки
        const hasValidSubscription = checkSubscriptionStatus();

        // Проверяем, можно ли сделать анализ
        const canDoAnalysis = canPerformAnalysis();

        console.log('hasValidSubscription:', hasValidSubscription);
        console.log('canDoAnalysis:', canDoAnalysis);

        if (!hasValidSubscription && !canDoAnalysis) {
            console.log('Showing subscription modal');
            setSubscriptionModalVisible(true);
        } else {
            console.log('Opening analysis modal');
            setModalVisible(true);
        }
    }, [
        analysesCount,
        canPerformAnalysis,
        checkSubscriptionStatus,
        isSubscribed,
        lastAnalysisDate,
    ]);

    useEffect(() => {
        if (autoOpenAnalysisKey > 0 && autoOpenAnalysisKey !== lastAutoOpenKey.current) {
            lastAutoOpenKey.current = autoOpenAnalysisKey;
            const timer = setTimeout(() => {
                handleAnalysisPress();
            }, 0);

            return () => clearTimeout(timer);
        }
    }, [autoOpenAnalysisKey, handleAnalysisPress]);

    const handleSubscribe = () => {
        setSubscriptionModalVisible(false);
        router.push('/(monetization)/subscription');
    };

    if (hasMessages) return null;

    return (
        <>
            <View style={styles.container}>
                <Image style={styles.icon} source={icon} />

                <Text style={styles.welcomeText}>Добро пожаловать в AI-ассистента!</Text>

                <Text style={styles.description}>
                    Проведите анализ ваших данных о здоровье и получите персональные рекомендации
                </Text>

                <Text style={styles.disclaimer}>
                    Synapse AI не является врачом. Рекомендации носят информационный характер.
                </Text>

                <View style={styles.buttonContainer}>
                    <Button
                        title="Провести анализ"
                        variant="welcome"
                        onPress={handleAnalysisPress}
                    />
                </View>



                <HealthAnalysisModal
                    visible={modalVisible}
                    onClose={() => setModalVisible(false)}
                    onAnalysisComplete={onAnalysisComplete}
                />
            </View>

            <SubscriptionModal
                visible={subscriptionModalVisible}
                onClose={() => setSubscriptionModalVisible(false)}
                onSubscribe={handleSubscribe}
                remainingTime={getRemainingTime()}
            />
        </>
    );
};

const createStyles = (theme: any, FONTS: any) => StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
        borderRadius: 24,
        margin: 16,
    },
    icon: {
        width: 180,
        height: 180,
        marginBottom: 24,
        tintColor: theme.primary2,
    },
    welcomeText: {
        ...FONTS.secondTitle,
        fontSize: 26,
        textAlign: 'center',
        marginBottom: 12,
        color: theme.text.primary,
    },
    description: {
        ...FONTS.text,
        fontSize: 16,
        textAlign: 'center',
        marginBottom: 12,
        color: theme.text.secondary,
        paddingHorizontal: 20,
        lineHeight: 22,
    },
    disclaimer: {
        ...FONTS.textSm,
        fontSize: 12,
        textAlign: 'center',
        color: theme.text.muted,
        paddingHorizontal: 20,
        lineHeight: 17,
        marginBottom: 24,
    },
    buttonContainer: {
        width: '100%',
        maxWidth: 280,
        marginTop: 20,
    },
});

export default WelcomeHeader;
