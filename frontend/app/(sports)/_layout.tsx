import { Stack } from 'expo-router';
import { Platform } from 'react-native';

export default function SportLayout() {
    return (
        <Stack
            screenOptions={{
                headerShown: true,
                title: "",
                headerStyle: {
                    backgroundColor: '#f9f9f9',
                    ...(Platform.OS === 'android' && { elevation: 0 }),
                    ...(Platform.OS === 'ios' && { shadowOpacity: 0 }),
                },
                headerTitleStyle: {
                    color: '#010000',
                    fontSize: 20,
                    fontFamily: 'Poppins-SemiBold',
                },
                headerTintColor: '#9a9595',
                headerTitleAlign: 'center',
            }}
        >
            <Stack.Screen name="walk" options={{ title: 'Ходьба' }} />
            <Stack.Screen name="running" options={{ title: 'Пробежка' }} />
            <Stack.Screen name="cycling" options={{ title: 'Езда на велосипеде' }} />
            <Stack.Screen name="treadmill" options={{ title: 'Беговая дорожка' }} />
            <Stack.Screen name="jumping" options={{ title: 'Скакалка' }} />
        </Stack>
    );
}