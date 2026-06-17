import { View, Text, StyleSheet, Pressable } from 'react-native';
import { router } from 'expo-router';
import { useState } from 'react';
import { useTheme } from '@/src/themes/Context';
import { createTextStyles } from '@/src/constants/TextStyles';
import Background from '@/src/components/feature/Background';
import Button from '@/src/components/common/Button';
import CustomInput from '@/src/components/ui/CustomInput';
import { GlassView } from '@/src/components/common/GlassView';
import { useUserStore } from '@/src/store/userStore';
import { ArrowLeft } from 'lucide-react-native';
import { HeaderTitle } from '@/src/components/common/Header';

export default function EditProfileScreen() {
    const { theme } = useTheme();
    const FONTS = createTextStyles(theme);
    const styles = createStyles(theme, FONTS);
    const { user, updateUser } = useUserStore();

    const [formData, setFormData] = useState({
        name: user?.name || '',
        age: user?.age || '',
        weight: user?.weight || '',
        height: user?.height || '',
        healthGoal: user?.healthGoal || '',
        gender: user?.gender || null,
    });

    const [errors, setErrors] = useState<Record<string, string>>({});

    const updateField = (field: string, value: string) => {
        setFormData({ ...formData, [field]: value });
        if (errors[field]) {
            setErrors({ ...errors, [field]: '' });
        }
    };

    const setGender = (gender: 'male' | 'female') => {
        setFormData({ ...formData, gender });
    };

    const validateForm = () => {
        const newErrors: Record<string, string> = {};

        if (!formData.name) {
            newErrors.name = 'Имя обязательно';
        }

        if (formData.age && (isNaN(Number(formData.age)) || Number(formData.age) < 1 || Number(formData.age) > 150)) {
            newErrors.age = 'Введите корректный возраст';
        }

        if (formData.weight && (isNaN(Number(formData.weight)) || Number(formData.weight) < 1 || Number(formData.weight) > 300)) {
            newErrors.weight = 'Введите корректный вес';
        }

        if (formData.height && (isNaN(Number(formData.height)) || Number(formData.height) < 50 || Number(formData.height) > 250)) {
            newErrors.height = 'Введите корректный рост';
        }

        return newErrors;
    };

    const handleSave = () => {
        const newErrors = validateForm();
        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        updateUser(formData);
        router.back();
    };

    return (

        <Background noPadding>
            <HeaderTitle title='Редактировать профиль' />

            <View style={styles.container}>
                <GlassView variant="profile" style={styles.form}>
                    <View style={styles.genderContainer}>
                        <Text style={styles.label}>Пол*</Text>
                        <View style={styles.genderButtons}>
                            <Pressable
                                style={styles.genderButton}
                                onPress={() => setGender('male')}
                            >
                                <GlassView
                                    variant="chip"
                                    style={[
                                        styles.genderGlass,
                                        formData.gender === 'male' ? styles.genderGlassActive : null
                                    ]}
                                >
                                    <Text style={[
                                        styles.genderText,
                                        formData.gender === 'male' ? styles.genderTextActive : null
                                    ]}>
                                        Мужской
                                    </Text>
                                </GlassView>
                            </Pressable>

                            <Pressable
                                style={styles.genderButton}
                                onPress={() => setGender('female')}
                            >
                                <GlassView
                                    variant="chip"
                                    style={[
                                        styles.genderGlass,
                                        formData.gender === 'female' ? styles.genderGlassActive : null
                                    ]}
                                >
                                    <Text style={[
                                        styles.genderText,
                                        formData.gender === 'female' ? styles.genderTextActive : null
                                    ]}>
                                        Женский
                                    </Text>
                                </GlassView>
                            </Pressable>
                        </View>
                    </View>

                    <CustomInput
                        label="Имя"
                        value={formData.name}
                        onChangeText={(text) => updateField('name', text)}
                        placeholder="Ваше имя"
                        icon="user"
                        error={errors.name}
                    />

                    <CustomInput
                        label="Возраст"
                        value={formData.age}
                        onChangeText={(text) => updateField('age', text)}
                        placeholder="25"
                        keyboardType="numeric"
                        icon={null}
                        error={errors.age}
                    />

                    <CustomInput
                        label="Вес (кг)"
                        value={formData.weight}
                        onChangeText={(text) => updateField('weight', text)}
                        placeholder="70"
                        keyboardType="numeric"
                        icon={null}
                        error={errors.weight}
                    />

                    <CustomInput
                        label="Рост (см)"
                        value={formData.height}
                        onChangeText={(text) => updateField('height', text)}
                        placeholder="175"
                        keyboardType="numeric"
                        icon={null}
                        error={errors.height}
                    />

                    <CustomInput
                        label="Моя цель"
                        value={formData.healthGoal}
                        onChangeText={(text) => updateField('healthGoal', text)}
                        placeholder="Например: похудеть, набрать мышечную массу"
                        icon={null}
                        error={errors.healthGoal}
                    />
                </GlassView>

                <Button
                    title="Сохранить изменения"
                    onPress={handleSave}
                    variant="welcome"
                    style={styles.button}
                />

            </View>

        </Background>
    );
}

const createStyles = (theme: any, FONTS: any) => StyleSheet.create({
    container: {
        padding: 16,
    },

    scrollContent: {
        padding: 20,
        paddingTop: 60,
        paddingBottom: 40,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 30,
        gap: 16,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: theme.glassBgDark,
        justifyContent: 'center',
        alignItems: 'center',
    },
    form: {
        padding: 16,
        marginBottom: 20,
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
    button: {
        marginTop: 10,
    },
});