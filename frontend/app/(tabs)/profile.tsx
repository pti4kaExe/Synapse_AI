// app/(tabs)/profile.tsx (обновленный)
import { Text, StyleSheet, View, Pressable, Alert } from 'react-native';
import { router } from 'expo-router';
import Button from '@/src/components/common/Button';
import Background from '@/src/components/feature/Background';
import { GlassView } from '@/src/components/common/GlassView';
import SettingsItem from '@/src/components/ui/SettingItem';
import { mainSettings } from '@/src/types/SettingItem';
import { useUserStore } from '@/src/store/userStore';
import { useAvatarStore } from '@/src/store/avatarStore';
import { useWorkoutStore } from '@/src/store/workoutStore'; // Добавляем
import { useTheme } from '@/src/themes/Context';
import { createTextStyles } from '@/src/constants/TextStyles';
import Avatar from '@/src/components/ui/Avatar';
import { MaterialIcons } from '@expo/vector-icons';

export default function ProfileScreen() {
  const { user, clearUser } = useUserStore();
  const { resetAvatar } = useAvatarStore();
  const { clearWorkouts } = useWorkoutStore(); // Добавляем
  const { theme } = useTheme();
  const FONTS = createTextStyles(theme);
  const styles = createStyles(theme, FONTS);

  const handleLogout = () => {
    Alert.alert(
      'Выход из профиля',
      'Вы уверены, что хотите выйти? Все ваши данные будут удалены.',
      [
        {
          text: 'Отмена',
          style: 'cancel',
        },
        {
          text: 'Выйти',
          style: 'destructive',
          onPress: async () => {
            try {
              // Очищаем все сторы
              clearUser();        // очищаем данные пользователя
              resetAvatar();      // очищаем аватарку
              clearWorkouts();    // очищаем тренировки

              // Очищаем AsyncStorage полностью (на всякий случай)
              // await AsyncStorage.clear();

              console.log('✅ Все данные очищены');

              // Перенаправляем на логин
              router.replace('/(auth)/login');
            } catch (error) {
              console.error('Ошибка при выходе:', error);
              Alert.alert('Ошибка', 'Не удалось выполнить выход');
            }
          },
        },
      ],
      { cancelable: true }
    );
  };

  const handleEditProfile = () => {
    router.push('/(settings)/edit-profile');
  };

  const getGenderText = (gender: 'male' | 'female' | null) => {
    if (gender === 'male') return 'М';
    if (gender === 'female') return 'Ж';
    return '—';
  };

  // Проверяем, заполнен ли профиль (есть ли все необходимые данные)
  const isProfileComplete = () => {
    if (!user) return false;
    return !!(user.name && user.email && user.age && user.weight && user.height && user.gender);
  };

  // Если пользователя нет ИЛИ профиль не заполнен
  if (!user || !isProfileComplete()) {
    return (
      <Background withTabs>
        <View style={styles.emptyContainer}>
          <MaterialIcons
            name="account-circle"
            size={100}
            color={theme.text?.muted || '#999'}
          />

          <Text style={[FONTS.title, styles.emptyTitle]}>
            Профиль не заполнен
          </Text>

          <Text style={[FONTS.text, styles.emptyText]}>
            Расскажите нам немного о себе, чтобы мы могли персонализировать ваш опыт
          </Text>

          <Button
            onPress={() => router.push('/(auth)/additional-info')}
            title="Заполнить профиль"
            variant="welcome"
            style={styles.emptyButton}
          />

          <Pressable onPress={handleLogout}>
            <Text style={styles.emptyLogoutText}>
              Выйти
            </Text>
          </Pressable>
        </View>
      </Background>
    );
  }

  return (
    <Background withTabs={true}>
      <View style={styles.header}>
        <Text style={FONTS.title}>Профиль</Text>
        <Text style={FONTS.textBig}>Управляйте настройками</Text>
      </View>

      <GlassView variant='profile' style={styles.profileWallaper}>
        <View style={styles.profile}>
          <Avatar
            size="large"
            editable={true}
            showPlusIcon={true}
          />
          <View style={styles.profileDesc}>
            <Text style={FONTS.profileTitle}>{user.name || 'Пользователь'}</Text>
            <Text style={FONTS.textSm}>{user.email || 'email@example.com'}</Text>
            <Pressable onPress={handleEditProfile}>
              <Text style={FONTS.link}>Редактировать Профиль</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.achievements}>
          <View style={styles.achieve}>
            <Text style={FONTS.cardDesc}>{user.weight || '—'}</Text>
            <Text style={FONTS.textSm}>кг</Text>
          </View>
          <View style={styles.achieve}>
            <Text style={FONTS.cardDesc}>{user.height || '—'}</Text>
            <Text style={FONTS.textSm}>см</Text>
          </View>
          <View style={styles.achieve}>
            <Text style={FONTS.cardDesc}>{getGenderText(user.gender)}</Text>
            <Text style={FONTS.textSm}>пол</Text>
          </View>
        </View>
      </GlassView>

      {user.healthGoal ? (
        <GlassView variant='profile' style={styles.goalContainer}>
          <Text style={FONTS.textBig}>Моя цель</Text>
          <Text style={styles.goalText}>{user.healthGoal}</Text>
        </GlassView>
      ) : null}

      <View style={styles.list}>
        <Text style={FONTS.textBig}>НАСТРОЙКИ</Text>
        {mainSettings.map((item) => (
          <SettingsItem
            key={item.id}
            title={item.title}
            value={item.value}
            icon={item.icon}
            onPress={() => router.push(item.screen as any)}
          />
        ))}
      </View>

      <Button
        style={styles.button}
        onPress={handleLogout}
        title='Выйти'
        variant='welcome'
      />
    </Background>
  );
}

const createStyles = (theme: any, FONTS: any) => StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 400,
  },
  header: {
    marginBottom: 16,
    paddingTop: 16,
  },
  profileWallaper: {
    gap: 48,
    marginBottom: 16,
  },
  profile: {
    flexDirection: "row",
    gap: 16,
    alignItems: 'center',
  },
  profileDesc: {
    flex: 1,
  },
  achievements: {
    flexDirection: "row",
    justifyContent: "space-around",
    borderTopWidth: 1,
    borderTopColor: theme.border.accent,
    paddingVertical: 16,
  },
  achieve: {
    alignItems: "center",
  },
  list: {
    gap: 8,
    marginBottom: 24,
  },
  goalContainer: {
    padding: 16,
    marginBottom: 24,
  },
  goalText: {
    color: theme.primary2,
    fontSize: 16,
    fontFamily: 'Poppins',
    marginTop: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    minHeight: 400,
  },
  emptyTitle: {
    textAlign: 'center',
    marginTop: 20,
    marginBottom: 12,
  },
  emptyText: {
    textAlign: 'center',
    color: theme.text?.secondary,
    marginBottom: 32,
    lineHeight: 22,
  },
  emptyButton: {
    width: '100%',
    marginBottom: 20,
  },
  emptyLogoutText: {
    color: theme.status?.error || '#FF6B6B',
    fontSize: 16,
    fontFamily: 'Poppins',
    textDecorationLine: 'underline',
  },

  button: {
    marginBottom: 16,
  }
});