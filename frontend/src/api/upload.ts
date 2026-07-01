import * as DocumentPicker from 'expo-document-picker';
import { Platform } from 'react-native';

export const SERVER_URL = 'http://127.0.0.1:8000';
const API_URL = `${SERVER_URL}/api`;

export interface PickedFile {
    uri: string;
    name: string;
    size?: number;
    mimeType?: string;
}

export interface PickFilesResult {
    canceled: boolean;
    assets: PickedFile[];
}

export const checkServerConnection = async (): Promise<boolean> => {
    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);

        const response = await fetch(`${SERVER_URL}/`, {
            method: 'GET',
            signal: controller.signal,
            headers: {
                'Accept': 'application/json',
            },
        });

        clearTimeout(timeoutId);

        if (response.ok) {
            const data = await response.json();
            console.log('✅ Сервер доступен:', data);
            return true;
        }
        return false;
    } catch (error) {
        console.log('❌ Сервер недоступен:', error);
        return false;
    }
};

// Функция для выбора файлов
export const pickFiles = async (p0: number): Promise<PickFilesResult | null> => {
    try {
        const result = await DocumentPicker.getDocumentAsync({
            type: ['text/csv', 'application/csv', 'text/comma-separated-values', 'application/vnd.ms-excel'],
            multiple: true,
            copyToCacheDirectory: true,
        });

        if (result.canceled) {
            return { canceled: true, assets: [] };
        }

        const assets = result.assets.map(asset => ({
            uri: asset.uri,
            name: asset.name,
            size: asset.size,
            mimeType: asset.mimeType
        }));

        const csvFiles = assets.filter(asset => {
            const fileName = asset.name.toLowerCase();
            return fileName.endsWith('.csv');
        });

        if (csvFiles.length === 0) {
            throw new Error('Можно загружать только файлы формата CSV');
        }

        console.log('📁 Выбраны файлы:', csvFiles.map(f => f.name).join(', '));

        return {
            canceled: false,
            assets: csvFiles
        };
    } catch (error) {
        console.error('Ошибка при выборе файлов:', error);
        throw error;
    }
};

// Функция для загрузки нескольких файлов
export const uploadMultipleFiles = async (
    files: PickedFile[],
    onProgress?: (percent: number) => void
): Promise<any> => {
    try {
        console.log('📤 Начинаем загрузку файлов:', files.map(f => f.name).join(', '));
        console.log('📡 Сервер:', SERVER_URL);

        const formData = new FormData();

        files.forEach((file) => {
            const fileData: any = {
                uri: file.uri,
                type: 'text/csv',
                name: file.name,
            };

            // Для Android нужно добавить тип файла
            if (Platform.OS === 'android') {
                fileData.type = 'text/csv';
            }

            console.log('  Добавляем файл:', file.name, 'URI:', file.uri);
            formData.append('files', fileData);
        });

        // Таймаут для запроса
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 секунд

        const response = await fetch(`${API_URL}/upload-multiple`, {
            method: 'POST',
            body: formData,
            headers: {
                'Content-Type': 'multipart/form-data',
                'Accept': 'application/json',
            },
            signal: controller.signal,
        });

        clearTimeout(timeoutId);

        console.log('📥 Статус ответа:', response.status);

        if (!response.ok) {
            const errorText = await response.text();
            console.error('❌ Ошибка ответа:', errorText);
            try {
                const errorData = JSON.parse(errorText);
                throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
            } catch {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
        }

        const result = await response.json();
        console.log('✅ Успех:', result);

        if (onProgress) {
            onProgress(100);
        }

        return result;
    } catch (error: any) {
        console.error('❌ Ошибка загрузки детально:', {
            name: error.name,
            message: error.message,
            stack: error.stack
        });

        // Специфические ошибки
        if (error.name === 'AbortError') {
            throw new Error('Таймаут загрузки. Проверьте соединение с сервером');
        }

        if (error.message.includes('Network request failed')) {
            throw new Error(`Не удалось подключиться к серверу ${SERVER_URL}. Проверьте:\n• Запущен ли сервер\n• Правильный ли IP адрес\n• Телефон и компьютер в одной сети`);
        }

        throw error;
    }
};
