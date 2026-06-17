// app/training/index.tsx (исправленный)
import React, { useMemo } from "react";
import { Text, View, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from '@expo/vector-icons';
import Background from "@/src/components/feature/Background";
import { TrainingCard } from "@/src/components/feature/TrainingCard";
import { DailyGoal } from "@/src/components/feature/DailyGoal";
import { CategoriesIcon } from "@/src/components/feature/CategoriesIcon";
import { popularTrainings, sportIcons } from "@/src/types/trainingData";
import { useTheme } from "@/src/themes/Context";
import { createTextStyles } from "@/src/constants/TextStyles";
import { useWorkoutStore } from "@/src/store/workoutStore";
import { GlassView } from "@/src/components/common/GlassView";
import Button from "@/src/components/common/Button";

export default function TrainingScreen() {
  const { theme } = useTheme();
  const FONTS = createTextStyles(theme);
  const styles = createStyles(theme, FONTS);
  const router = useRouter();

  const { workouts, getCompletedWorkouts, getRandomWorkouts } = useWorkoutStore();

  const completedCount = getCompletedWorkouts().length;
  const totalWorkouts = workouts.length;

  const workoutsByDifficulty = useMemo(() => {
    return {
      light: workouts.filter(w => w.difficulty === 'light').length,
      medium: workouts.filter(w => w.difficulty === 'medium').length,
      hard: workouts.filter(w => w.difficulty === 'hard').length,
    };
  }, [workouts]);

  const randomWorkouts = useMemo(() => {
    return getRandomWorkouts(3);
  }, [workouts]);

  return (
    <Background withTabs scrollable={true}>
      <View style={styles.header}>
        <Text style={FONTS.title}>Тренировки</Text>
        <Text style={FONTS.textBig}>Выберите тренировку и начните</Text>
      </View>

      {totalWorkouts > 0 && (
        <View style={styles.statsContainer}>
          <GlassView variant="card" style={styles.statCard}>
            <Text style={styles.statNumber}>{totalWorkouts}</Text>
            <Text style={styles.statLabel}>Всего</Text>
          </GlassView>
          <GlassView variant="card" style={styles.statCard}>
            <Text style={styles.statNumber}>{completedCount}</Text>
            <Text style={styles.statLabel}>Выполнено</Text>
          </GlassView>
          <GlassView variant="card" style={styles.statCard}>
            <Text style={styles.statNumber}>
              {Math.round((completedCount / totalWorkouts) * 100) || 0}%
            </Text>
            <Text style={styles.statLabel}>Прогресс</Text>
          </GlassView>
        </View>
      )}

      <View style={styles.iconsSection}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
        >
          {sportIcons.map((sport) => (
            <View key={sport.id} style={styles.iconWrapper}>
              <CategoriesIcon
                title={sport.title}
                icon={sport.icon}
                screen={sport.screen}
                color={sport.color}
              />
            </View>
          ))}
          <View style={{ width: 16 }} />
        </ScrollView>
      </View>

      <DailyGoal currentCalories={completedCount * 150} targetCalories={500} />

      {/* Секция с фильтрацией по сложности */}
      <View style={styles.difficultySection}>
        <View style={styles.sectionHeader}>
          <Text style={[FONTS.textBig, styles.sectionTitle]}>Категории</Text>
          <TouchableOpacity onPress={() => router.push('/(training)/all')}>
            <Text style={styles.seeAllText}>Все {totalWorkouts > 0 ? `(${totalWorkouts})` : ''}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.difficultyGrid}>
          <TouchableOpacity
            style={styles.difficultyCard}
            onPress={() => router.push('/(training)/light')}
          >
            <GlassView variant="card" style={[styles.difficultyItem, { borderColor: theme.status.success }]}>
              <Text style={styles.difficultyEmoji}>🌱</Text>
              <Text style={styles.difficultyName}>Легкие</Text>
              <Text style={[styles.difficultyCount, { color: theme.status.success }]}>
                {workoutsByDifficulty.light}
              </Text>
            </GlassView>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.difficultyCard}
            onPress={() => router.push('/(training)/medium')}
          >
            <GlassView variant="card" style={[styles.difficultyItem, { borderColor: theme.status.warning }]}>
              <Text style={styles.difficultyEmoji}>⭐</Text>
              <Text style={styles.difficultyName}>Средние</Text>
              <Text style={[styles.difficultyCount, { color: theme.status.warning }]}>
                {workoutsByDifficulty.medium}
              </Text>
            </GlassView>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.difficultyCard}
            onPress={() => router.push('/(training)/hard')}
          >
            <GlassView variant="card" style={[styles.difficultyItem, { borderColor: theme.status.error }]}>
              <Text style={styles.difficultyEmoji}>💪</Text>
              <Text style={styles.difficultyName}>Сложные</Text>
              <Text style={[styles.difficultyCount, { color: theme.status.error }]}>
                {workoutsByDifficulty.hard}
              </Text>
            </GlassView>
          </TouchableOpacity>
        </View>
      </View>

      {/* Секция "Вам может понравиться" (рандомные тренировки) */}
      {randomWorkouts.length > 0 && (
        <View style={styles.recommendedSection}>
          <View style={styles.sectionHeader}>
            <Text style={[FONTS.textBig, styles.sectionTitle]}>🎯 Вам может понравиться</Text>
          </View>

          {randomWorkouts.map((workout) => (
            <TrainingCard
              key={workout.id}
              title={workout.title}
              duration={workout.duration}
              calories={workout.calories ? `${workout.calories} kcal` : "~150 kcal"}
              difficulty={
                workout.difficulty === 'light' ? 'Легкий' :
                  workout.difficulty === 'medium' ? 'Средний' : 'Сложный'
              }
              icon={require("../../assets/images/Volleyball.png")}
              route={`/(training)/${workout.difficulty}`}
              completed={workout.completed}
            />
          ))}
        </View>
      )}

      {/* Сообщение, если нет тренировок */}
      {workouts.length === 0 && (
        <View style={styles.emptyWorkoutsContainer}>
          <View style={styles.emptyIconContainer}>
            <Ionicons name="barbell-outline" size={64} color={theme.primary2} />
          </View>
          <Text style={[FONTS.text, styles.emptyTitle]}>
            У вас пока нет тренировок
          </Text>
          <Text style={[FONTS.textSm, styles.emptyMessage]}>
            Пройдите анализ в AI ассистенте, чтобы получить персонализированный план тренировок
          </Text>
          <Button onPress={() => { router.push("/(tabs)/synapseAi") }} title="Перейти к анализу" variant="welcome" />
        </View>
      )}
    </Background>
  );
}

const createStyles = (theme: any, FONTS: any) => StyleSheet.create({
  header: {
    paddingBottom: 16,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  statNumber: {
    ...FONTS.cardDesc,
    fontSize: 24,
    color: theme.primary2,
  },
  statLabel: {
    ...FONTS.textSm,
    color: theme.text.muted,
    fontSize: 11,
  },
  iconsSection: {
    marginBottom: 24,
  },
  iconWrapper: {
    width: 80,
    marginRight: 8,
  },
  difficultySection: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    fontWeight: "600",
  },
  seeAllText: {
    ...FONTS.textSm,
    color: theme.primary2,
    fontSize: 14,
  },
  difficultyGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  difficultyCard: {
    flex: 1,
  },
  difficultyItem: {
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 2,
  },
  difficultyEmoji: {
    fontSize: 32,
    marginBottom: 8,
  },
  difficultyName: {
    ...FONTS.textSm,
    color: theme.text.primary,
    marginBottom: 4,
    fontSize: 13,
  },
  difficultyCount: {
    ...FONTS.cardDesc,
    fontSize: 20,
  },
  recommendedSection: {
    marginBottom: 24,
  },
  // Стили для пустого состояния
  emptyWorkoutsContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    paddingHorizontal: 32,
  },
  emptyIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: theme.inputBackground,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  emptyTitle: {
    color: theme.text.primary,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  emptyMessage: {
    color: theme.text.muted,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  analyzeButton: {
    backgroundColor: theme.primary2,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 30,
  },
  analyzeButtonText: {
    color: theme.white,
    fontSize: 16,
    fontWeight: '600',
  },
});