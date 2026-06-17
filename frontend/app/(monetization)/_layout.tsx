import { Stack } from 'expo-router';
import { Platform } from 'react-native';

export default function MonetizationLayout() {
    return (
        <Stack
            screenOptions={{
                headerShown: true,
                title: "",
                headerStyle: {
                    backgroundColor: '#243B63',
                    ...(Platform.OS === 'android' && { elevation: 0 }),
                    ...(Platform.OS === 'ios' && { shadowOpacity: 0 }),
                },
                headerTitleStyle: {
                    color: '#fff',
                    fontSize: 18,
                    fontFamily: 'Poppins-SemiBold',
                },
                headerTintColor: '#fff',
                headerTitleAlign: 'center',
            }}
        >
            <Stack.Screen name="subscription" options={{ headerShown: false }} />
        </Stack>
    );
}