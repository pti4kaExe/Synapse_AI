// app/(settings)/personal-data.tsx
import { Text, StyleSheet, View, TextInput, TouchableOpacity, Alert } from 'react-native';
import { useState, useEffect } from 'react';
import Background from '@/src/components/feature/Background';
import { createTextStyles } from '@/src/constants/TextStyles';
import { GlassView } from '@/src/components/common/GlassView';
import { useTheme } from '@/src/themes/Context';
import { useUserStore } from '@/src/store/userStore';
import Button from '@/src/components/common/Button';
import { HeaderTitle } from '@/src/components/common/Header';

export default function PersonalDataScreen() {
    const { theme } = useTheme();
    const { user, updateUser } = useUserStore();
    const FONTS = createTextStyles(theme);
    const styles = createStyles(theme, FONTS);

    const [rawPhone, setRawPhone] = useState('');
    const [displayPhone, setDisplayPhone] = useState('');
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (user?.phone) {
            const digits = user.phone.replace(/\D/g, '');
            setRawPhone(digits);
            setDisplayPhone(formatPhoneNumber(digits));
        }
    }, [user?.phone]);

    const formatPhoneNumber = (digits: string) => {
        if (!digits) return '';

        const cleaned = digits.replace(/\D/g, '');

        if (cleaned.length === 0) return '';
        
        if (cleaned.length <= 1) return `+${cleaned}`;
        if (cleaned.length <= 4) return `+${cleaned.slice(0, 1)} (${cleaned.slice(1, 4)}`;
        if (cleaned.length <= 7) return `+${cleaned.slice(0, 1)} (${cleaned.slice(1, 4)}) ${cleaned.slice(4, 7)}`;
        if (cleaned.length <= 9) return `+${cleaned.slice(0, 1)} (${cleaned.slice(1, 4)}) ${cleaned.slice(4, 7)}-${cleaned.slice(7, 9)}`;
        
        return `+${cleaned.slice(0, 1)} (${cleaned.slice(1, 4)}) ${cleaned.slice(4, 7)}-${cleaned.slice(7, 9)}-${cleaned.slice(9, 11)}`;
    };

    const handlePhoneChange = (text: string) => {
        const digits = text.replace(/\D/g, '');
        
        const limitedDigits = digits.slice(0, 11);
        
        setRawPhone(limitedDigits);
        setDisplayPhone(formatPhoneNumber(limitedDigits));
    };

    const handleSavePhone = async () => {
        if (!rawPhone || rawPhone.length < 10) {
            Alert.alert('Ошибка', 'Введите корректный номер телефона (минимум 10 цифр)');
            return;
        }

        setIsSaving(true);

        try {
            updateUser({ phone: rawPhone });
            setIsEditing(false);
            Alert.alert('Успех', 'Номер телефона сохранен');
        } catch (error) {
            Alert.alert('Ошибка', 'Не удалось сохранить номер');
        } finally {
            setIsSaving(false);
        }
    };

    const handleCancel = () => {
        if (user?.phone) {
            const digits = user.phone.replace(/\D/g, '');
            setRawPhone(digits);
            setDisplayPhone(formatPhoneNumber(digits));
        } else {
            setRawPhone('');
            setDisplayPhone('');
        }
        setIsEditing(false);
    };

    const handleClearPhone = () => {
        setRawPhone('');
        setDisplayPhone('');
    };

    const formatDisplayPhoneWithPlus = (phone: string) => {
        const digits = phone.replace(/\D/g, '');
        return formatPhoneNumber(digits);
    };

    return (
        <Background noPadding={true}> 
            <HeaderTitle title="Личные данные" />

            <View style={styles.container}>
                <GlassView style={styles.glassContainer}>
                    <View style={styles.content}>
                        <Text style={[FONTS.text, styles.description]}>
                            Здесь вы можете просмотреть свои данные и добавить номер телефона для резервного входа
                        </Text>

                        <View style={styles.formGroup}>
                            <View style={styles.labelContainer}>
                                <Text style={styles.label}>Имя</Text>
                                <View style={styles.labelBadge}>
                                    <Text style={styles.labelBadgeText}>не редактируется</Text>
                                </View>
                            </View>
                            <View style={styles.valueContainer}>
                                <Text style={styles.value}>
                                    {user?.name || 'Имя не указано'}
                                </Text>
                            </View>
                        </View>

                        <View style={styles.formGroup}>
                            <View style={styles.labelContainer}>
                                <Text style={styles.label}>Email</Text>
                                <View style={styles.labelBadge}>
                                    <Text style={styles.labelBadgeText}>не редактируется</Text>
                                </View>
                            </View>
                            <View style={styles.valueContainer}>
                                <Text style={styles.value}>
                                    {user?.email || 'Email не указан'}
                                </Text>
                            </View>
                        </View>

                        <View style={styles.phoneSection}>
                            <Text style={styles.sectionTitle}>
                                Резервный номер телефона
                            </Text>
                            <Text style={styles.sectionDescription}>
                                Номер понадобится для восстановления доступа к аккаунту
                            </Text>

                            <View style={styles.phoneInputContainer}>
                                <View style={styles.inputWrapper}>
                                    <TextInput
                                        style={[
                                            styles.phoneInput,
                                            isEditing && styles.phoneInputEditing
                                        ]}
                                        placeholder="+1 (234) 567-89-00"
                                        placeholderTextColor={theme.placeholder}
                                        value={displayPhone}
                                        onChangeText={handlePhoneChange}
                                        keyboardType="phone-pad"
                                        editable={!isSaving}
                                        onFocus={() => setIsEditing(true)}
                                    />

                                    {isEditing && displayPhone.length > 0 && (
                                        <TouchableOpacity
                                            style={styles.clearButton}
                                            onPress={handleClearPhone}
                                        >
                                            <Text style={styles.clearButtonText}>✕</Text>
                                        </TouchableOpacity>
                                    )}
                                </View>

                                {isEditing && (
                                    <View style={styles.buttonGroup}>
                                        <Button
                                            style={[styles.button, styles.saveButton]}
                                            onPress={handleSavePhone}
                                            title={isSaving ? "Сохранение..." : "Сохранить"}
                                            variant="welcome"
                                            disabled={isSaving}
                                        />
                                    </View>
                                )}
                            </View>

                            {!isEditing && (
                                <TouchableOpacity
                                    style={styles.editButton}
                                    onPress={() => setIsEditing(true)}
                                >
                                    <Text style={styles.editButtonText}>
                                        {user?.phone ? 'Изменить номер' : 'Добавить номер'}
                                    </Text>
                                </TouchableOpacity>
                            )}

                            {user?.phone && !isEditing && (
                                <View style={styles.phoneInfo}>
                                    <Text style={styles.phoneInfoText}>
                                        ✓ Номер {formatDisplayPhoneWithPlus(user.phone)} сохранен для резервного входа
                                    </Text>
                                </View>
                            )}
                        </View>
                    </View>
                </GlassView>
            </View>
        </Background>
    );
}

const createStyles = (theme: any, FONTS: any) => StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
    },
    glassContainer: {
        flex: 1,
    },
    content: {
        padding: 24,
    },
    description: {
        marginBottom: 32,
        color: theme.text.tertiary,
        lineHeight: 22,
    },
    formGroup: {
        marginBottom: 24,
    },
    labelContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    label: {
        fontSize: 14,
        color: theme.text.tertiary,
        fontFamily: 'Poppins',
        marginRight: 8,
    },
    labelBadge: {
        backgroundColor: theme.input,
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 12,
    },
    labelBadgeText: {
        fontSize: 10,
        color: theme.text.tertiary,
        fontFamily: 'Poppins',
    },
    valueContainer: {
        backgroundColor: theme.inputBackground,
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: theme.border.light,
    },
    value: {
        fontSize: 16,
        color: theme.text.primary,
        fontFamily: 'Poppins',
    },
    phoneSection: {
        marginTop: 16,
        paddingTop: 24,
        borderTopWidth: 1,
        borderTopColor: theme.border.light,
    },
    sectionTitle: {
        fontSize: 18,
        color: theme.text.primary,
        fontFamily: 'Poppins',
        fontWeight: '600',
        marginBottom: 8,
    },
    sectionDescription: {
        fontSize: 14,
        color: theme.text.tertiary,
        fontFamily: 'Poppins',
        marginBottom: 20,
        lineHeight: 20,
    },
    phoneInputContainer: {
        marginBottom: 16,
    },
    inputWrapper: {
        position: 'relative',
    },
    phoneInput: {
        backgroundColor: theme.inputBackground,
        borderRadius: 12,
        padding: 16,
        paddingRight: 40,
        fontSize: 16,
        color: theme.text.primary,
        fontFamily: 'Poppins',
        borderWidth: 1,
        borderColor: theme.border.light,
    },
    phoneInputEditing: {
        borderColor: theme.primary2,
        borderWidth: 2,
    },
    clearButton: {
        position: 'absolute',
        right: 12,
        top: '50%',
        transform: [{ translateY: -12 }],
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: theme.border.light,
        justifyContent: 'center',
        alignItems: 'center',
    },
    clearButtonText: {
        color: theme.text.primary,
        fontSize: 14,
        fontWeight: 'bold',
    },
    buttonGroup: {
        marginTop: 12,
    },
    button: {
        width: '100%',
    },
    saveButton: {
        marginTop: 0,
    },
    editButton: {
        padding: 12,
        alignItems: 'center',
    },
    editButtonText: {
        color: theme.primary2,
        fontSize: 16,
        fontFamily: 'Poppins',
        fontWeight: '500',
    },
    phoneInfo: {
        marginTop: 16,
        padding: 12,
        backgroundColor: theme.status.successLight,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: theme.status.success,
    },
    phoneInfoText: {
        color: theme.status.success,
        fontSize: 14,
        fontFamily: 'Poppins',
        textAlign: 'center',
    },
});