import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Link, router } from 'expo-router';
import { useState } from 'react';
import Button from '@/src/components/common/Button';
import { createTextStyles } from '@/src/constants/TextStyles';
import Background from '@/src/components/feature/Background';
import { useTheme } from '@/src/themes/Context';
import CustomInput from '@/src/components/ui/CustomInput';
import { Line } from '@/src/components/common/Line';
import { SocialButton } from '@/src/components/ui/SocialButton';

import Google from "../../assets/images/Google.png"
import Apple from "../../assets/images/Apple Inc.png"
import { useUserStore } from '@/src/store/userStore';


interface Errors {
    email?: string;
    password?: string;
}

export default function LoginScreen() {
    const { theme } = useTheme();
    const FONTS = createTextStyles(theme);
    const styles = createStyles(theme, FONTS);
    const { setUser } = useUserStore();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errors, setErrors] = useState<Errors>({});

    const handleLogin = () => {
        const newErrors: Errors = {};

        if (!email) {
            newErrors.email = 'Email обязателен';
        } else {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                newErrors.email = 'Введите корректный email (пример: name@domain.com)';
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

        setUser({
            name: "Пользователь",
            email: email,
            gender: null,
            age: '',
            weight: '',
            height: '',
            healthGoal: '',
        });
        router.replace('/(tabs)');
    };

    const handleGoogleLogin = () => {
        console.log('Login with Google');
        // Здесь будет логика входа через Google
        // После успешного входа сохраняем данные
        setUser({
            name: 'Google User', // Имя из Google
            email: 'user@gmail.com', // Email из Google
            gender: null,
            age: '',
            weight: '',
            height: '',
            healthGoal: '',
        });
        router.replace('/(tabs)');
    };

    const handleAppleLogin = () => {
        console.log('Login with Apple');
        // Здесь будет логика входа через Apple
        setUser({
            name: 'Apple User', // Имя из Apple
            email: 'user@icloud.com', // Email из Apple
            gender: null,
            age: '',
            weight: '',
            height: '',
            healthGoal: '',
        });
        router.replace('/(tabs)');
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
                title="Войти"
                variant="welcome"
            />

            <Line text='Или продолжить с' />

            <View style={styles.socialContainer}>
                <SocialButton
                    text='Google'
                    icon={Google}
                    onPress={handleGoogleLogin}
                />
                <SocialButton
                    text="Apple"
                    icon={Apple}
                    onPress={handleAppleLogin}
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