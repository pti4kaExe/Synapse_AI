// app/components/CSVUploader.tsx
import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    Alert,
    Platform,
    PermissionsAndroid,
    Linking,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as IntentLauncher from 'expo-intent-launcher';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/src/themes/Context';
import { createTextStyles } from '@/src/constants/TextStyles';

// Типы для стилей
const theme = {
    primary2: '#6366F1',
    input: '#F3F4F6',
    text: {
        primary: '#111827',
        secondary: '#6B7280',
        muted: '#9CA3AF',
    },
    border: {
        accent: '#E5E7EB',
    },
    status: {
        warning: '#F59E0B',
        error: '#EF4444',
    },
};

const FONTS = {
    cardTitle: {
        fontSize: 18,
        fontWeight: '600' as const,
    },
    textSm: {
        fontSize: 14,
    },
};

// Упрощенный GlassView
const GlassView: React.FC<{ variant?: string; style?: any; children: React.ReactNode }> = ({
    variant,
    style,
    children
}) =>
(
    <View style={[{ backgroundColor: '#FFFFFF' }, style]}>
        {children}
    </View>
);

interface CSVUploaderProps {
    onFilesSelected: (files: {
        activity: any | null;
        heartrate: any | null;
        sleep: any | null;
    }) => void;
    selectedFiles: {
        activity: any | null;
        heartrate: any | null;
        sleep: any | null;
    };
}

const CSVUploader: React.FC<CSVUploaderProps> = ({ onFilesSelected, selectedFiles }) => {
    const { theme } = useTheme();
    const FONTS = createTextStyles(theme);
    const styles = createStyles(theme, FONTS);
    const [loading, setLoading] = useState<string | null>(null);
    const [hasPermission, setHasPermission] = useState<boolean | null>(null);

    // Проверяем разрешения при загрузке
    useEffect(() => {
        checkPermission();
    }, []);

    // Проверка разрешений на Android
    const checkPermission = async () => {
        if (Platform.OS === 'android') {
            try {
                if (Platform.Version >= 33) {
                    // Android 13+
                    const result = await PermissionsAndroid.check(
                        PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES
                    );
                    setHasPermission(result);
                } else {
                    // Android 12 и ниже
                    const result = await PermissionsAndroid.check(
                        PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE
                    );
                    setHasPermission(result);
                }
            } catch (err) {
                console.warn('Permission check error:', err);
                setHasPermission(false);
            }
        } else {
            // На iOS разрешения не нужны
            setHasPermission(true);
        }
    };

    // Запрос разрешений
    const requestPermission = async (): Promise<boolean> => {
        if (Platform.OS === 'android') {
            try {
                let granted;

                if (Platform.Version >= 33) {
                    // Android 13+
                    granted = await PermissionsAndroid.request(
                        PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES
                    );
                } else {
                    // Android 12 и ниже
                    granted = await PermissionsAndroid.request(
                        PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE
                    );
                }

                const isGranted = granted === PermissionsAndroid.RESULTS.GRANTED;
                setHasPermission(isGranted);

                if (!isGranted) {
                    // Если отказано, показываем диалог с предложением открыть настройки
                    Alert.alert(
                        'Требуется доступ к файлам',
                        'Для загрузки файлов необходимо разрешение на доступ к хранилищу. Хотите открыть настройки?',
                        [
                            { text: 'Нет', style: 'cancel' },
                            { text: 'Да', onPress: openAppSettings }
                        ]
                    );
                }

                return isGranted;
            } catch (err) {
                console.warn('Permission request error:', err);
                setHasPermission(false);
                return false;
            }
        }
        return true;
    };

    // Открытие настроек приложения
    const openAppSettings = async () => {
        try {
            if (Platform.OS === 'android') {
                await IntentLauncher.startActivityAsync(
                    IntentLauncher.ActivityAction.APPLICATION_DETAILS_SETTINGS,
                    { data: 'package:com.pti4kaexe.synapse' }
                );
            } else {
                await Linking.openURL('app-settings:');
            }
        } catch (error) {
            console.error('Error opening settings:', error);
            Alert.alert('Ошибка', 'Не удалось открыть настройки');
        }
    };

    // Выбор файла
    const pickFile = async (type: 'activity' | 'heartrate' | 'sleep') => {
        try {
            setLoading(type);

            // Для Android проверяем разрешения
            if (Platform.OS === 'android') {
                // Если разрешение еще не проверяли или нет, запрашиваем
                if (hasPermission === null || hasPermission === false) {
                    const permissionGranted = await requestPermission();
                    if (!permissionGranted) {
                        setLoading(null);
                        return;
                    }
                }
            }

            // Открываем выбор файлов
            const result = await DocumentPicker.getDocumentAsync({
                type: ['*/*'], // Разрешаем любые файлы
                copyToCacheDirectory: true,
            });

            if (!result.canceled && result.assets && result.assets[0]) {
                const file = result.assets[0];

                // Обновляем состояние с выбранным файлом
                onFilesSelected({
                    ...selectedFiles,
                    [type]: {
                        name: file.name,
                        uri: file.uri,
                        size: file.size,
                        mimeType: file.mimeType,
                    },
                });

                Alert.alert('Успех', `Файл ${file.name} успешно выбран`);
            }
        } catch (error) {
            console.error('File pick error:', error);
            Alert.alert('Ошибка', 'Не удалось выбрать файл. Попробуйте снова.');
        } finally {
            setLoading(null);
        }
    };

    // Удаление файла
    const removeFile = (type: 'activity' | 'heartrate' | 'sleep') => {
        onFilesSelected({
            ...selectedFiles,
            [type]: null,
        });
    };

    // Иконки для типов файлов
    const getFileIcon = (type: string): string => {
        switch (type) {
            case 'activity': return '👣';
            case 'heartrate': return '❤️';
            case 'sleep': return '😴';
            default: return '📄';
        }
    };

    // Названия для типов файлов
    const getFileLabel = (type: string): string => {
        switch (type) {
            case 'activity': return 'Активность';
            case 'heartrate': return 'Пульс';
            case 'sleep': return 'Сон';
            default: return type;
        }
    };

    return (
        <GlassView variant="card" style={styles.container}>
            <Text style={[FONTS.cardTitle, styles.title]}>Загрузите данные с устройства:</Text>

            {/* Показываем предупреждение если нет разрешения */}
            {Platform.OS === 'android' && hasPermission === false && (
                <TouchableOpacity
                    style={styles.permissionButton}
                    onPress={openAppSettings}
                >
                    <Ionicons name="settings-outline" size={20} color={theme.status.warning} />
                    <Text style={styles.permissionText}>
                        Нет доступа к файлам. Нажмите, чтобы открыть настройки.
                    </Text>
                </TouchableOpacity>
            )}

            {/* Кнопки для загрузки файлов */}
            {(['activity', 'heartrate', 'sleep'] as const).map((type) => (
                <View key={type} style={styles.fileRow}>
                    <Text style={[FONTS.textSm, styles.fileLabel]}>
                        {getFileIcon(type)} {getFileLabel(type)}:
                    </Text>

                    {selectedFiles[type] ? (
                        <View style={[styles.fileInfo, { backgroundColor: theme.input }]}>
                            <Text style={[FONTS.textSm, styles.fileName]} numberOfLines={1}>
                                {selectedFiles[type].name}
                            </Text>
                            <TouchableOpacity onPress={() => removeFile(type)} style={styles.removeButton}>
                                <Ionicons name="close-circle" size={20} color={theme.status.error} />
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <TouchableOpacity
                            style={styles.uploadButton}
                            onPress={() => pickFile(type)}
                            disabled={loading === type}
                        >
                            {loading === type ? (
                                <ActivityIndicator size="small" color={theme.primary2} />
                            ) : (
                                <>
                                    <Ionicons name="cloud-upload-outline" size={20} color={theme.primary2} />
                                    <Text style={[FONTS.textSm, styles.uploadText]}>Выбрать файл</Text>
                                </>
                            )}
                        </TouchableOpacity>
                    )}
                </View>
            ))}

            <Text style={[FONTS.textSm, styles.fileHint]}>
                Можно выбрать любой файл с устройства
            </Text>
        </GlassView>
    );
};

const createStyles = (theme: any, FONTS: any) => StyleSheet.create({
    container: {
        marginBottom: 16,
        padding: 16,
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3,
    },
    title: {
        marginBottom: 12,
        color: '#111827',
    },
    fileRow: {
        marginBottom: 12,
    },
    fileLabel: {
        color: '#6B7280',
        marginBottom: 4,
    },
    uploadButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F3F4F6',
        padding: 12,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderStyle: 'dashed',
    },
    uploadText: {
        marginLeft: 8,
        color: '#6366F1',
    },
    fileInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderRadius: 8,
    },
    fileName: {
        flex: 1,
        color: '#111827',
        marginRight: 8,
    },
    removeButton: {
        padding: 4,
    },
    fileHint: {
        color: '#9CA3AF',
        fontSize: 12,
        marginTop: 8,
        textAlign: 'center',
    },
    permissionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 193, 7, 0.1)',
        padding: 12,
        borderRadius: 8,
        marginBottom: 12,
        gap: 8,
    },
    permissionText: {
        color: '#F59E0B',
        fontSize: 14,
        flex: 1,
    },
});

export default CSVUploader;
