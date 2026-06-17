import Button from "@/src/components/common/Button";
import Background from "@/src/components/feature/Background";
import { router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

export default function NotificationScreen() {
    return (
        <Background>
            <View style={styles.container}>
                <Text style={styles.text}>Страница в процессе разработки</Text>
                <Button
                    title="Вернуться"
                    variant="welcome"
                    onPress={() => { router.back() }}
                />
            </View>
        </Background>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    text: {
        marginBottom: 16,
    }
})