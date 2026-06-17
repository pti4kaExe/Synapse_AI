
import { Text, StyleSheet, View, ScrollView } from 'react-native';
import Background from '@/src/components/feature/Background';
import { router } from 'expo-router';
import Button from '@/src/components/common/Button';
;

export default function StepsScreen() {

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