import Background from '@/src/components/feature/Background';
import { useTheme } from '@/src/themes/Context';
import { View, Text, StyleSheet } from 'react-native';
import { createTextStyles } from '@/src/constants/TextStyles';
import HealthDashboard from '@/src/components/feature/HealthDashboard';
import Card from '@/src/components/ui/Card';
import { cardsData } from '@/src/types/Card';
import { useUserStore } from '@/src/store/userStore';
import Avatar from '@/src/components/ui/Avatar';


export default function HomeScreen() {
  const { theme } = useTheme();
  const FONTS = createTextStyles(theme);
  const styles = createStyles(theme, FONTS);
  const { user } = useUserStore();

  const getGreeting = () => {
    const hours = new Date().getHours();
    if (hours < 12) return 'Доброе утро';
    if (hours < 18) return 'Добрый день';
    return 'Добрый вечер';
  };

  const getUserName = () => {
    if (user?.name) {
      const firstName = user.name.split(' ')[0];
      return firstName;
    }
    return 'Пользователь';
  };

  const getHealthStatus = () => {
    // Здесь можно добавить логику определения статуса на основе данных пользователя
    const statuses = ['balanced', 'active', 'energetic', 'calm'];
    return statuses[Math.floor(Math.random() * statuses.length)];
  };

  return (
    <Background withTabs={true}>
      <View style={styles.container}>
        <View style={styles.header}>
          <View>
            <Text style={FONTS.title}>{getGreeting()}, {getUserName()}</Text>
            <View style={styles.quality}>
              <Text style={FONTS.textBig}>Сегодня вы</Text>
              <View style={styles.span}>
                <Text style={FONTS.footerLink}>{getHealthStatus()}</Text>
              </View>
            </View>
          </View>
          <View>
            <Avatar
              size="medium"
              navigateToProfile={true}
            />
          </View>
        </View>

        <HealthDashboard />

        <View style={styles.list}>
          <View style={styles.statesHeader}>
            <Text style={styles.statsTitle}>Показатели здоровья</Text>
          </View>
          <View style={styles.cards}>
            {cardsData.map((item, index) => (
              <Card key={index} {...item} />
            ))}
          </View>
        </View>

      </View>
    </Background>
  );
}

const createStyles = (theme: any, FONTS: any) => StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: "space-between",
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  span: {
    backgroundColor: theme.glassBgDark,
    borderWidth: 1,
    borderColor: theme.glassBorder,
    fontStyle: 'italic',
    opacity: 0.8,
    borderRadius: 99,
    marginLeft: 8,
    height: 32,
    paddingHorizontal: 8,
    justifyContent: 'center',
  },
  quality: {
    flexDirection: "row",
    
  },
  statesHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 16,
  },
  list: {
    marginBottom: 20,
  },
  statsTitle: {
    fontSize: 18,
    color: theme.text.primary,
  },
  cards: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
    justifyContent: "space-between",
  }
});