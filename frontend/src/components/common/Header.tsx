import { createTextStyles } from "@/src/constants/TextStyles";
import { useTheme } from "@/src/themes/Context";
import { Ionicons } from "@expo/vector-icons"
import { router } from "expo-router"
import { StyleSheet, Text, TouchableOpacity, View } from "react-native"


interface Props {
    title: string;
}

export const HeaderTitle = ({ title }: Props) => {
    const { theme } = useTheme();
    const FONTS = createTextStyles(theme);
    const styles = createStyles(theme, FONTS);


    return (
        <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                <Ionicons name="arrow-back" size={24} color={theme.text.primary} />
            </TouchableOpacity>
            <Text style={[FONTS.secondTitle, styles.headerTitle]}>
                {title}
            </Text>
        </View>
    )
}


const createStyles = (theme: any, FONTS: any) => StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 16,
        paddingVertical: 20,
        borderBottomWidth: 1,
        borderBottomColor: theme.border.light,
        backgroundColor: theme.surface,
        marginBottom: 16,
    },
    headerTitle: {
        color: theme.text.primary,
        fontSize: 20,
    },
    backButton: {
        position: "absolute",
        left: 8,
        padding: 8,
        borderRadius: 20,
        backgroundColor: theme.inputBackground,
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
})