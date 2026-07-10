import React, { useState, useCallback } from 'react';
import { StyleSheet } from 'react-native';
import { useFocusEffect } from 'expo-router';
import Background from '@/src/components/feature/Background';
import WelcomeHeader from '@/src/components/ai chat/WelcomeHeader';
import ChatInterface from '@/src/components/ai chat/ChatInterface';
import { useSubscriptionStore } from '@/src/store/subscriptionStore';
import { useTheme } from '@/src/themes/Context';
import { createTextStyles } from '@/src/constants/TextStyles';

export default function AIScreen() {
    const { theme } = useTheme();
    const FONTS = createTextStyles(theme);
    const styles = createStyles(theme, FONTS);
    const [showChat, setShowChat] = useState(false);
    const [chatData, setChatData] = useState<{
        profile: any;
        files: any[];
    } | null>(null);
    const [autoOpenAnalysisKey, setAutoOpenAnalysisKey] = useState(0);

    const { checkSubscriptionStatus } = useSubscriptionStore();

    // Проверяем статус при каждом фокусе на экране
    useFocusEffect(
        useCallback(() => {
            checkSubscriptionStatus();
        }, [checkSubscriptionStatus])
    );

    const handleAnalysisComplete = (data: { profile: any; files: any[] }) => {
        setChatData(data);
        setShowChat(true);
    };

    const handleBackFromChat = () => {
        setShowChat(false);
        setChatData(null);
        // Принудительно проверяем статус при возврате
        checkSubscriptionStatus();
    };

    const handleNewAnalysis = () => {
        setShowChat(false);
        setChatData(null);
        setAutoOpenAnalysisKey(prev => prev + 1);
        checkSubscriptionStatus();
    };

    return (
        <Background withTabs scrollable={false} style={styles.container} >
            {!showChat ? (
                <WelcomeHeader
                    onAnalysisComplete={handleAnalysisComplete}
                    autoOpenAnalysisKey={autoOpenAnalysisKey}
                />
            ) : (
                chatData && (
                    <ChatInterface
                        onBack={handleBackFromChat}
                        onNewAnalysis={handleNewAnalysis}
                        initialData={chatData}
                    />
                )
            )}
        </Background>
    );
}

const createStyles = (theme: any, FONTS: any) => StyleSheet.create({
    container: {
        paddingTop: 0,
    }
});
