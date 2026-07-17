import { Stack } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/src/themes/Context';

const sections = [
  {
    title: '1. Общие положения',
    text: 'Настоящая политика описывает, какие данные обрабатывает приложение Synapse AI и для каких целей. Используя приложение, вы соглашаетесь с этой политикой.',
  },
  {
    title: '2. Какие данные мы обрабатываем',
    text: 'Данные аккаунта и профиля: имя, email, пол, возраст, рост, вес и цель. Данные здоровья и активности, которые пользователь добавляет самостоятельно, включая CSV-файлы, питание и тренировки. Также могут обрабатываться технические сведения, необходимые для работы приложения и диагностики ошибок.',
  },
  {
    title: '3. Для чего используются данные',
    text: 'Данные используются для работы аккаунта, расчёта показателей, формирования рекомендаций, отображения истории, пользовательского питания и тренировок, а также для улучшения стабильности приложения.',
  },
  {
    title: '4. Хранение и передача',
    text: 'Данные аккаунта и история анализов могут храниться в защищённой облачной базе данных. Для работы API используется облачная инфраструктура Vercel и Neon. Отдельные запросы к AI-функциям могут передаваться провайдеру AI только в объёме, необходимом для формирования ответа.',
  },
  {
    title: '5. Питание и тренировки',
    text: 'Добавленные вручную записи питания и пользовательские тренировки в текущей бета-версии хранятся локально на устройстве. Они могут быть удалены при очистке данных или удалении приложения.',
  },
  {
    title: '6. CSV-файлы',
    text: 'CSV-файлы используются для анализа показателей здоровья. Не загружайте файлы, содержащие сведения третьих лиц или данные, на обработку которых у вас нет разрешения.',
  },
  {
    title: '7. Безопасность',
    text: 'Мы применяем разумные технические меры защиты и не публикуем персональные данные. При этом ни один способ хранения и передачи данных не может гарантировать абсолютную безопасность.',
  },
  {
    title: '8. Права пользователя',
    text: 'Пользователь может изменять данные профиля, удалять локальные записи и прекратить использование приложения. Запросы, связанные с аккаунтом и сохранёнными данными, можно направить разработчику через раздел поддержки.',
  },
  {
    title: '9. Медицинское ограничение',
    text: 'Рекомендации Synapse AI носят информационный характер, не являются медицинским диагнозом и не заменяют консультацию квалифицированного специалиста.',
  },
  {
    title: '10. Изменения политики',
    text: 'Политика может обновляться при изменении функций приложения. Актуальная версия публикуется внутри приложения.',
  },
];

export default function PrivacyPolicyScreen() {
  const { theme } = useTheme();
  const styles = createStyles(theme);

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: 'Политика конфиденциальности',
          headerStyle: { backgroundColor: theme.background },
          headerTintColor: theme.text.primary,
        }}
      />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Политика конфиденциальности</Text>
        <Text style={styles.updated}>Обновлено: 17 июля 2026 года</Text>
        {sections.map((section) => (
          <View key={section.title} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <Text style={styles.text}>{section.text}</Text>
          </View>
        ))}
        <Text style={styles.footer}>© 2026 Synapse AI. Бета-версия.</Text>
      </ScrollView>
    </View>
  );
}

const createStyles = (theme: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background },
  content: { padding: 20, paddingBottom: 40 },
  title: { color: theme.text.primary, fontSize: 26, fontWeight: '800', marginBottom: 6 },
  updated: { color: theme.text.muted, fontSize: 13, marginBottom: 24 },
  section: { marginBottom: 20 },
  sectionTitle: { color: theme.primary2, fontSize: 17, fontWeight: '700', marginBottom: 7 },
  text: { color: theme.text.secondary, fontSize: 15, lineHeight: 23 },
  footer: { color: theme.text.muted, fontSize: 13, textAlign: 'center', marginTop: 10 },
});
