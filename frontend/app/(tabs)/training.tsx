import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Background from '@/src/components/feature/Background';
import { DailyGoal } from '@/src/components/feature/DailyGoal';
import { GlassView } from '@/src/components/common/GlassView';
import { useTheme } from '@/src/themes/Context';
import { createTextStyles } from '@/src/constants/TextStyles';
import { useWorkoutStore, Workout } from '@/src/store/workoutStore';

type Difficulty = 'light' | 'medium' | 'hard';
const difficultyLabel: Record<Difficulty, string> = { light: 'Лёгкий', medium: 'Средний', hard: 'Сложный' };

export default function TrainingScreen() {
  const { theme } = useTheme();
  const FONTS = createTextStyles(theme);
  const styles = createStyles(theme, FONTS);
  const { workouts, toggleCompleted } = useWorkoutStore();

  const aiPlan = useMemo(() => workouts.filter(item => item.source !== 'custom').slice(0, 3), [workouts]);
  const selectedCustom = useMemo(() => workouts.filter(item => item.source === 'custom' && item.plannedForToday), [workouts]);
  const todayPlan = useMemo(() => [...aiPlan, ...selectedCustom], [aiPlan, selectedCustom]);
  const completedCalories = todayPlan.filter(item => item.completed).reduce((sum, item) => sum + (item.calories || 150), 0);
  const counts = useMemo(() => ({
    light: workouts.filter(item => item.difficulty === 'light').length,
    medium: workouts.filter(item => item.difficulty === 'medium').length,
    hard: workouts.filter(item => item.difficulty === 'hard').length,
  }), [workouts]);

  const difficultyColor = (value: Difficulty) => value === 'light' ? theme.status.success : value === 'medium' ? theme.status.warning : theme.status.error;

  const renderPlanWorkout = (workout: Workout) => (
    <GlassView key={workout.id} variant="card" style={[styles.planCard, workout.completed ? styles.completedCard : null]}>
      <Pressable style={styles.planInfo} onPress={() => workout.source === 'custom' ? router.push('/(training)/my' as any) : router.push(`/(training)/${workout.difficulty}`)}>
        <View style={styles.planIcon}><Ionicons name={workout.source === 'custom' ? 'person-outline' : 'sparkles-outline'} size={22} color={theme.primary2} /></View>
        <View style={styles.planBody}>
          <View style={styles.planTitleRow}>
            <Text style={styles.planTitle}>{workout.title}</Text>
            <Text style={styles.sourceBadge}>{workout.source === 'custom' ? 'Моя' : 'AI'}</Text>
          </View>
          <Text style={styles.planMeta}>{workout.duration} · {workout.calories || 150} ккал · {difficultyLabel[workout.difficulty]}</Text>
        </View>
      </Pressable>
      <Pressable style={[styles.checkButton, workout.completed && styles.checkButtonDone]} onPress={() => toggleCompleted(workout.id)}>
        <Ionicons name={workout.completed ? 'checkmark' : 'checkmark-outline'} size={20} color={workout.completed ? theme.white : theme.status.success} />
      </Pressable>
    </GlassView>
  );

  return (
    <Background withTabs>
      <View style={styles.header}>
        <Text style={FONTS.title}>Тренировки</Text>
        <Text style={styles.subtitle}>Ваш план активности и прогресс</Text>
      </View>

      <Pressable style={styles.createOwnButton} onPress={() => router.push('/(training)/my' as any)}>
        <View style={styles.createIcon}><Ionicons name="add" size={24} color={theme.white} /></View>
        <View style={styles.createTextBlock}>
          <Text style={styles.createTitle}>Создать свою тренировку</Text>
          <Text style={styles.createSubtitle}>Открыть раздел «Мои тренировки»</Text>
        </View>
        <Ionicons name="chevron-forward" size={22} color={theme.white} />
      </Pressable>

      <DailyGoal currentCalories={completedCalories} targetCalories={500} />

      <View style={styles.sectionHeader}>
        <View><Text style={styles.sectionTitle}>План на сегодня</Text><Text style={styles.sectionSubtitle}>{todayPlan.length} тренировок</Text></View>
      </View>

      {todayPlan.length > 0 ? (
        <View style={styles.planList}>{todayPlan.map(renderPlanWorkout)}</View>
      ) : (
        <GlassView variant="card" style={styles.emptyPlan}>
          <Ionicons name="calendar-outline" size={34} color={theme.primary2} />
          <Text style={styles.emptyTitle}>План пока пуст</Text>
          <Text style={styles.emptyText}>Получите AI-план после анализа или добавьте тренировку из своих.</Text>
        </GlassView>
      )}

      <Pressable style={styles.addFromMineButton} onPress={() => router.push('/(training)/my' as any)}>
        <Ionicons name="add-circle-outline" size={21} color={theme.primary2} />
        <Text style={styles.addFromMineText}>Добавить из моих тренировок</Text>
      </Pressable>

      {aiPlan.length === 0 && (
        <Pressable style={styles.aiButton} onPress={() => router.push('/(tabs)/synapseAi')}>
          <Ionicons name="sparkles-outline" size={20} color={theme.white} />
          <Text style={styles.aiButtonText}>Получить план от Synapse AI</Text>
        </Pressable>
      )}

      <View style={styles.difficultySection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Сложность</Text>
          <TouchableOpacity onPress={() => router.push('/(training)/all')}><Text style={styles.allText}>Все ({workouts.length})</Text></TouchableOpacity>
        </View>
        <View style={styles.difficultyGrid}>
          {(['light', 'medium', 'hard'] as Difficulty[]).map(value => (
            <TouchableOpacity key={value} style={styles.difficultyWrapper} onPress={() => router.push(`/(training)/${value}`)}>
              <GlassView variant="card" style={[styles.difficultyCard, { borderColor: difficultyColor(value) }]}>
                <Text style={[styles.difficultySymbol, { color: difficultyColor(value) }]}>{value === 'light' ? '○' : value === 'medium' ? '◐' : '●'}</Text>
                <Text style={styles.difficultyName}>{difficultyLabel[value]}</Text>
                <Text style={[styles.difficultyCount, { color: difficultyColor(value) }]}>{counts[value]}</Text>
              </GlassView>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </Background>
  );
}

const createStyles = (theme: any, FONTS: any) => StyleSheet.create({
  header: { marginBottom: 16 }, subtitle: { ...FONTS.textBig, color: theme.text.secondary, marginBottom: 0 },
  createOwnButton: { minHeight: 72, borderRadius: 18, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, backgroundColor: theme.primary2 },
  createIcon: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.18)' }, createTextBlock: { flex: 1 }, createTitle: { color: theme.white, fontSize: 16, fontWeight: '800', marginBottom: 3 }, createSubtitle: { color: 'rgba(255,255,255,0.78)', fontSize: 12 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 11 }, sectionTitle: { ...FONTS.cardTitle, color: theme.text.primary, fontSize: 20, marginBottom: 1 }, sectionSubtitle: { color: theme.text.muted, fontSize: 12 },
  planList: { gap: 9, marginBottom: 11 }, planCard: { flexDirection: 'row', alignItems: 'center', padding: 12 }, completedCard: { borderColor: theme.status.success, opacity: 0.82 }, planInfo: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 11 }, planIcon: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.surfaceElevated }, planBody: { flex: 1 }, planTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 7 }, planTitle: { flex: 1, color: theme.text.primary, fontSize: 15, fontWeight: '800' }, sourceBadge: { color: theme.primary2, fontSize: 10, fontWeight: '800', paddingHorizontal: 7, paddingVertical: 3, borderRadius: 8, backgroundColor: theme.surfaceHigh }, planMeta: { color: theme.text.muted, fontSize: 12, marginTop: 4 }, checkButton: { width: 37, height: 37, borderRadius: 19, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: theme.status.success, marginLeft: 9 }, checkButtonDone: { backgroundColor: theme.status.success },
  emptyPlan: { alignItems: 'center', padding: 20, marginBottom: 11 }, emptyTitle: { color: theme.text.primary, fontSize: 17, fontWeight: '800', marginTop: 9, marginBottom: 5 }, emptyText: { color: theme.text.muted, textAlign: 'center', lineHeight: 18 },
  addFromMineButton: { minHeight: 48, borderRadius: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderWidth: 1, borderColor: theme.primary2, backgroundColor: theme.surfaceElevated, marginBottom: 12 }, addFromMineText: { color: theme.primary2, fontWeight: '800' },
  aiButton: { minHeight: 48, borderRadius: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: theme.primary2, marginBottom: 18 }, aiButtonText: { color: theme.white, fontWeight: '800' },
  difficultySection: { marginTop: 10, marginBottom: 24 }, allText: { color: theme.primary2, fontSize: 14, fontWeight: '700' }, difficultyGrid: { flexDirection: 'row', gap: 10 }, difficultyWrapper: { flex: 1 }, difficultyCard: { alignItems: 'center', padding: 14, borderWidth: 2 }, difficultySymbol: { fontSize: 25, marginBottom: 7 }, difficultyName: { color: theme.text.primary, fontSize: 12, fontWeight: '700', marginBottom: 3 }, difficultyCount: { fontSize: 20, fontWeight: '800' },
});
