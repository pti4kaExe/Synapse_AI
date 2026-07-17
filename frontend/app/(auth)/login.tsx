import { Alert, View, Text, Pressable, StyleSheet } from 'react-native';
import { Link, router } from 'expo-router';
import { useState } from 'react';
import Button from '@/src/components/common/Button';
import { createTextStyles } from '@/src/constants/TextStyles';
import Background from '@/src/components/feature/Background';
import { useTheme } from '@/src/themes/Context';
import CustomInput from '@/src/components/ui/CustomInput';
import { Line } from '@/src/components/common/Line';
import { SocialButton } from '@/src/components/ui/SocialButton';
import { signInWithGoogle } from '@/src/service/googleAuthService';
import { useUserStore } from '@/src/store/userStore';
import healthApi from '@/src/service/healthApi';

import Google from '../../assets/images/Google.png';
import Apple from '../../assets/images/Apple Inc.png';

interface Errors {
    email?: string;
    password?: string;
}

export default function LoginScreen() {
    const { theme } = useTheme();
    const FONTS = createTextStyles(theme);
    const styles = createStyles(theme, FONTS);
    const { setAuth, setUser } = useUserStore();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errors, setErrors] = useState<Errors>({});
    const [isGoogleLoading, setIsGoogleLoading] = useState(false);
    const [isLoginLoading, setIsLoginLoading] = useState(false);

    const handleLogin = async () => {
        const newErrors: Errors = {};

        if (!email) {
            newErrors.email = 'Email обязателен';
        } else {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                newErrors.email = 'Введите корректный email';
            }
        }

        if (!password) {
            newErrors.password = 'Пароль обязателен';
        } else if (password.length < 6) {
            newErrors.password = 'Пароль должен быть минимум 6 символов';
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        setErrors({});

        if (isLoginLoading) return;
        setIsLoginLoading(true);

        try {
            const result = await healthApi.login(email, password);
            setAuth(result.user, result.token);
            router.replace('/(tabs)');
        } catch (error: any) {
            Alert.alert('Вход', error.message || 'Не удалось войти');
        } finally {
            setIsLoginLoading(false);
        }
    };

    const handleGoogleLogin = async () => {
        if (isGoogleLoading) return;

        setIsGoogleLoading(true);

        try {
            const googleUser = await signInWithGoogle();

            if (!googleUser) {
                return;
            }

            setUser({
                id: googleUser.id,
                googleId: googleUser.id,
                avatarUrl: googleUser.picture,
                authProvider: 'google',
                name: googleUser.name,
                email: googleUser.email,
                gender: null,
                age: '',
                weight: '',
                height: '',
                healthGoal: '',
            });
            router.replace('/(tabs)');
        } catch (error: any) {
            Alert.alert('Google Sign-In', error.message || 'Не удалось войти через Google');
        } finally {
            setIsGoogleLoading(false);
        }
    };

    const handleAppleLogin = () => {
        Alert.alert('Apple Sign-In', 'Подключим после Google Sign-In.');
    };

    return (
        <Background style={styles.container}>
            <View>
                <Text style={FONTS.title}>Добро пожаловать</Text>
                <Text style={FONTS.textBig}>Войдите в свой аккаунт</Text>
            </View>

            <View style={styles.form}>
                <CustomInput
                    label="Email"
                    value={email}
                    onChangeText={(text) => {
                        setEmail(text);
                        if (errors.email) {
                            setErrors({ ...errors, email: undefined });
                        }
                    }}
                    placeholder="your@email.com"
                    keyboardType="email-address"
                    icon="mail"
                    error={errors.email}
                />

                <CustomInput
                    label="Пароль"
                    value={password}
                    onChangeText={(text) => {
                        setPassword(text);
                        if (errors.password) {
                            setErrors({ ...errors, password: undefined });
                        }
                    }}
                    placeholder="********"
                    secureTextEntry
                    icon="lock"
                    error={errors.password}
                />

                <Link href="/(auth)/forgot-password" asChild>
                    <Pressable>
                        <Text style={[FONTS.footerLink, styles.forgotPassword]}>
                            Забыли пароль?
                        </Text>
                    </Pressable>
                </Link>
            </View>

            <Button
                onPress={handleLogin}
                title={isLoginLoading ? 'Входим…' : 'Войти'}
                variant="welcome"
                disabled={isLoginLoading}
            />

            <Line text="Или продолжить с" />

            <View style={styles.socialContainer}>
                <SocialButton
                    text="Google"
                    icon={Google}
                    onPress={handleGoogleLogin}
                    loading={isGoogleLoading}
                    disabled={isGoogleLoading}
                />
                <SocialButton
                    text="Apple"
                    icon={Apple}
                    onPress={handleAppleLogin}
                    disabled={isGoogleLoading || isLoginLoading}
                />
            </View>

            <View style={styles.footer}>
                <Text style={styles.footerText}>Нет аккаунта? </Text>
                <Link href="/(auth)/register" asChild>
                    <Pressable>
                        <Text style={FONTS.footerLink}>Зарегистрироваться</Text>
                    </Pressable>
                </Link>
            </View>
        </Background>
    );
}

const createStyles = (theme: any, FONTS: any) => StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: 20,
        marginTop: 24,
    },
    form: {
        marginVertical: 20,
        width: '100%',
    },
    forgotPassword: {
        textAlign: 'right',
        marginTop: 8,
        marginBottom: 20,
        fontFamily: 'Poppins',
        fontSize: 14,
    },
    socialContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 16,
        marginBottom: 20,
    },
    footer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 'auto',
        paddingBottom: 20,
    },
    footerText: {
        color: theme.text.primary,
        fontSize: 16,
        fontFamily: 'Poppins',
    },
});
