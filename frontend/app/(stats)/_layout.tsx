import { useTheme } from '@/src/themes/Context';
import { Stack } from 'expo-router';
import { Platform } from 'react-native';

export default function StatsLayout() {
    const { theme } = useTheme();

    return (
        <Stack
            screenOptions={{
                
                headerShown: true,
                title: "",
                headerStyle: {
                    backgroundColor: theme.header,
                    ...(Platform.OS === 'android' && { elevation: 0 }),
                    ...(Platform.OS === 'ios' && { shadowOpacity: 0 }),
                },
                headerTitleStyle: {
                    color: theme.text.primary,
                    fontSize: 18,
                    fontFamily: 'Poppins-SemiBold',
                },
                headerTintColor: theme.text.primary,
                headerTitleAlign: 'center',
            }}
        >
            <Stack.Screen name="steps" options={{ title: 'Шаги' }} />
            <Stack.Screen name="heart-rate" options={{ title: 'Пульс' }} />
            <Stack.Screen name="sleep" options={{ title: 'Сон' }} />
            <Stack.Screen name="weight" options={{ title: 'Вес' }} />
            <Stack.Screen name="calories" options={{ title: 'Калории' }} />
            <Stack.Screen name="water" options={{ title: 'Вода' }} />
        </Stack>
    );
}