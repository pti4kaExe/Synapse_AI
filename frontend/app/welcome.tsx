import Button from '@/src/components/common/Button';
import Background from '@/src/components/feature/Background';
import { router } from 'expo-router';
import { Image, StyleSheet, Text, View } from 'react-native';
import icon from "../assets/icons/icon.png"
import { createTextStyles } from '@/src/constants/TextStyles';
import { useTheme } from '@/src/themes/Context';

const WelcomeSreen = () => {
    const { theme } = useTheme();
    const FONTS = createTextStyles(theme); 
    const styles = createStyles(theme, FONTS);

    return (
        <Background>
            <View style={styles.imagebg}>
                <Image
                    source={icon}
                    style={styles.icon}
                />
            </View>

            <View style={styles.header}>
                <Text style={FONTS.secondTitle}>Начни заботиться о своем</Text>
                <Text style={FONTS.health}>ЗДОРОВЬЕ</Text>
            </View>
            <Button
            style={styles.button}
                onPress={() => { router.replace("/(auth)/login") }}
                title='Начать'
                variant={"welcome"}
            />
        </Background>
    );
};

export default WelcomeSreen;


const createStyles = (theme: any, FONTS: any) => StyleSheet.create({
    header: {
        flex: 1,
        alignItems: "center",
        justifyContent: "flex-end",
        marginBottom: 28,
    },
    icon: {
        width: 500,
        height: 500,
        tintColor: theme.primary2, 
    },
    imagebg: {
        justifyContent: "center",
        alignItems: "center",
    },
    button: {
        marginBottom: 32,
    }
});