// app/(auth)/privacy-policy.tsx
import React, { useState } from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';
import { useTheme } from '@/src/themes/Context';
import { Stack } from 'expo-router';

export default function PrivacyPolicyScreen() {
    const { theme } = useTheme();
    const [loading, setLoading] = useState(true);

    // Исправленная ссылка на PDF (прямая ссылка на скачивание)
    const pdfUrl = 'https://drive.google.com/uc?export=download&id=1CfwQUyx2sM1ukxrbfOLvh33ibq7-wfcg';

    // Используем Google Docs Viewer для отображения PDF
    const googleDocsUrl = `https://docs.google.com/viewer?url=${encodeURIComponent(pdfUrl)}&embedded=true`;

    return (
        <>
            <Stack.Screen
                options={{
                    title: 'Политика конфиденциальности',
                    headerStyle: { backgroundColor: theme.background },
                    headerTintColor: theme.text.primary,
                }}
            />
            <View style={[styles.container, { backgroundColor: theme.background }]}>
                {loading && (
                    <ActivityIndicator
                        size="large"
                        color={theme.primary}
                        style={styles.loader}
                    />
                )}

                <WebView
                    source={{ uri: googleDocsUrl }}
                    style={styles.webview}
                    onLoad={() => setLoading(false)}
                    onError={(syntheticEvent) => {
                        const { nativeEvent } = syntheticEvent;
                        console.error('WebView error: ', nativeEvent);
                        setLoading(false);
                    }}
                    startInLoadingState={true}
                    renderLoading={() => (
                        <ActivityIndicator
                            size="large"
                            color={theme.primary}
                            style={styles.loader}
                        />
                    )}
                />
            </View>
        </>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    webview: {
        flex: 1,
    },
    loader: {
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: [{ translateX: -25 }, { translateY: -25 }],
        zIndex: 1,
    },
});