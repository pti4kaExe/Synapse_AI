import { Stack } from 'expo-router';

export default function TrainingLayout() {

    return (
        <Stack
            screenOptions={{
                headerShown: false,
                animation: 'slide_from_right',
                presentation: 'card',
            }}
        >
            <Stack.Screen name="hard" />
            <Stack.Screen name="medium" />
            <Stack.Screen name="light" />
            <Stack.Screen name="all" />
            <Stack.Screen name="my" />
        </Stack>
    );
}
