// src/components/ui/Avatar.tsx
import React from 'react';
import { View, Image, StyleSheet, Pressable } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useAvatarStore } from '@/src/store/avatarStore';
import { useTheme } from '@/src/themes/Context';
import { router } from 'expo-router';

interface AvatarProps {
    size?: 'small' | 'medium' | 'large';
    onPress?: () => void;
    editable?: boolean; // если true, при клике открывается галерея
    navigateToProfile?: boolean; // если true, при клике переходим в профиль
    showPlusIcon?: boolean;
    uri?: string | null;
    style?: any;
}

const Avatar: React.FC<AvatarProps> = ({
    size = 'medium',
    onPress,
    editable = false,
    navigateToProfile = false,
    showPlusIcon = true,
    uri,
    style,
}) => {
    const { theme } = useTheme();
    const { avatarUri, pickImage } = useAvatarStore();

    const currentUri = uri !== undefined ? uri : avatarUri;

    const getSizeDimensions = () => {
        switch (size) {
            case 'small': return 40;
            case 'large': return 80;
            default: return 60;
        }
    };

    const dimension = getSizeDimensions();

    const handlePress = async () => {
        // Определяем приоритет действий:
        // 1. Если есть кастомный onPress - выполняем его
        // 2. Если editable true - открываем галерею
        // 3. Если navigateToProfile true - переходим в профиль

        if (onPress) {
            onPress();
        } else if (editable) {
            await pickImage();
        } else if (navigateToProfile) {
            router.push("/(tabs)/profile");
        }
    };

    return (
        <Pressable
            onPress={handlePress}
            style={[
                styles.container,
                {
                    width: dimension,
                    height: dimension,
                    borderRadius: dimension / 2,
                },
                style
            ]}
        >
            {currentUri ? (
                <Image
                    source={{ uri: currentUri }}
                    style={styles.image}
                    resizeMode="cover"
                />
            ) : (
                <View style={[
                    styles.placeholder,
                    {
                        backgroundColor: theme.glassBgDark || '#E0E0E0',
                        borderRadius: dimension / 2,
                    }
                ]}>
                    {showPlusIcon && (
                        <MaterialIcons
                            name="add-a-photo"
                            size={dimension * 0.4}
                            color={theme.text?.secondary || '#666666'}
                        />
                    )}
                </View>
            )}
        </Pressable>
    );
};

const styles = StyleSheet.create({
    container: {
        overflow: 'hidden',
        position: 'relative',
    },
    image: {
        width: '100%',
        height: '100%',
    },
    placeholder: {
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },
});

export default Avatar;