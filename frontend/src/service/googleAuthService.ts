import Constants from 'expo-constants';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';

WebBrowser.maybeCompleteAuthSession();

export interface GoogleUserProfile {
    id: string;
    email: string;
    name: string;
    picture?: string;
}

type GoogleClientIds = {
    web?: string;
    ios?: string;
    android?: string;
};

const GOOGLE_AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const GOOGLE_USERINFO_URL = 'https://www.googleapis.com/oauth2/v3/userinfo';

const getGoogleClientIds = (): GoogleClientIds => {
    const extra = Constants.expoConfig?.extra as { googleClientIds?: GoogleClientIds } | undefined;
    return extra?.googleClientIds || {};
};

const getGoogleClientId = () => {
    const clientIds = getGoogleClientIds();

    if (Platform.OS === 'ios') {
        return clientIds.ios || clientIds.web || '';
    }

    if (Platform.OS === 'android') {
        return clientIds.android || clientIds.web || '';
    }

    return clientIds.web || '';
};

const parseAuthParams = (url: string) => {
    const [, hash = ''] = url.split('#');
    const query = url.includes('?') ? url.split('?')[1].split('#')[0] : '';
    const params = new URLSearchParams(hash || query);

    return {
        accessToken: params.get('access_token'),
        error: params.get('error'),
    };
};

const createState = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

export const signInWithGoogle = async (): Promise<GoogleUserProfile | null> => {
    const clientId = getGoogleClientId();

    if (!clientId) {
        throw new Error('Google Sign-In пока не настроен. Добавьте Google Client ID в app.json.');
    }

    const redirectUri = Linking.createURL('auth/google');
    const state = createState();
    const authUrl = `${GOOGLE_AUTH_URL}?${new URLSearchParams({
        client_id: clientId,
        redirect_uri: redirectUri,
        response_type: 'token',
        scope: 'openid email profile',
        prompt: 'select_account',
        state,
    }).toString()}`;

    const result = await WebBrowser.openAuthSessionAsync(authUrl, redirectUri);

    if (result.type !== 'success') {
        return null;
    }

    const { accessToken, error } = parseAuthParams(result.url);

    if (error) {
        throw new Error(`Google Sign-In отменен: ${error}`);
    }

    if (!accessToken) {
        throw new Error('Google не вернул access token.');
    }

    const profileResponse = await fetch(GOOGLE_USERINFO_URL, {
        headers: {
            Authorization: `Bearer ${accessToken}`,
        },
    });

    if (!profileResponse.ok) {
        throw new Error('Не удалось получить профиль Google.');
    }

    const profile = await profileResponse.json();

    return {
        id: String(profile.sub),
        email: String(profile.email || ''),
        name: String(profile.name || profile.email || 'Google User'),
        picture: profile.picture ? String(profile.picture) : undefined,
    };
};
