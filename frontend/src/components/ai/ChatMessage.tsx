// src/components/ai/ChatMessage.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/src/themes/Context';
import { createTextStyles } from '@/src/constants/TextStyles';
import { GlassView } from '../common/GlassView';
import GoalOptionButton, { GoalOption } from './GoalOptionButton';

export type MessageType = 'user' | 'assistant' | 'options';

export interface Message {
    id: string;
    type: MessageType;
    content: string;
    timestamp: Date;
    options?: GoalOption[];
}

interface ChatMessageProps {
    message: Message;
    onOptionSelect?: (option: GoalOption) => void;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message, onOptionSelect }) => {
    const { theme } = useTheme();
    const FONTS = createTextStyles(theme);
    const styles = createStyles(theme, FONTS);
    const isUser = message.type === 'user';
    const isAssistant = message.type === 'assistant';
    const isOptions = message.type === 'options';

    return (
        <View style={[
            styles.container,
            isUser ? styles.userContainer : styles.assistantContainer
        ]}>
            <View style={[
                styles.messageWrapper,
                isUser ? styles.userWrapper : styles.assistantWrapper
            ]}>
                {isOptions ? (
                    <GlassView style={styles.optionsContainer}>
                        <Text style={styles.optionsTitle}>{message.content}</Text>
                        <View style={styles.optionsGrid}>
                            {message.options?.map((option) => (
                                <GoalOptionButton
                                    key={option.id}
                                    option={option}
                                    onSelect={onOptionSelect!}
                                />
                            ))}
                        </View>
                    </GlassView>
                ) : (
                    <View style={[
                        styles.messageBubble,
                        isUser ? styles.userBubble : styles.assistantBubble
                    ]}>
                        <Text style={[
                            styles.messageText,
                            isUser ? styles.userText : styles.assistantText
                        ]}>
                            {message.content}
                        </Text>
                        <Text style={styles.timestamp}>
                            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </Text>
                    </View>
                )}
            </View>
        </View>
    );
};

const createStyles = (theme: any, FONTS: any) => StyleSheet.create({
    container: {
        flexDirection: 'row',
        marginVertical: 6,
        paddingHorizontal: 16,
    },
    userContainer: {
        justifyContent: 'flex-end',
    },
    assistantContainer: {
        justifyContent: 'flex-start',
    },
    messageWrapper: {
        maxWidth: '85%',
    },
    userWrapper: {
        alignSelf: 'flex-end',
    },
    assistantWrapper: {
        alignSelf: 'flex-start',
    },
    messageBubble: {
        padding: 12,
        paddingHorizontal: 16,
        borderRadius: 20,
        maxWidth: '100%',
    },
    userBubble: {
        backgroundColor: theme.primary2,
        borderBottomRightRadius: 4,
    },
    assistantBubble: {
        backgroundColor: theme.surfaceElevated,
        borderBottomLeftRadius: 4,
        borderWidth: 1,
        borderColor: theme.border.light,
    },
    messageText: {
        ...FONTS.text,
        fontSize: 15,
        lineHeight: 20,
        marginBottom: 4,
    },
    userText: {
        color: theme.white,
    },
    assistantText: {
        color: theme.text.primary,
    },
    timestamp: {
        ...FONTS.textSm,
        fontSize: 10,
        color: theme.text.muted,
        alignSelf: 'flex-end',
        marginTop: 2,
    },
    optionsContainer: {
        padding: 16,
        borderRadius: 20,
        backgroundColor: theme.surfaceElevated,
        borderWidth: 1,
        borderColor: theme.border.accent,
    },
    optionsTitle: {
        ...FONTS.text,
        fontSize: 16,
        color: theme.text.primary,
        marginBottom: 16,
        textAlign: 'center',
    },
    optionsGrid: {
        flexDirection: 'column',
        justifyContent: 'space-around',
        gap: 8,
    },
});

export default ChatMessage;