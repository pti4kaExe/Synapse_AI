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
import { useUserStore } from '@/src/store/userStore';
import { signInWithGoogle } from '@/src/service/googleAuthService';
import healthApi from '@/src/service/healthApi';

import Google from '../../assets/images/Google.png';
import Apple from '../../assets/images/Apple Inc.png';

interface FormData {
  name: string;
  email: string;
  password: string;
}

interface Errors {
  name?: string;
  email?: string;
  password?: string;
}

export default function RegisterScreen() {
  const { theme } = useTheme();
  const FONTS = createTextStyles(theme);
  const styles = createStyles(theme, FONTS);
  const { setAuth, setUser } = useUserStore();
  const [form, setForm] = useState<FormData>({
    name: '',
    email: '',
    password: '',
  });
  const [agreed, setAgreed] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const updateForm = (field: keyof FormData, value: string) => {
    setForm({ ...form, [field]: value });
    if (errors[field]) {
      setErrors({ ...errors, [field]: undefined });
    }
  };

  const handleRegister = async () => {
    const newErrors: Errors = {};

    if (!form.name) {
      newErrors.name = 'Имя обязательно';
    } else if (form.name.length < 2) {
      newErrors.name = 'Имя должно быть минимум 2 символа';
    }

    if (!form.email) {
      newErrors.email = 'Email обязателен';
    } else if (!form.email.includes('@')) {
      newErrors.email = 'Введите корректный email';
    }

    if (!form.password) {
      newErrors.password = 'Пароль обязателен';
    } else if (form.password.length < 6) {
      newErrors.password = 'Пароль должен быть минимум 6 символов';
    }

    if (!agreed) {
      Alert.alert('Регистрация', 'Пожалуйста, согласитесь с условиями использования');
      return;
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});

    try {
      const result = await healthApi.register(form.name, form.email, form.password);
      setAuth(result.user, result.token);
      router.push('./additional-info');
    } catch (error: any) {
      Alert.alert('Регистрация', error.message || 'Не удалось создать аккаунт');
    }
  };

  const handleOpenPrivacyPolicy = () => {
    router.push('/(auth)/privacy-policy');
  };

  const handleGoogleRegister = async () => {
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

      router.push('./additional-info');
    } catch (error: any) {
      Alert.alert('Google Sign-In', error.message || 'Не удалось войти через Google');
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleAppleRegister = () => {
    Alert.alert('Apple Sign-In', 'Подключим после Google Sign-In.');
  };

  return (
    <Background style={styles.container}>
      <View>
        <Text style={FONTS.title}>Создать аккаунт</Text>
        <Text style={FONTS.textBig}>Начните следить за здоровьем</Text>
      </View>

      <View style={styles.form}>
        <CustomInput
          label="Имя"
          value={form.name}
          onChangeText={(text) => updateForm('name', text)}
          placeholder="Александр"
          icon="user"
          error={errors.name}
        />

        <CustomInput
          label="Email"
          value={form.email}
          onChangeText={(text) => updateForm('email', text)}
          placeholder="your@email.com"
          keyboardType="email-address"
          icon="mail"
          error={errors.email}
        />

        <CustomInput
          label="Пароль"
          value={form.password}
          onChangeText={(text) => updateForm('password', text)}
          placeholder="********"
          secureTextEntry
          icon="lock"
          error={errors.password}
        />

        <Pressable
          style={styles.agreementContainer}
          onPress={() => setAgreed(!agreed)}
        >
          <View style={[styles.checkbox, agreed && styles.checkboxChecked]}>
            {agreed && <Text style={styles.checkmark}>✓</Text>}
          </View>
          <Text style={styles.agreementText}>
            Я согласен с условиями использования и
            <Text
              style={FONTS.link}
              onPress={handleOpenPrivacyPolicy}
            >
              {' '}политикой конфиденциальности
            </Text>
          </Text>
        </Pressable>
      </View>

      <Button
        onPress={handleRegister}
        title="Создать аккаунт"
        variant="welcome"
      />

      <Line text="Или зарегистрироваться с" />

      <View style={styles.socialContainer}>
        <SocialButton
          text="Google"
          icon={Google}
          onPress={handleGoogleRegister}
          loading={isGoogleLoading}
          disabled={isGoogleLoading}
        />
        <SocialButton
          text="Apple"
          icon={Apple}
          onPress={handleAppleRegister}
          disabled={isGoogleLoading}
        />
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Уже есть аккаунт? </Text>
        <Link href="/(auth)/login" asChild>
          <Pressable>
            <Text style={FONTS.footerLink}>Войти</Text>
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
  agreementContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: theme.text.primary + '50',
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: theme.primary2,
    borderColor: theme.primary,
  },
  checkmark: {
    color: theme.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  agreementText: {
    flex: 1,
    color: theme.text.primary,
    fontSize: 14,
    fontFamily: 'Poppins',
    lineHeight: 20,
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
