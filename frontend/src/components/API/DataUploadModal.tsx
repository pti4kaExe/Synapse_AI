// src/components/API/HealthAnalysisModal.tsx
import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
    TextInput,
    ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '@/src/themes/Context';
import { createTextStyles } from '@/src/constants/TextStyles';
import { useUserStore } from '@/src/store/userStore';
import { useSubscriptionStore } from '@/src/store/subscriptionStore';
import { pickFiles, PickedFile, uploadMultipleFiles } from '@/src/api/upload';
import { GlassView } from '../common/GlassView';
import SubscriptionModal from '../feature/SubscriptionModal';

interface HealthAnalysisModalProps {
    visible: boolean;
    onClose: () => void;
    onAnalysisComplete?: (data: {
        profile: any;
        files: any[];
        analysisResult?: any;
    }) => void;
}

const HealthAnalysisModal: React.FC<HealthAnalysisModalProps> = ({
    visible,
    onClose,
    onAnalysisComplete,
}) => {
    const { theme } = useTheme();
    const FONTS = createTextStyles(theme);
    const styles = createStyles(theme, FONTS);
    const router = useRouter();
    const { user, updateUser } = useUserStore();
    const { canPerformAnalysis, incrementAnalysis, getRemainingTime } = useSubscriptionStore();

    const [step, setStep] = useState<'profile' | 'upload'>('profile');
    const [loading, setLoading] = useState(false);
    const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);

    // Ошибки валидации
    const [validationErrors, setValidationErrors] = useState({
        id: '',
        name: '',
        age: '',
        height: '',
        weight: '',
        healthGoal: '',
    });

    // Данные профиля (подставляются из стора)
    const [userProfile, setUserProfile] = useState({
        id: user?.id || 0,
        name: user?.name || '',
        age: user?.age || '',
        height: user?.height || '',
        weight: user?.weight || '',
        gender: user?.gender || 'male',
        healthGoal: user?.healthGoal || '',
    });

    // Выбранные файлы
    const [selectedFiles, setSelectedFiles] = useState<PickedFile[]>([]);

    // Обновляем профиль при изменении данных в сторе
    useEffect(() => {
        if (user) {
            setUserProfile({
                id: user?.id || 0,
                name: user.name || '',
                age: user.age || '',
                height: user.height || '',
                weight: user.weight || '',
                gender: user.gender || 'male',
                healthGoal: user.healthGoal || '',
            });
        }
    }, [user]);

    // Сброс при открытии
    useEffect(() => {
        if (visible) {
            setStep('profile');
            setSelectedFiles([]);
            setValidationErrors({
                id: '',
                name: '',
                age: '',
                height: '',
                weight: '',
                healthGoal: '',
            });
        }
    }, [visible]);

    // Проверка возможности анализа при открытии модалки
    const handleOpenModal = () => {
        if (!canPerformAnalysis()) {
            setShowSubscriptionModal(true);
            return;
        }
        // Здесь может быть логика открытия модалки
    };

    // Выбор файлов
    const handlePickFiles = async () => {
        try {
            const result = await pickFiles(10);
            if (result && !result.canceled && result.assets.length > 0) {
                setSelectedFiles(prev => [...prev, ...result.assets]);
            }
        } catch (error: any) {
            Alert.alert('Ошибка', error.message);
        }
    };

    // Удаление файла
    const removeFile = (index: number) => {
        setSelectedFiles(prev => prev.filter((_, i) => i !== index));
    };

    // Валидация профиля
    const validateProfile = () => {
        const errors = {
            id: '',
            name: '',
            age: '',
            height: '',
            weight: '',
            healthGoal: '',
        };

        if (!userProfile.name.trim()) {
            errors.name = 'Введите имя';
        }

        const age = parseInt(userProfile.age);
        if (!userProfile.age) {
            errors.age = 'Введите возраст';
        } else if (isNaN(age)) {
            errors.age = 'Возраст должен быть числом';
        } else if (age < 1 || age > 120) {
            errors.age = 'Возраст должен быть от 1 до 120 лет';
        }

        const height = parseFloat(userProfile.height);
        if (!userProfile.height) {
            errors.height = 'Введите рост';
        } else if (isNaN(height)) {
            errors.height = 'Рост должен быть числом';
        } else if (height < 50 || height > 250) {
            errors.height = 'Рост должен быть от 50 до 250 см';
        }

        const weight = parseFloat(userProfile.weight);
        if (!userProfile.weight) {
            errors.weight = 'Введите вес';
        } else if (isNaN(weight)) {
            errors.weight = 'Вес должен быть числом';
        } else if (weight < 20 || weight > 300) {
            errors.weight = 'Вес должен быть от 20 до 300 кг';
        }

        if (!userProfile.healthGoal.trim()) {
            errors.healthGoal = 'Введите вашу цель';
        }

        setValidationErrors(errors);
        return !Object.values(errors).some(error => error !== '');
    };

    // Сохранение профиля
    const handleSaveProfile = () => {
        if (validateProfile()) {
            updateUser(userProfile);
            setStep('upload');
        }
    };

    // Обработчик перехода на экран подписки
    const handleSubscribe = () => {
        setShowSubscriptionModal(false);
        onClose();
        router.push('/subscription')
    };

    // Отправка на сервер
    const handleUpload = async () => {
        if (selectedFiles.length === 0) {
            Alert.alert('Ошибка', 'Выберите хотя бы один файл');
            return;
        }

        // Проверяем возможность анализа перед отправкой
        if (!canPerformAnalysis()) {
            setShowSubscriptionModal(true);
            return;
        }

        setLoading(true);

        try {
            const uploadResult = await uploadMultipleFiles(selectedFiles);

            if (!uploadResult?.success) {
                throw new Error('Ошибка загрузки файлов');
            }

            updateUser(userProfile);

            // Увеличиваем счетчик анализов
            incrementAnalysis();

            const chatData = {
                profile: {
                    name: userProfile.name,
                    age: parseInt(userProfile.age),
                    height: parseFloat(userProfile.height),
                    weight: parseFloat(userProfile.weight),
                    gender: userProfile.gender,
                    healthGoal: userProfile.healthGoal,
                },
                files: uploadResult.files,
            };

            if (onAnalysisComplete) {
                onClose();
                onAnalysisComplete(chatData);
            }

        } catch (error: any) {
            Alert.alert('Ошибка', error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <Modal
                visible={visible}
                transparent
                animationType="fade"
                onRequestClose={onClose}
            >
                <SafeAreaView style={styles.modalOverlay}>
                    <GlassView style={styles.modalContent}>
                        {/* Заголовок */}
                        <View style={styles.header}>
                            <Text style={[FONTS.cardTitle, styles.title]}>
                                {step === 'profile' ? '📋 Ваш профиль' : '📤 Загрузка файлов'}
                            </Text>
                            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                                <Ionicons name="close" size={24} color={theme.text.primary} />
                            </TouchableOpacity>
                        </View>

                        <ScrollView showsVerticalScrollIndicator={false}>
                            {step === 'profile' ? (
                                // Шаг 1: Профиль
                                <View style={styles.profileContainer}>
                                    {/* Поля профиля (без изменений) */}
                                    <View style={styles.fieldContainer}>
                                        <Text style={styles.label}>👤 Имя</Text>
                                        <TextInput
                                            style={[styles.input, validationErrors.name ? styles.inputError : null]}
                                            placeholder="Введите имя"
                                            placeholderTextColor={theme.placeholder}
                                            value={userProfile.name}
                                            onChangeText={(text) => {
                                                setUserProfile({ ...userProfile, name: text });
                                                if (validationErrors.name) {
                                                    setValidationErrors(prev => ({ ...prev, name: '' }));
                                                }
                                            }}
                                        />
                                        {validationErrors.name ? (
                                            <Text style={styles.errorText}>{validationErrors.name}</Text>
                                        ) : null}
                                    </View>

                                    <View style={styles.fieldContainer}>
                                        <Text style={styles.label}>📅 Возраст</Text>
                                        <TextInput
                                            style={[styles.input, validationErrors.age ? styles.inputError : null]}
                                            placeholder="например: 25"
                                            placeholderTextColor={theme.placeholder}
                                            value={userProfile.age}
                                            onChangeText={(text) => {
                                                setUserProfile({ ...userProfile, age: text });
                                                if (validationErrors.age) {
                                                    setValidationErrors(prev => ({ ...prev, age: '' }));
                                                }
                                            }}
                                            keyboardType="numeric"
                                        />
                                        {validationErrors.age ? (
                                            <Text style={styles.errorText}>{validationErrors.age}</Text>
                                        ) : null}
                                    </View>

                                    <View style={styles.fieldContainer}>
                                        <Text style={styles.label}>📏 Рост (см)</Text>
                                        <TextInput
                                            style={[styles.input, validationErrors.height ? styles.inputError : null]}
                                            placeholder="например: 175"
                                            placeholderTextColor={theme.placeholder}
                                            value={userProfile.height}
                                            onChangeText={(text) => {
                                                setUserProfile({ ...userProfile, height: text });
                                                if (validationErrors.height) {
                                                    setValidationErrors(prev => ({ ...prev, height: '' }));
                                                }
                                            }}
                                            keyboardType="numeric"
                                        />
                                        {validationErrors.height ? (
                                            <Text style={styles.errorText}>{validationErrors.height}</Text>
                                        ) : null}
                                    </View>

                                    <View style={styles.fieldContainer}>
                                        <Text style={styles.label}>⚖️ Вес (кг)</Text>
                                        <TextInput
                                            style={[styles.input, validationErrors.weight ? styles.inputError : null]}
                                            placeholder="например: 70"
                                            placeholderTextColor={theme.placeholder}
                                            value={userProfile.weight}
                                            onChangeText={(text) => {
                                                setUserProfile({ ...userProfile, weight: text });
                                                if (validationErrors.weight) {
                                                    setValidationErrors(prev => ({ ...prev, weight: '' }));
                                                }
                                            }}
                                            keyboardType="numeric"
                                        />
                                        {validationErrors.weight ? (
                                            <Text style={styles.errorText}>{validationErrors.weight}</Text>
                                        ) : null}
                                    </View>

                                    <View style={styles.fieldContainer}>
                                        <Text style={styles.label}>⚥ Пол</Text>
                                        <View style={styles.genderContainer}>
                                            <TouchableOpacity
                                                style={[
                                                    styles.genderButton,
                                                    userProfile.gender === 'male' && styles.genderButtonActive
                                                ]}
                                                onPress={() => setUserProfile({ ...userProfile, gender: 'male' })}
                                            >
                                                <Text style={userProfile.gender === 'male' ? styles.genderTextActive : styles.genderText}>
                                                    Мужской
                                                </Text>
                                            </TouchableOpacity>
                                            <TouchableOpacity
                                                style={[
                                                    styles.genderButton,
                                                    userProfile.gender === 'female' && styles.genderButtonActive
                                                ]}
                                                onPress={() => setUserProfile({ ...userProfile, gender: 'female' })}
                                            >
                                                <Text style={userProfile.gender === 'female' ? styles.genderTextActive : styles.genderText}>
                                                    Женский
                                                </Text>
                                            </TouchableOpacity>
                                        </View>
                                    </View>

                                    <View style={styles.fieldContainer}>
                                        <Text style={styles.label}>🎯 Цель</Text>
                                        <TextInput
                                            style={[styles.input, styles.textArea, validationErrors.healthGoal ? styles.inputError : null]}
                                            placeholder="Например: похудеть, набрать массу..."
                                            placeholderTextColor={theme.placeholder}
                                            value={userProfile.healthGoal}
                                            onChangeText={(text) => {
                                                setUserProfile({ ...userProfile, healthGoal: text });
                                                if (validationErrors.healthGoal) {
                                                    setValidationErrors(prev => ({ ...prev, healthGoal: '' }));
                                                }
                                            }}
                                            multiline
                                            numberOfLines={3}
                                            textAlignVertical="top"
                                        />
                                        {validationErrors.healthGoal ? (
                                            <Text style={styles.errorText}>{validationErrors.healthGoal}</Text>
                                        ) : null}
                                    </View>
                                </View>
                            ) : (
                                // Шаг 2: Загрузка файлов
                                <View style={styles.uploadContainer}>
                                    <TouchableOpacity
                                        style={styles.addButton}
                                        onPress={handlePickFiles}
                                        disabled={loading}
                                    >
                                        <Ionicons name="add-circle" size={32} color={theme.primary2} />
                                        <Text style={styles.addButtonText}>Добавить CSV файлы</Text>
                                    </TouchableOpacity>

                                    {selectedFiles.length > 0 && (
                                        <View style={styles.filesList}>
                                            <Text style={styles.filesCount}>
                                                Выбрано файлов: {selectedFiles.length}
                                            </Text>
                                            {selectedFiles.map((file, index) => (
                                                <View key={index} style={styles.fileItem}>
                                                    <Ionicons name="document" size={20} color={theme.primary2} />
                                                    <Text style={styles.fileName} numberOfLines={1}>
                                                        {file.name}
                                                    </Text>
                                                    <TouchableOpacity
                                                        onPress={() => removeFile(index)}
                                                        style={styles.removeButton}
                                                    >
                                                        <Ionicons name="close-circle" size={20} color={theme.status.error} />
                                                    </TouchableOpacity>
                                                </View>
                                            ))}
                                        </View>
                                    )}

                                    <Text style={styles.hint}>
                                        Поддерживаются только файлы .csv
                                    </Text>
                                </View>
                            )}
                        </ScrollView>

                        {/* Кнопки */}
                        <View style={styles.footer}>
                            {step === 'upload' && (
                                <TouchableOpacity
                                    style={styles.backButton}
                                    onPress={() => setStep('profile')}
                                    disabled={loading}
                                >
                                    <Text style={styles.backButtonText}>Назад</Text>
                                </TouchableOpacity>
                            )}

                            <TouchableOpacity
                                style={[
                                    styles.nextButton,
                                    step === 'upload' && styles.nextButtonFlex,
                                    loading && styles.buttonDisabled
                                ]}
                                onPress={step === 'profile' ? handleSaveProfile : handleUpload}
                                disabled={loading}
                            >
                                {loading ? (
                                    <ActivityIndicator color={theme.text.primary} />
                                ) : (
                                    <Text style={styles.nextButtonText}>
                                        {step === 'profile' ? 'Далее' : 'Отправить'}
                                    </Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </GlassView>
                </SafeAreaView>
            </Modal>

            <SubscriptionModal
                visible={showSubscriptionModal}
                onClose={() => setShowSubscriptionModal(false)}
                onSubscribe={handleSubscribe}
                remainingTime={getRemainingTime()}
            />
        </>
    );
};

const createStyles = (theme: any, FONTS: any) => StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        width: '90%',
        maxHeight: '80%',
        borderRadius: 20,
        padding: 20,
        backgroundColor: theme.surfaceElevated,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    title: {
        color: theme.text.primary,
        fontSize: 20,
    },
    closeButton: {
        padding: 4,
    },
    profileContainer: {
        gap: 16,
    },
    fieldContainer: {
        gap: 8,
    },
    label: {
        ...FONTS.textSm,
        color: theme.text.secondary,
        marginLeft: 4,
    },
    input: {
        backgroundColor: theme.inputBackground,
        borderRadius: 10,
        padding: 12,
        color: theme.text.primary,
        borderWidth: 1,
        borderColor: theme.border.light,
    },
    inputError: {
        borderColor: theme.status.error,
    },
    errorText: {
        ...FONTS.textSm,
        color: theme.status.error,
        marginLeft: 4,
        fontSize: 12,
    },
    textArea: {
        minHeight: 80,
        textAlignVertical: 'top',
    },
    genderContainer: {
        flexDirection: 'row',
        gap: 12,
    },
    genderButton: {
        flex: 1,
        padding: 12,
        borderRadius: 10,
        backgroundColor: theme.inputBackground,
        borderWidth: 1,
        borderColor: theme.border.light,
        alignItems: 'center',
    },
    genderButtonActive: {
        borderColor: theme.primary2,
        backgroundColor: theme.input,
    },
    genderText: {
        ...FONTS.textSm,
        color: theme.text.secondary,
    },
    genderTextActive: {
        ...FONTS.textSm,
        color: theme.primary2,
    },
    uploadContainer: {
        gap: 20,
    },
    addButton: {
        alignItems: 'center',
        justifyContent: 'center',
        padding: 30,
        borderWidth: 2,
        borderColor: theme.border.accent,
        borderStyle: 'dashed',
        borderRadius: 16,
        backgroundColor: theme.input,
        gap: 8,
    },
    addButtonText: {
        ...FONTS.text,
        color: theme.primary2,
    },
    filesList: {
        gap: 8,
    },
    filesCount: {
        ...FONTS.textSm,
        color: theme.text.secondary,
        marginBottom: 4,
    },
    fileItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.inputBackground,
        padding: 10,
        borderRadius: 8,
        gap: 8,
    },
    fileName: {
        ...FONTS.textSm,
        color: theme.text.primary,
        flex: 1,
    },
    removeButton: {
        padding: 4,
    },
    hint: {
        ...FONTS.textSm,
        color: theme.text.muted,
        textAlign: 'center',
        marginTop: 8,
    },
    footer: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 20,
    },
    backButton: {
        flex: 1,
        padding: 14,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: theme.border.light,
        alignItems: 'center',
    },
    backButtonText: {
        ...FONTS.text,
        color: theme.text.secondary,
    },
    nextButton: {
        flex: 2,
        padding: 14,
        borderRadius: 10,
        backgroundColor: theme.primary2,
        color: theme.white,
        alignItems: 'center',
    },
    nextButtonFlex: {
        flex: 3,
    },
    nextButtonText: {
        ...FONTS.text,
        color: theme.white,
        fontWeight: '600',
    },
    buttonDisabled: {
        opacity: 0.5,
    },
});

export default HealthAnalysisModal;