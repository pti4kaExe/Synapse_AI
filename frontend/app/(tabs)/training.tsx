import React, { useMemo } from "react";
import { Text, View, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from '@expo/vector-icons';
import Background from "@/src/components/feature/Background";
import { TrainingCard } from "@/src/components/feature/TrainingCard";
import { DailyGoal } from "@/src/components/feature/DailyGoal";
import { CategoriesIcon } from "@/src/components/feature/CategoriesIcon";
import { sportIcons } from "@/src/types/trainingData";
import { useTheme } from "@/src/themes/Context";
import { createTextStyles } from "@/src/constants/TextStyles";
import { useWorkoutStore, Workout } from "@/src/store/workoutStore";
import { GlassView } from "@/src/components/common/GlassView";
import Button from "@/src/components/common/Button";

type Difficulty = 'light' | 'medium' | 'hard';

const difficultyLabel: Record<Difficulty, string> = {
  light: 'Легкий',
  medium: 'Средний',
  hard: 'Сложный',
};

const goalLabel: Record<string, string> = {
  lose_weight: 'Похудение',
  gain_mass: 'Набор массы',
  maintain: 'Поддержание',
};

export default function TrainingScreen() {
  const { theme } = useTheme();
  const FONTS = createTextStyles(theme);
  const styles = createStyles(theme, FONTS);
  const router = useRouter();

  const { workouts, getCompletedWorkouts, getRecentWorkouts } = useWorkoutStore();

  const completedCount = getCompletedWorkouts().length;
  const totalWorkouts = workouts.length;
  const progress = totalWorkouts > 0 ? Math.round((completedCount / totalWorkouts) * 100) : 0;

  const workoutsByDifficulty = useMemo(() => ({
    light: workouts.filter(w => w.difficulty === 'light').length,
    medium: workouts.filter(w => w.difficulty === 'medium').length,
    hard: workouts.filter(w => w.difficulty === 'hard').length,
  }), [workouts]);

  const latestAiWorkouts = useMemo(() => getRecentWorkouts(3), [workouts]);
  const completedCalories = useMemo(
    () => getCompletedWorkouts().reduce((sum, item) => sum + (item.calories || 150), 0),
    [workouts]
  );

  const getDifficultyColor = (difficulty: Difficulty) => {
    if (difficulty === 'light') return theme.status.success;
    if (difficulty === 'medium') return theme.status.warning;
    return theme.status.error;
  };

  const renderRecommendedWorkout = (workout: Workout) => (
    <TrainingCard
      key={workout.id}
      title={workout.title}
      duration={workout.duration}
      calories={workout.calories ? `${workout.calories} ккал` : "~150 ккал"}
      difficulty={difficultyLabel[workout.difficulty]}
      icon={require("../../assets/images/Volleyball.png")}
      route={`/(training)/${workout.difficulty}`}
      completed={workout.completed}
    />
  );

  return (
    <Background withTabs scrollable={true}>
      <View style={styles.header}>
        <Text style={FONTS.title}>Тренировки</Text>
        <Text style={FONTS.textBig}>
          {totalWorkouts > 0
            ? 'Ваш AI-план готов к выполнению'
            : 'Получите персональный план в Synapse AI'}
        </Text>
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
            <Text style={styles.statNumber}>{progress}%</Text>
            <Text style={styles.statLabel}>Прогресс</Text>
          </GlassView>
        </View>
      )}

      {latestAiWorkouts.length > 0 && (
        <View style={styles.aiSection}>
          <GlassView variant="card" style={styles.aiSummary}>
            <View style={styles.aiSummaryHeader}>
              <View>
                <Text style={styles.aiEyebrow}>Synapse AI</Text>
                <Text style={styles.aiTitle}>Рекомендованный план</Text>
              </View>
              <View style={styles.aiBadge}>
                <Text style={styles.aiBadgeText}>{latestAiWorkouts.length}</Text>
              </View>
            </View>
            <Text style={styles.aiDescription}>
              Последние тренировки, созданные после анализа данных. Их можно открыть, выполнить и отметить прогресс.
            </Text>
          </GlassView>

          {latestAiWorkouts.map(renderRecommendedWorkout)}
        </View>
      )}

      <View style={styles.iconsSection}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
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

      <DailyGoal currentCalories={completedCalories} targetCalories={500} />

      {totalWorkouts > 0 && (
        <View style={styles.difficultySection}>
          <View style={styles.sectionHeader}>
            <Text style={[FONTS.textBig, styles.sectionTitle]}>Сложность</Text>
            <TouchableOpacity onPress={() => router.push('/(training)/all')}>
              <Text style={styles.seeAllText}>Все ({totalWorkouts})</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.difficultyGrid}>
            {(['light', 'medium', 'hard'] as Difficulty[]).map((difficulty) => (
              <TouchableOpacity
                key={difficulty}
                style={styles.difficultyCard}
                onPress={() => router.push(`/(training)/${difficulty}`)}
              >
                <GlassView
                  variant="card"
                  style={[styles.difficultyItem, { borderColor: getDifficultyColor(difficulty) }]}
                >
                  <Text style={styles.difficultyEmoji}>
                    {difficulty === 'light' ? '○' : difficulty === 'medium' ? '◐' : '●'}
                  </Text>
                  <Text style={styles.difficultyName}>{difficultyLabel[difficulty]}</Text>
                  <Text style={[styles.difficultyCount, { color: getDifficultyColor(difficulty) }]}>
                    {workoutsByDifficulty[difficulty]}
                  </Text>
                </GlassView>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {workouts.length === 0 && (
        <View style={styles.emptyWorkoutsContainer}>
          <View style={styles.emptyIconContainer}>
            <Ionicons name="barbell-outline" size={64} color={theme.primary2} />
          </View>
          <Text style={[FONTS.text, styles.emptyTitle]}>
            Пока нет тренировок
          </Text>
          <Text style={[FONTS.textSm, styles.emptyMessage]}>
            Пройдите анализ в Synapse AI, выберите цель, и приложение сохранит персональный план здесь.
          </Text>
          <Button
            onPress={() => router.push("/(tabs)/synapseAi")}
            title="Перейти к анализу"
            variant="welcome"
          />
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
    marginBottom: 16,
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
  aiSection: {
    marginBottom: 20,
  },
  aiSummary: {
    padding: 16,
    borderRadius: 16,
    marginBottom: 10,
    borderColor: theme.border.accent,
  },
  aiSummaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  aiEyebrow: {
    ...FONTS.textSm,
    color: theme.primary2,
    fontSize: 12,
    marginBottom: 2,
  },
  aiTitle: {
    ...FONTS.cardTitle,
    color: theme.text.primary,
    fontSize: 18,
  },
  aiBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.input,
    borderWidth: 1,
    borderColor: theme.primary2,
  },
  aiBadgeText: {
    color: theme.primary2,
    fontWeight: '700',
  },
  aiDescription: {
    ...FONTS.textSm,
    color: theme.text.secondary,
    lineHeight: 18,
    marginBottom: 0,
  },
  iconsSection: {
    marginBottom: 20,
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
    fontSize: 26,
    marginBottom: 8,
    color: theme.text.primary,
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
});
