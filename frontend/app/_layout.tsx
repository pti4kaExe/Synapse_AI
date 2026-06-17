import { Stack } from 'expo-router';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View, Text, I18nManager } from 'react-native';
import useFonts from '@/src/utils/useFonts';
import { useEffect } from 'react';
import { ThemeProvider } from '@/src/themes/Context';
import { useTheme } from '@/src/themes/Context'; 

function LoadingScreen() {
  const { theme } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Text style={{ color: theme.text.primary }}>Загрузка...</Text>
    </View>
  );
}

function RootLayoutContent() {
  const fontsLoaded = useFonts();

  if (!fontsLoaded) {
    return <LoadingScreen />;
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="light" translucent={false} />
      <SafeAreaView style={styles.container}>
        <Stack>
          <Stack.Screen name="welcome" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="(auth)" options={{ headerShown: false }} />
          <Stack.Screen name="(settings)" options={{ headerShown: false }} />
          <Stack.Screen name="(stats)" options={{ headerShown: false }} />
          <Stack.Screen name="(sports)" options={{ headerShown: false }} />
          <Stack.Screen name="(training)" options={{ headerShown: false }} />
          <Stack.Screen name="(monetization)" options={{ headerShown: false }} />
        </Stack>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

export default function RootLayout() {
  useEffect(() => {
    if (!I18nManager.isRTL) {
      I18nManager.allowRTL(true);
    }
  }, []);

  return (
    <ThemeProvider>
      <RootLayoutContent />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  }
});