import { Href } from "expo-router";

export interface SettingItem {
    id: string;
    title: string;
    value?: string;
    icon?: string;
    screen: Href;
}
export const mainSettings: SettingItem[] = [
    {
        id: 'personal',
        title: 'Личные данные',
        icon: 'person-outline',
        screen: '/(settings)/personal-data' as Href,
    },
    {
        id: 'notifications',
        title: 'Уведомления',
        icon: 'notifications-outline',
        screen: '/(settings)/notifications' as Href,
    },
    {
        id: 'support',
        title: 'Поддержка',
        icon: 'help-circle-outline',
        screen: '/(settings)/support' as Href,
    },
    {
        id: 'privacy',
        title: 'Конфиденциальность',
        icon: 'shield-checkmark-outline',
        screen: '/(auth)/privacy-policy' as Href,
    },
];

