import { StyleSheet } from "react-native";


export const FONTS_CONFIG = {
    health: {
        fontSize: 48,
        fontFamily: "Poppins",
    },
    title: {
        fontSize: 20,
        fontFamily: "SpaceGrotesk",
        marginBottom: 4,
    },
    secondTitle: {
        fontSize: 22,
        fontFamily: "SpaceGrotesk",
        marginBottom: 4,
    },
    profileTitle: {
        fontSize: 24,
        fontFamily: "SpaceGrotesk",
        marginBottom: 4,
    },
    text: {
        fontSize: 15,
        fontFamily: "Poppins",
        marginBottom: 8,
    },
    textBig: {
        fontSize: 18,
        fontFamily: "Poppins",
        marginBottom: 8,
    },
    textSm: {
        fontSize: 14,
        fontFamily: "Poppins",
        marginBottom: 8,
    },
    link: {
        fontFamily: "Poppins",
        fontSize: 16,
    },
    footerLink: {
        fontFamily: "Poppins",
        fontSize: 16,
        fontWeight: '600' as const, 
    },
    cardTitle: {
        fontFamily: "Poppins",
        fontSize: 18,
    },
    cardDesc: {
        fontFamily: "Poppins",
        fontSize: 24,
    },
    cardUnic: {
        fontFamily: "Poppins",
        fontSize: 16,
    },
};


export const createTextStyles = (theme: any) => StyleSheet.create({
    health: {
        ...FONTS_CONFIG.health,
        color: theme.text.primary,
    },
    title: {
        ...FONTS_CONFIG.title,
        color: theme.text.primary,
    },
    secondTitle: {
        ...FONTS_CONFIG.secondTitle,
        color: theme.text.primary,
    },
    profileTitle: {
        ...FONTS_CONFIG.profileTitle,
        color: theme.text.primary,
    },
    text: {
        ...FONTS_CONFIG.text,
        color: theme.text.primary,
    },
    textBig: {
        ...FONTS_CONFIG.textBig,
        color: theme.text.primary,
    },
    textSm: {
        ...FONTS_CONFIG.textSm,
        color: theme.text.tertiary,
    },
    link: {
        ...FONTS_CONFIG.link,
        color: theme.primary2, // Акцентный цвет для ссылок
    },
    footerLink: {
        ...FONTS_CONFIG.footerLink,
        color: theme.primary2, // Акцентный цвет для footerLink
    },
    cardTitle: {
        ...FONTS_CONFIG.cardTitle,
        color: theme.text.primary,
    },
    cardDesc: {
        ...FONTS_CONFIG.cardDesc,
        color: theme.primary2,
    },
    cardUnic: {
        ...FONTS_CONFIG.cardUnic,
        color: theme.text.tertiary,
    },
});