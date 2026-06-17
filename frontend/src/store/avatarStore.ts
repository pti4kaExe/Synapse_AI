import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';

export interface AvatarStore {
    avatarUri: string | null;
    setAvatar: (uri: string | null) => void;
    pickImage: () => Promise<void>;
    resetAvatar: () => void;
}

export const useAvatarStore = create<AvatarStore>()(
    persist(
        (set) => ({
            avatarUri: null,

            setAvatar: (uri) => set({ avatarUri: uri }),

            pickImage: async () => {
                try {
                    // Запрашиваем разрешение на доступ к галерее
                    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
                    
                    if (status !== 'granted') {
                        alert('Извините, нам нужен доступ к галерее чтобы выбрать фото');
                        return;
                    }

                    // Открываем галерею
                    const result = await ImagePicker.launchImageLibraryAsync({
                        mediaTypes: ImagePicker.MediaTypeOptions.Images,
                        allowsEditing: true,
                        aspect: [1, 1],
                        quality: 0.5,
                        base64: false,
                    });

                    if (!result.canceled) {
                        set({ avatarUri: result.assets[0].uri });
                    }
                } catch (error) {
                    console.error('Error picking image:', error);
                }
            },

            resetAvatar: () => set({ avatarUri: null }),
        }),
        {
            name: 'avatar-storage',
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);