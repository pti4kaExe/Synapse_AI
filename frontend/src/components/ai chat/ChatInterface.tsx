// src/components/ai/ChatInterface.tsx
import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
    TextInput,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import { useTheme } from '@/src/themes/Context';
import { createTextStyles } from '@/src/constants/TextStyles';
import { useSubscriptionStore } from '@/src/store/subscriptionStore';
import ChatMessage, { Message } from './ChatMessage';
import { GlassView } from '../common/GlassView';
import { useUserStore } from '@/src/store/userStore';
import chatService from '@/src/service/chatService';
import {
    formatAnalysisMessage,
    formatRecommendationsMessage,
    GOAL_OPTIONS,
    NEXT_STEP_OPTIONS
} from '@/src/utils/messageFormatters';
import { GoalOption } from './GoalOptionButton';
import SubscriptionModal from '../feature/SubscriptionModal';
import { useWorkoutStore } from '@/src/store/workoutStore';
import { WorkoutLinkSuggestion } from '@/src/service/healthApi';

interface ChatInterfaceProps {
    onBack: () => void;
    onNewAnalysis?: () => void;
    initialData: {
        profile: any;
        files: any[];
    };
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ onBack, onNewAnalysis, initialData }) => {
    const { theme } = useTheme();
    const FONTS = createTextStyles(theme);
    const styles = createStyles(theme, FONTS);
    const router = useRouter();
    const { user, setLastAnalysis } = useUserStore();
    const {
        canPerformAnalysis,
        getRemainingTime,
        incrementAnalysis,
        isSubscribed,
        checkSubscriptionStatus,
    } = useSubscriptionStore();

    const [messages, setMessages] = useState<Message[]>([]);
    const [isTyping, setIsTyping] = useState(false);
    const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);
    const [analysisCompleted, setAnalysisCompleted] = useState(false);
    const [inputText, setInputText] = useState('');
    const [analysisContext, setAnalysisContext] = useState<any>(initialData);
    const { addWorkout } = useWorkoutStore();

    const flatListRef = useRef<FlatList>(null);

    // Проверяем статус подписки при каждом фокусе на экране
    useFocusEffect(
        useCallback(() => {
            checkSubscriptionStatus();
            if (isSubscribed) {
                setShowSubscriptionModal(false);
            }
        }, [checkSubscriptionStatus, isSubscribed])
    );

    useEffect(() => {
        if (messages.length > 0) {
            setTimeout(() => {
                flatListRef.current?.scrollToEnd({ animated: true });
            }, 100);
        }
    }, [messages]);

    const handleDiamondPress = () => {
        router.push('/(monetization)/subscription');
    };

    const createMessageId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    const addUserMessage = useCallback((content: string) => {
        const message: Message = {
            id: createMessageId(),
            type: 'user',
            content,
            timestamp: new Date(),
        };
        setMessages(prev => [...prev, message]);
    }, []);

    const addAssistantMessage = useCallback((content: string) => {
        const message: Message = {
            id: createMessageId(),
            type: 'assistant',
            content,
            timestamp: new Date(),
        };
        setMessages(prev => [...prev, message]);
    }, []);

    const addWorkoutSuggestionMessage = useCallback((suggestion: WorkoutLinkSuggestion) => {
        const message: Message = {
            id: createMessageId(),
            type: 'workout-link',
            content: suggestion.description,
            timestamp: new Date(),
            workoutSuggestion: suggestion,
            workoutSaved: false,
        };
        setMessages(prev => [...prev, message]);
    }, []);

    const addAnalysisMessage = useCallback((content: string, analysisResult: any) => {
        const message: Message = {
            id: createMessageId(),
            type: 'analysis',
            content,
            timestamp: new Date(),
            analysisResult,
        };
        setMessages(prev => [...prev, message]);
    }, []);

    const addRecommendationsMessage = useCallback((content: string, recommendationResult: any) => {
        const message: Message = {
            id: createMessageId(),
            type: 'recommendations',
            content,
            timestamp: new Date(),
            recommendationResult,
        };
        setMessages(prev => [...prev, message]);
    }, []);

    const addOptionsMessage = useCallback((content: string, options: GoalOption[]) => {
        const message: Message = {
            id: createMessageId(),
            type: 'options',
            content,
            timestamp: new Date(),
            options,
        };
        setMessages(prev => [...prev, message]);
    }, []);

    const startChat = useCallback(async () => {
        addUserMessage("Хочу проанализировать свои данные");

        setTimeout(async () => {
            setIsTyping(true);

            try {
                const result = await chatService.analyzeData(
                    initialData.profile,
                    initialData.files,
                    user?.id ? String(user.id) : 'temp-user-id'
                );

                if (result.success) {
                    setIsTyping(false);

                    if (!isSubscribed) {
                        incrementAnalysis();
                    }

                    setAnalysisCompleted(true);
                    setAnalysisContext(result);
                    setLastAnalysis(result);

                    const analysisMessage = formatAnalysisMessage(result, initialData.profile.name);
                    addAnalysisMessage(analysisMessage, result);

                    setTimeout(() => {
                        addOptionsMessage('Выберите вашу цель:', GOAL_OPTIONS);
                    }, 500);
                }
            } catch (error: any) {
                setIsTyping(false);
                Alert.alert('Ошибка', error.message || 'Не удалось получить анализ');
            }
        }, 500);
    }, [
        addAnalysisMessage,
        addOptionsMessage,
        addUserMessage,
        incrementAnalysis,
        initialData.files,
        initialData.profile,
        isSubscribed,
        setLastAnalysis,
        user?.id,
    ]);

    useEffect(() => {
        startChat();
    }, [startChat]);

    const handleGoalSelect = async (option: GoalOption) => {
        addUserMessage(option.text);
        setIsTyping(true);

        try {
            const result = await chatService.getRecommendations(
                option.value,
                initialData.profile
            );

            if (result.success) {
                setIsTyping(false);

                if (result.workoutPlan && Array.isArray(result.workoutPlan) && result.workoutPlan.length > 0) {
                    const { addWorkouts } = useWorkoutStore.getState();
                    addWorkouts(result.workoutPlan);
                    console.log(`💾 Сохранено ${result.workoutPlan.length} тренировок в стор`);
                }

                const recommendationsMessage = formatRecommendationsMessage(result);
                addRecommendationsMessage(recommendationsMessage, result);

                setTimeout(() => {
                    addOptionsMessage('Что дальше?', NEXT_STEP_OPTIONS);
                }, 500);
            }
        } catch (error: any) {
            setIsTyping(false);
            Alert.alert('Ошибка', error.message || 'Не удалось получить рекомендации');
        }
    };


    const handleSendMessage = async () => {
        const text = inputText.trim();
        if (!text || isTyping) return;

        const chatHistory = messages
            .filter((message) => message.type === 'user' || message.type === 'assistant')
            .slice(-10)
            .map((message) => ({
                role: message.type as 'user' | 'assistant',
                content: message.content,
            }));

        setInputText('');
        addUserMessage(text);
        setIsTyping(true);

        try {
            const workoutUrl = text.match(/https?:\/\/[^\s]+/i)?.[0]?.replace(/[),.!?]+$/, '');
            if (workoutUrl) {
                const profile = initialData.profile || {};
                const suggestion = await chatService.analyzeWorkoutLink(
                    workoutUrl,
                    {
                        name: profile.name || user?.name || '',
                        age: Number(profile.age || user?.age) || 30,
                        height: Number(profile.height || user?.height) || 170,
                        weight: Number(profile.weight || user?.weight) || 70,
                        gender: profile.gender === 'female' || user?.gender === 'female' ? 'female' : 'male',
                        healthGoal: profile.healthGoal || user?.healthGoal || 'maintain',
                    },
                    text.replace(workoutUrl, '').trim(),
                );
                setIsTyping(false);
                addWorkoutSuggestionMessage(suggestion);
                return;
            }

            const result = await chatService.sendMessage(
                text,
                initialData.profile,
                analysisContext,
                chatHistory
            );

            setIsTyping(false);
            addAssistantMessage(result.message);
        } catch (error: any) {
            setIsTyping(false);
            Alert.alert('Ошибка', error.message || 'Не удалось получить ответ AI');
        }
    };

    const handleSaveLinkedWorkout = (messageId: string, suggestion: WorkoutLinkSuggestion) => {
        addWorkout({
            id: `link-${Date.now()}`,
            userId: user?.id ? String(user.id) : 'local-user',
            title: suggestion.title,
            description: suggestion.description,
            duration: `${suggestion.durationMinutes} мин`,
            difficulty: suggestion.difficulty,
            category: 'custom',
            goal: user?.healthGoal || 'custom',
            exercises: suggestion.exercises.map(name => ({ name, description: '' })),
            dateRecommended: new Date().toISOString(),
            completed: false,
            calories: suggestion.estimatedCalories,
            source: 'custom',
            externalUrl: suggestion.url,
        });
        setMessages(prev => prev.map(message => message.id === messageId ? { ...message, workoutSaved: true } : message));
        Alert.alert('Тренировка добавлена', 'Она появилась на странице «Тренировки».');
    };

    const requestNewAnalysisFiles = () => {
        setMessages([]);
        setAnalysisCompleted(false);
        setAnalysisContext(null);

        if (onNewAnalysis) {
            onNewAnalysis();
            return;
        }

        onBack();
    };

    const handleOptionSelect = (option: GoalOption) => {
        const hasValidSubscription = checkSubscriptionStatus();

        if (analysisCompleted && (option.id === 'another' || option.id === 'restart')) {
            if (!hasValidSubscription) {
                setShowSubscriptionModal(true);
                return;
            }
            if (option.id === 'restart') {
                requestNewAnalysisFiles();
                return;
            } else if (option.id === 'another') {
                addOptionsMessage('Выберите другую цель:', GOAL_OPTIONS);
                return;
            }
        }

        if (option.id === 'restart') {
            if (!hasValidSubscription && !canPerformAnalysis()) {
                setShowSubscriptionModal(true);
                return;
            }
            requestNewAnalysisFiles();
        } else if (option.id === 'another') {
            addOptionsMessage('Выберите другую цель:', GOAL_OPTIONS);
        } else {
            handleGoalSelect(option);
        }
    };

    const handleBackPress = () => {
        onBack();
    };

    const handleSubscribe = () => {
        setShowSubscriptionModal(false);
        router.push('/(monetization)/subscription');
    };

    return (
        <>
            <View style={styles.container}>
                <GlassView style={styles.header}>
                    <TouchableOpacity onPress={handleBackPress} style={styles.backButton}>
                        <Ionicons name="arrow-back" size={24} color={theme.text.primary} />
                    </TouchableOpacity>

                    <View style={styles.headerTitle}>
                        <Text style={styles.headerText}>AI Ассистент</Text>
                        <Text style={styles.headerSubtext}>Персональный тренер</Text>
                    </View>

                    {/* Кнопка алмазика для перехода к подписке */}
                    <TouchableOpacity onPress={handleDiamondPress} style={styles.diamondButton}>
                        <Ionicons
                            name="diamond"
                            size={24}
                            color={isSubscribed ? theme.primary2 : theme.text.muted}
                        />
                        {isSubscribed && (
                            <View style={styles.activeDot} />
                        )}
                    </TouchableOpacity>
                </GlassView>

                <FlatList
                    ref={flatListRef}
                    data={messages}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => (
                        <ChatMessage message={item} onOptionSelect={handleOptionSelect} onSaveWorkout={handleSaveLinkedWorkout} />
                    )}
                    contentContainerStyle={styles.messagesList}
                    showsVerticalScrollIndicator={false}
                    ListFooterComponent={
                        isTyping ? (
                            <View style={styles.typingContainer}>
                                <View style={[styles.messageBubble, styles.assistantBubble]}>
                                    <Text style={styles.typingText}>AI печатает...</Text>
                                    <ActivityIndicator size="small" color={theme.primary2} />
                                </View>
                            </View>
                        ) : null
                    }
                />

                <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
                    <View style={styles.composer}>
                        <TextInput
                            style={styles.input}
                            value={inputText}
                            onChangeText={setInputText}
                            placeholder="Спросите AI или вставьте ссылку на тренировку..."
                            placeholderTextColor={theme.text.muted}
                            multiline
                            maxLength={1000}
                            editable={!isTyping}
                            returnKeyType="send"
                            onSubmitEditing={handleSendMessage}
                        />
                        <TouchableOpacity
                            style={[
                                styles.sendButton,
                                (!inputText.trim() || isTyping) && styles.sendButtonDisabled
                            ]}
                            onPress={handleSendMessage}
                            disabled={!inputText.trim() || isTyping}
                        >
                            <Ionicons name="send" size={20} color={theme.white} />
                        </TouchableOpacity>
                    </View>
                </KeyboardAvoidingView>
            </View>

            <SubscriptionModal
                visible={showSubscriptionModal}
                onClose={() => setShowSubscriptionModal(false)}
                onSubscribe={handleSubscribe}
                remainingTime={getRemainingTime()}
            />
        </>
    );
};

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
        backgroundColor: theme.glassBg,
        borderBottomWidth: 1,
        borderBottomColor: theme.border.light,
    },
    backButton: {
        padding: 8,
        borderRadius: 20,
        backgroundColor: theme.inputBackground,
    },
    diamondButton: {
        padding: 8,
        borderRadius: 20,
        backgroundColor: theme.inputBackground,
        position: 'relative',
    },
    activeDot: {
        position: 'absolute',
        top: 6,
        right: 6,
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: theme.status.success,
        borderWidth: 1,
        borderColor: theme.white,
    },
    headerTitle: {
        alignItems: 'center',
    },
    headerText: {
        ...FONTS.cardTitle,
        fontSize: 18,
        color: theme.text.primary,
    },
    headerSubtext: {
        ...FONTS.textSm,
        fontSize: 12,
        color: theme.text.muted,
    },
    placeholder: {
        width: 40,
    },
    messagesList: {
        paddingVertical: 16,
        paddingHorizontal: 12,
        flexGrow: 1,
    },
    composer: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        gap: 10,
        paddingHorizontal: 14,
        paddingTop: 10,
        paddingBottom: 12,
        backgroundColor: theme.glassBg,
        borderTopWidth: 0,
    },
    input: {
        ...FONTS.text,
        flex: 1,
        minHeight: 44,
        maxHeight: 110,
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 16,
        backgroundColor: theme.inputBackground,
        borderWidth: 1,
        borderColor: theme.border.light,
        color: theme.text.primary,
        fontSize: 15,
        lineHeight: 20,
    },
    sendButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.primary2,
    },
    sendButtonDisabled: {
        opacity: 0.45,
    },
    typingContainer: {
        flexDirection: 'row',
        marginVertical: 6,
        paddingHorizontal: 16,
    },
    messageBubble: {
        padding: 12,
        paddingHorizontal: 16,
        borderRadius: 20,
        maxWidth: '85%',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    assistantBubble: {
        backgroundColor: theme.surfaceElevated,
        borderBottomLeftRadius: 4,
        borderWidth: 1,
        borderColor: theme.border.light,
    },
    typingText: {
        ...FONTS.text,
        fontSize: 14,
        color: theme.text.muted,
    },
});

export default ChatInterface;
