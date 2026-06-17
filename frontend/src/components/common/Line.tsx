
import { useTheme } from "@/src/themes/Context";
import { StyleSheet, Text, View } from "react-native"


interface LineProps {
    text: string;
}

export const Line = ({ text }: LineProps) => {
    const { theme } = useTheme();
    const styles = createStyles(theme);

    return (
        <View style={styles.dividerContainer}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>{text}</Text>
            <View style={styles.dividerLine} />
        </View>
    )
}


const createStyles = (theme: any) => StyleSheet.create({
    dividerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 30,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: theme.text.secondary + '30',
    },
    dividerText: {
        color: theme.text.secondary + '80',
        paddingHorizontal: 10,
        fontSize: 14,
        fontFamily: 'Poppins',
    },
})