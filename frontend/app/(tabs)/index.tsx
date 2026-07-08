import Background from '@/src/components/feature/Background';
import { useTheme } from '@/src/themes/Context';
import { View, Text, StyleSheet } from 'react-native';
import { createTextStyles } from '@/src/constants/TextStyles';
import HealthDashboard from '@/src/components/feature/HealthDashboard';
import Card from '@/src/components/ui/Card';
import { useUserStore } from '@/src/store/userStore';
import Avatar from '@/src/components/ui/Avatar';
import { Droplets, Flame, Footprints, Heart, Moon, Weight } from 'lucide-react-native';

export default function HomeScreen() {
  const { theme } = useTheme();
  const FONTS = createTextStyles(theme);
  const styles = createStyles(theme, FONTS);
  const { user, lastAnalysis } = useUserStore();

  const getGreeting = () => {
    const hours = new Date().getHours();
    if (hours < 12) return 'Доброе утро';
    if (hours < 18) return 'Добрый день';
    return 'Добрый вечер';
  };

  const getUserName = () => {
    if (user?.name) {
      return user.name.split(' ')[0];
    }
    return 'Пользователь';
  };

  const getHealthStatus = () => {
    if (!lastAnalysis) return 'ожидаем данные';
    if (lastAnalysis.healthScore >= 80) return 'отлично';
    if (lastAnalysis.healthScore >= 60) return 'стабильно';
    if (lastAnalysis.healthScore >= 40) return 'есть зоны роста';
    return 'нужно внимание';
  };

  const formatNumber = (value?: number, digits = 0) => {
    if (!value || Number.isNaN(value)) return '—';
    return value.toFixed(digits);
  };

  const cardsData = [
    {
      image: Footprints,
      title: 'Шаги',
      desc: formatNumber(lastAnalysis?.analysis?.steps?.value),
      color: '#4d9fff',
      unit: '',
      screen: '/(stats)/steps',
    },
    {
      image: Heart,
      title: 'Пульс',
      desc: formatNumber(lastAnalysis?.analysis?.heart_rate?.value),
      color: '#ff6b8a',
      unit: 'bpm',
      screen: '/(stats)/heart-rate',
    },
    {
      image: Moon,
      title: 'Сон',
      desc: formatNumber(lastAnalysis?.analysis?.sleep?.value, 1),
      color: '#7fb8ff',
      unit: 'ч',
      screen: '/(stats)/sleep',
    },
    {
      image: Weight,
      title: 'Вес',
      desc: user?.weight || '—',
      color: '#b3d9ff',
      unit: 'кг',
      screen: '/(stats)/weight',
    },
    {
      image: Flame,
      title: 'Калории',
      desc: formatNumber(lastAnalysis?.analysis?.calories?.value),
      color: '#ffa500',
      unit: 'ккал',
      screen: '/(stats)/calories',
    },
    {
      image: Droplets,
      title: 'Health Score',
      desc: lastAnalysis ? String(lastAnalysis.healthScore) : '—',
      color: '#00d4ff',
      unit: '/100',
      screen: '/(stats)/water',
    },
  ];

  return (
    <Background withTabs={true}>
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerTextBlock}>
            <Text style={FONTS.title}>{getGreeting()}, {getUserName()}</Text>
            <View style={styles.quality}>
              <Text style={FONTS.textBig}>Сегодня вы</Text>
              <View style={styles.span}>
                <Text style={FONTS.footerLink}>{getHealthStatus()}</Text>
              </View>
            </View>
          </View>
          <Avatar
            size="medium"
            navigateToProfile={true}
          />
        </View>

        <HealthDashboard />

        <View style={styles.list}>
          <View style={styles.statesHeader}>
            <Text style={styles.statsTitle}>Показатели здоровья</Text>
          </View>
          <View style={styles.cards}>
            {cardsData.map((item) => (
              <Card key={item.title} {...item} />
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
    gap: 12,
  },
  headerTextBlock: {
    flex: 1,
  },
  span: {
    backgroundColor: theme.glassBgDark,
    borderWidth: 1,
    borderColor: theme.glassBorder,
    opacity: 0.8,
    borderRadius: 99,
    marginLeft: 8,
    minHeight: 32,
    paddingHorizontal: 10,
    justifyContent: 'center',
  },
  quality: {
    flexDirection: "row",
    alignItems: 'center',
    flexWrap: 'wrap',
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
