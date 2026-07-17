import Constants from 'expo-constants';
import { Platform } from 'react-native';

const API_PORT = 8000;

const normalizeServerUrl = (url: string) => (
    url
        .trim()
        .replace(/\/api\/?$/, '')
        .replace(/\/$/, '')
);

const getExpoHost = () => {
    const constants = Constants as any;
    const hostUri =
        constants.expoConfig?.hostUri ||
        constants.manifest?.debuggerHost ||
        constants.manifest2?.extra?.expoGo?.debuggerHost;

    if (!hostUri || typeof hostUri !== 'string') {
        return null;
    }

    return hostUri.split(':')[0];
};

const getServerUrl = () => {
    const extra = Constants.expoConfig?.extra as { apiUrl?: string } | undefined;
    const publicApiUrl = process.env.EXPO_PUBLIC_API_URL;

    if (publicApiUrl) {
        return normalizeServerUrl(publicApiUrl);
    }

    if (extra?.apiUrl) {
        return normalizeServerUrl(extra.apiUrl);
    }

    const expoHost = getExpoHost();

    if (expoHost && expoHost !== 'localhost' && expoHost !== '127.0.0.1') {
        return `http://${expoHost}:${API_PORT}`;
    }

    if (Platform.OS === 'android') {
        return `http://10.0.2.2:${API_PORT}`;
    }

    return `http://127.0.0.1:${API_PORT}`;
};

export const SERVER_URL = getServerUrl();
export const API_URL = `${SERVER_URL}/api`;
