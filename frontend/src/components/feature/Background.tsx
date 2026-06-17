// components/feature/Background.tsx
import React, { ReactNode } from "react";
import {
    StyleSheet,
    ViewStyle,
    ScrollView,
    View,
    Platform,
    KeyboardAvoidingView
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useTheme } from "@/src/themes/Context";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SafeAreaView } from 'react-native-safe-area-context';

interface Props {
    children?: ReactNode;
    style?: ViewStyle;
    scrollable?: boolean;
    noPadding?: boolean;
    withTabs?: boolean;
}

const TAB_BAR_HEIGHT = 80;
const TAB_BAR_MARGIN_BOTTOM = 20;
const TAB_BAR_TOTAL_HEIGHT = TAB_BAR_HEIGHT + TAB_BAR_MARGIN_BOTTOM;

const Background = ({
    children,
    style,
    scrollable = true,
    noPadding = false,
    withTabs = false
}: Props) => {
    const { theme, isDark } = useTheme();
    const insets = useSafeAreaInsets();

    // Вычисляем отступ снизу
    const bottomInset = withTabs
        ? TAB_BAR_TOTAL_HEIGHT // Для табов просто высота таб-бара
        : Math.max(insets.bottom, 16); // Для экранов без табов - safe area снизу

    // Фон в зависимости от темы
    const background = isDark ? (
        <LinearGradient
            colors={[
                "#243B63",
                "#22385F",
                "#21365C",
                "#1F3459",
                "#1D3155",
                "#1B2F52",
                "#1A2D4F",
                "#182B4C",
                "#142747",
            ]}
            locations={[0, 0.12, 0.24, 0.36, 0.48, 0.6, 0.72, 0.86, 1]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={StyleSheet.absoluteFill}
        />
    ) : (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: theme.background }]} />
    );

    // Базовый контент
    const renderContent = (contentChildren: ReactNode) => (
        <View style={[
            styles.contentWrapper,
            !noPadding && {
                paddingHorizontal: 16,
                paddingTop: 16,
                paddingBottom: bottomInset,
            },
            style
        ]}>
            {contentChildren}
        </View>
    );

    // Для экранов с табами - без SafeAreaView сверху, но с отступом снизу
    if (withTabs) {
        if (!scrollable) {
            return (
                <View style={styles.container}>
                    {background}
                    <KeyboardAvoidingView
                        style={styles.flex}
                        behavior={Platform.OS === "ios" ? "padding" : "height"}
                        keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 20} // Учитываем таб-бар
                    >
                        {renderContent(children)}
                    </KeyboardAvoidingView>
                </View>
            );
        }

        return (
            <View style={styles.container}>
                {background}
                <KeyboardAvoidingView
                    style={styles.flex}
                    behavior={Platform.OS === "ios" ? "padding" : "height"}
                    keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 20}
                >
                    <ScrollView
                        style={styles.scrollView}
                        contentContainerStyle={styles.scrollContent}
                        showsVerticalScrollIndicator={false}
                        keyboardShouldPersistTaps="handled"
                        bounces={true}
                    >
                        {renderContent(children)}
                    </ScrollView>
                </KeyboardAvoidingView>
            </View>
        );
    }

    // Для экранов без табов - используем SafeAreaView со всех сторон
    if (!scrollable) {
        return (
            <View style={styles.container}>
                {background}
                <SafeAreaView style={styles.safeArea} edges={['bottom']}>
                    <KeyboardAvoidingView
                        style={styles.flex}
                        behavior={Platform.OS === "ios" ? "padding" : "height"}
                        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
                    >
                        <View style={[
                            styles.contentWrapper,
                            !noPadding && {
                                paddingHorizontal: 16,
                                paddingTop: 0, // SafeArea уже дает отступ
                                paddingBottom: 0, // SafeArea уже дает отступ
                            },
                            style
                        ]}>
                            {children}
                        </View>
                    </KeyboardAvoidingView>
                </SafeAreaView>
            </View>
        );
    }

    // Со скроллом для экранов без табов
    return (
        <View style={styles.container}>
            {background}
            <SafeAreaView style={styles.safeArea} edges={[ 'bottom']}>
                <KeyboardAvoidingView
                    style={styles.flex}
                    behavior={Platform.OS === "ios" ? "padding" : "height"}
                    keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
                >
                    <ScrollView
                        style={styles.scrollView}
                        contentContainerStyle={styles.scrollContent}
                        showsVerticalScrollIndicator={false}
                        keyboardShouldPersistTaps="handled"
                        bounces={true}
                    >
                        <View style={[
                            styles.contentWrapper,
                            !noPadding && {
                                paddingHorizontal: 16,
                                paddingTop: 0, // SafeArea уже дает отступ
                                paddingBottom: 0, // SafeArea уже дает отступ
                            },
                            style
                        ]}>
                            {children}
                        </View>
                    </ScrollView>
                </KeyboardAvoidingView>
            </SafeAreaView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        position: 'relative',
    },
    safeArea: {
        flex: 1,
    },
    flex: {
        flex: 1,
    },
    contentWrapper: {
        flex: 1,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
    },
});

export default Background;