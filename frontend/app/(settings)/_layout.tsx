import { Stack } from 'expo-router';
import { Platform } from 'react-native';

export default function SettingsLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        presentation: 'card',
      }}
    >
      <Stack.Screen name="personal-data" options={{ title: "Личные данные" }} />
      <Stack.Screen name="notifications" options={{ title: "Уведомления" }} />
      <Stack.Screen name="support" options={{ title: "Поддержка" }} />
      <Stack.Screen name="privacy" options={{ title: "Конфиденциальность" }} />
      <Stack.Screen name="edit-profile" options={{ headerShown: false }} />

    </Stack>
  );
}