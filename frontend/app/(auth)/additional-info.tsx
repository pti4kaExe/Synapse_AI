import { Alert, View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { router } from 'expo-router';
import { useState } from 'react';
import { useTheme } from '@/src/themes/Context';
import { createTextStyles } from '@/src/constants/TextStyles';
import Background from '@/src/components/feature/Background';
import Button from '@/src/components/common/Button';
import CustomInput from '@/src/components/ui/CustomInput';
import { GlassView } from '@/src/components/common/GlassView';
import { useUserStore } from '@/src/store/userStore';
import healthApi from '@/src/service/healthApi';

interface HealthData {
    gender: 'male' | 'female' | null;
    age: string;
    weight: string;
    height: string;
    healthGoal: string;
}

interface HealthDataErrors {
    gender?: string;
    age?: string;
    weight?: string;
    height?: string;
    healthGoal?: string;
}

export default function AdditionalInfoScreen() {
    const { theme } = useTheme();
    const FONTS = createTextStyles(theme);
    const styles = createStyles(theme, FONTS);
    const { user, updateUser } = useUserStore();

    const [healthData, setHealthData] = useState<HealthData>({
        gender: user?.gender || null,
        age: user?.age || '',
        weight: user?.weight || '',
        height: user?.height || '',
        healthGoal: user?.healthGoal || '',
    });

    const [errors, setErrors] = useState<HealthDataErrors>({});

    const updateField = (field: keyof HealthData, value: string | 'male' | 'female') => {
        setHealthData({ ...healthData, [field]: value as any });
        if (errors[field as keyof HealthDataErrors]) {
            setErrors({ ...errors, [field]: undefined });
        }
    };

    const validateForm = () => {
        const newErrors: HealthDataErrors = {};

        if (!healthData.gender) {
            newErrors.gender = 'Выберите пол';
        }

        if (!healthData.age) {
            newErrors.age = 'Укажите возраст';
        } else if (isNaN(Number(healthData.age)) || Number(healthData.age) < 1 || Number(healthData.age) > 150) {
            newErrors.age = 'Введите корректный возраст';
        }

        if (!healthData.weight) {
            newErrors.weight = 'Укажите вес';
        } else if (isNaN(Number(healthData.weight)) || Number(healthData.weight) < 1 || Number(healthData.weight) > 300) {
            newErrors.weight = 'Введите корректный вес';
        }

        if (!healthData.height) {
            newErrors.height = 'Укажите рост';
        } else if (isNaN(Number(healthData.height)) || Number(healthData.height) < 50 || Number(healthData.height) > 250) {
            newErrors.height = 'Введите корректный рост';
        }

        if (!healthData.healthGoal) {
            newErrors.healthGoal = 'Укажите цель';
        } else if (healthData.healthGoal.length < 5) {
            newErrors.healthGoal = 'Цель должна быть минимум 5 символов';
        }

        return newErrors;
    };

    const handleCompleteRegistration = async () => {
        const newErrors = validateForm();

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        try {
            if (user?.id) {
                const result = await healthApi.updateProfile(String(user.id), healthData);
                updateUser(result.user);
            } else {
                updateUser(healthData);
            }

            router.replace('/(tabs)');
        } catch (error: any) {
            Alert.alert('Профиль', error.message || 'Не удалось сохранить профиль');
        }
    };

    return (
        <Background style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.header}>
                    <Text style={FONTS.title}>О себе</Text>
                    <Text style={FONTS.textBig}>
                        Расскажите немного о себе для персонализации
                    </Text>
                </View>

                <View style={styles.form}>
                    <View style={styles.genderContainer}>
                        <Text style={styles.label}>Пол*</Text>
                        <View style={styles.genderButtons}>
                            <Pressable
                                style={styles.genderButton}
                                onPress={() => updateField('gender', 'male')}
                            >
                                <GlassView
                                    variant="chip"
                                    style={[
                                        styles.genderGlass,
                                        healthData.gender === 'male' ? styles.genderGlassActive : null
                                    ].filter(Boolean)}
                                >
                                    <Text style={[
                                        styles.genderText,
                                        healthData.gender === 'male' && styles.genderTextActive
                                    ]}>
                                        Мужской
                                    </Text>
                                </GlassView>
                            </Pressable>

                            <Pressable
                                style={styles.genderButton}
                                onPress={() => updateField('gender', 'female')}
                            >
                                <GlassView
                                    variant="chip"
                                    style={[
                                        styles.genderGlass,
                                        healthData.gender === 'female' ? styles.genderGlassActive : null
                                    ].filter(Boolean)}
                                >
                                    <Text style={[
                                        styles.genderText,
                                        healthData.gender === 'female' && styles.genderTextActive
                                    ]}>
                                        Женский
                                    </Text>
                                </GlassView>
                            </Pressable>
                        </View>
                        {errors.gender && <Text style={styles.errorText}>{errors.gender}</Text>}
                    </View>

                    <CustomInput
                        label="Возраст"
                        value={healthData.age}
                        onChangeText={(text) => updateField('age', text)}
                        placeholder="25"
                        keyboardType="numeric"
                        icon={null}
                        error={errors.age}
                    />

                    <CustomInput
                        label="Вес (кг)"
                        value={healthData.weight}
                        onChangeText={(text) => updateField('weight', text)}
                        placeholder="70"
                        keyboardType="numeric"
                        icon={null}
                        error={errors.weight}
                    />

                    <CustomInput
                        label="Рост (см)"
                        value={healthData.height}
                        onChangeText={(text) => updateField('height', text)}
                        placeholder="175"
                        keyboardType="numeric"
                        icon={null}
                        error={errors.height}
                    />

                    <CustomInput
                        label="Ваша цель"
                        value={healthData.healthGoal}
                        onChangeText={(text) => updateField('healthGoal', text)}
                        placeholder="Например: похудеть, набрать мышечную массу, улучшить выносливость"
                        icon={null}
                        error={errors.healthGoal}
                    />
                </View>

                <Button
                    onPress={handleCompleteRegistration}
                    title="Завершить регистрацию"
                    variant="welcome"
                    style={styles.button}
                />

                <Pressable onPress={() => router.replace('/(tabs)')}>
                    <Text style={styles.skipText}>Пропустить</Text>
                </Pressable>
            </ScrollView>
        </Background>
    );
}

const createStyles = (theme: any, FONTS: any) => StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: 20,
        marginTop: 30,
    },
    header: {
        marginBottom: 30,
    },
    form: {
        marginBottom: 30,
        borderColor: theme.text.primary
    },
    genderContainer: {
        marginBottom: 16,
    },
    label: {
        ...FONTS.text,
        color: theme.text.primary,
        marginBottom: 8,
    },
    genderButtons: {
        flexDirection: 'row',
        gap: 12,
    },
    genderButton: {
        flex: 1,
    },
    genderGlass: {
        alignItems: 'center',
        padding: 12,
        backgroundColor: theme.inputBackground,
    },
    genderGlassActive: {
        backgroundColor: theme.primary2 + '30',
        borderColor: theme.primary2,
    },
    genderText: {
        color: theme.text.secondary,
        fontSize: 16,
        fontFamily: 'Poppins',
    },
    genderTextActive: {
        color: theme.primary2,
        fontWeight: '600',
    },
    errorText: {
        color: theme.status.error,
        fontSize: 12,
        marginTop: 4,
    },
    button: {
        marginBottom: 20,
    },
    skipText: {
        textAlign: 'center',
        color: theme.text.muted,
        fontSize: 14,
        fontFamily: 'Poppins',
        textDecorationLine: 'underline',
        marginBottom: 30,
    },
});
