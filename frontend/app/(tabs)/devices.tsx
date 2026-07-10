import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import Background from '@/src/components/feature/Background';
import { GlassView } from '@/src/components/common/GlassView';
import { useTheme } from '@/src/themes/Context';
import { createTextStyles } from '@/src/constants/TextStyles';
import { useUserStore } from '@/src/store/userStore';
import healthApi, { NutritionMeal, NutritionPlanResponse } from '@/src/service/healthApi';

type GoalType = 'lose' | 'gain' | 'maintain';

type MacroView = {
  label: string;
  value: number;
  unit: string;
  color: string;
};

type NutritionView = {
  source: 'profile' | 'ai' | 'local';
  goalType: GoalType;
  calorieTarget: number;
  waterTarget: number;
  macros: MacroView[];
  meals: NutritionMeal[];
  advice: string;
  disclaimer: string;
};

type ProfileNumbers = {
  age: number;
  height: number;
  weight: number;
  gender: 'male' | 'female';
};

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

const toPositiveNumber = (value?: string) => {
  const parsed = Number(String(value || '').replace(',', '.'));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
};

const getGoalType = (goal?: string): GoalType => {
  const normalized = (goal || '').toLowerCase();

  if (normalized.includes('похуд') || normalized.includes('сниз') || normalized.includes('lose')) {
    return 'lose';
  }

  if (normalized.includes('масс') || normalized.includes('мыш') || normalized.includes('gain')) {
    return 'gain';
  }

  return 'maintain';
};

const getGoalTitle = (goalType: GoalType) => {
  if (goalType === 'lose') return 'мягкий дефицит';
  if (goalType === 'gain') return 'набор массы';
  return 'поддержание формы';
};

const buildMeals = (calories: number, goalType: GoalType): NutritionMeal[] => {
  if (goalType === 'lose') {
    return [
      { time: '08:30', title: 'Завтрак', description: 'Греческий йогурт, ягоды, овсянка и семена чиа', calories: Math.round(calories * 0.24), protein: 28, tag: 'Белок + клетчатка' },
      { time: '13:00', title: 'Обед', description: 'Куриная грудка, киноа, овощной салат и оливковое масло', calories: Math.round(calories * 0.34), protein: 42, tag: 'Сытный обед' },
      { time: '16:30', title: 'Перекус', description: 'Творог 5%, яблоко и горсть миндаля', calories: Math.round(calories * 0.14), protein: 22, tag: 'Без скачков сахара' },
      { time: '19:30', title: 'Ужин', description: 'Лосось, брокколи, зеленый салат и лимонная заправка', calories: Math.round(calories * 0.28), protein: 36, tag: 'Легкий вечер' },
    ];
  }

  if (goalType === 'gain') {
    return [
      { time: '08:00', title: 'Завтрак', description: 'Омлет из 3 яиц, цельнозерновой тост, авокадо и фрукты', calories: Math.round(calories * 0.27), protein: 34, tag: 'Энергия на утро' },
      { time: '12:30', title: 'Обед', description: 'Индейка, рис басмати, овощи и йогуртовый соус', calories: Math.round(calories * 0.33), protein: 46, tag: 'После тренировки' },
      { time: '16:00', title: 'Перекус', description: 'Протеиновый смузи, банан, арахисовая паста и молоко', calories: Math.round(calories * 0.18), protein: 30, tag: 'Профицит' },
      { time: '20:00', title: 'Ужин', description: 'Говядина, картофель, овощи гриль и зелень', calories: Math.round(calories * 0.22), protein: 40, tag: 'Восстановление' },
    ];
  }

  return [
    { time: '08:30', title: 'Завтрак', description: 'Овсянка, яйцо, ягоды и натуральный йогурт', calories: Math.round(calories * 0.25), protein: 26, tag: 'Баланс' },
    { time: '13:00', title: 'Обед', description: 'Курица, гречка, овощи и оливковое масло', calories: Math.round(calories * 0.35), protein: 40, tag: 'Главный прием' },
    { time: '16:30', title: 'Перекус', description: 'Фрукты, творог или йогурт и орехи', calories: Math.round(calories * 0.15), protein: 20, tag: 'Ровная энергия' },
    { time: '19:30', title: 'Ужин', description: 'Рыба, овощи, немного крупы и зелень', calories: Math.round(calories * 0.25), protein: 34, tag: 'Спокойный вечер' },
  ];
};

export default function NutritionScreen() {
  const { theme } = useTheme();
  const FONTS = createTextStyles(theme);
  const styles = createStyles(theme, FONTS);
  const { user, lastAnalysis } = useUserStore();
  const [waterGlasses, setWaterGlasses] = useState(0);
  const [generatedPlan, setGeneratedPlan] = useState<NutritionPlanResponse | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const profile = useMemo<ProfileNumbers | null>(() => {
    const age = toPositiveNumber(user?.age);
    const height = toPositiveNumber(user?.height);
    const weight = toPositiveNumber(user?.weight);

    if (!age || !height || !weight || !user?.gender) {
      return null;
    }

    return {
      age,
      height,
      weight,
      gender: user.gender,
    };
  }, [user]);

  const missingFields = useMemo(() => {
    const items: string[] = [];
    if (!toPositiveNumber(user?.age)) items.push('возраст');
    if (!toPositiveNumber(user?.height)) items.push('рост');
    if (!toPositiveNumber(user?.weight)) items.push('вес');
    if (!user?.gender) items.push('пол');
    return items;
  }, [user]);

  const estimatedNutrition = useMemo<NutritionView | null>(() => {
    if (!profile) return null;

    const goalType = getGoalType(user?.healthGoal);
    const isFemale = profile.gender === 'female';
    const baseBmr = (10 * profile.weight) + (6.25 * profile.height) - (5 * profile.age) + (isFemale ? -161 : 5);
    const stepValue = Number(lastAnalysis?.analysis?.steps?.value || 0);
    const activityFactor = stepValue >= 10000 ? 1.5 : stepValue >= 7000 ? 1.4 : 1.32;
    const maintenance = baseBmr * activityFactor;
    const calorieTarget = Math.round(clamp(
      goalType === 'lose' ? maintenance - 350 : goalType === 'gain' ? maintenance + 300 : maintenance,
      1300,
      3400,
    ));
    const protein = Math.round(profile.weight * (goalType === 'gain' ? 1.9 : 1.6));
    const fat = Math.round((calorieTarget * 0.28) / 9);
    const carbs = Math.round((calorieTarget - protein * 4 - fat * 9) / 4);

    return {
      source: 'profile',
      goalType,
      calorieTarget,
      waterTarget: Math.round(clamp(profile.weight * 0.035, 1.8, 3.5) * 10) / 10,
      macros: [
        { label: 'Белки', value: protein, unit: 'г', color: theme.status.success },
        { label: 'Жиры', value: fat, unit: 'г', color: theme.status.warning },
        { label: 'Углеводы', value: carbs, unit: 'г', color: theme.primary2 },
      ],
      meals: buildMeals(calorieTarget, goalType),
      advice: lastAnalysis
        ? 'Расчет учитывает ваш профиль и последний анализ активности.'
        : 'Расчет основан на профиле. После анализа CSV питание станет точнее.',
      disclaimer: 'Рацион носит информационный характер и не заменяет консультацию специалиста.',
    };
  }, [lastAnalysis, profile, theme.primary2, theme.status.success, theme.status.warning, user?.healthGoal]);

  const activeNutrition = useMemo<NutritionView | null>(() => {
    if (!estimatedNutrition) return null;
    if (!generatedPlan) return estimatedNutrition;

    return {
      source: generatedPlan.source,
      goalType: estimatedNutrition.goalType,
      calorieTarget: generatedPlan.calorieTarget,
      waterTarget: generatedPlan.waterTarget,
      macros: [
        { label: 'Белки', value: generatedPlan.macros.protein, unit: 'г', color: theme.status.success },
        { label: 'Жиры', value: generatedPlan.macros.fat, unit: 'г', color: theme.status.warning },
        { label: 'Углеводы', value: generatedPlan.macros.carbs, unit: 'г', color: theme.primary2 },
      ],
      meals: generatedPlan.meals,
      advice: generatedPlan.advice,
      disclaimer: generatedPlan.disclaimer,
    };
  }, [estimatedNutrition, generatedPlan, theme.primary2, theme.status.success, theme.status.warning]);

  const waterLiters = waterGlasses * 0.25;
  const waterProgress = activeNutrition ? clamp(waterLiters / activeNutrition.waterTarget, 0, 1) : 0;

  const updateWater = (delta: number) => {
    setWaterGlasses(prev => clamp(prev + delta, 0, 16));
  };

  const handleGenerateNutrition = async () => {
    if (isGenerating || !profile) return;

    setIsGenerating(true);

    try {
      const plan = await healthApi.generateNutritionPlan(
        {
          name: user?.name,
          age: profile.age,
          height: profile.height,
          weight: profile.weight,
          gender: profile.gender,
          healthGoal: user?.healthGoal || 'maintain',
        },
        lastAnalysis
      );

      setGeneratedPlan(plan);
    } catch (error: any) {
      Alert.alert('Питание', error.message || 'Не удалось сгенерировать рацион');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Background withTabs={true}>
      <View style={styles.header}>
        <View>
          <Text style={FONTS.title}>Питание</Text>
          <Text style={styles.subtitle}>Рацион на день без выдуманных данных</Text>
        </View>
        <View style={styles.headerIcon}>
          <MaterialIcons name="restaurant" size={24} color={theme.primary2} />
        </View>
      </View>

      {!activeNutrition ? (
        <GlassView variant="profile" style={styles.emptyState}>
          <View style={styles.emptyIcon}>
            <MaterialIcons name="person-search" size={28} color={theme.primary2} />
          </View>
          <Text style={styles.emptyTitle}>Нужны данные профиля</Text>
          <Text style={styles.emptyText}>
            Чтобы рассчитать калории и рацион, заполните {missingFields.join(', ')}. Пока этих данных нет, Synapse AI не будет показывать случайные ккал.
          </Text>
          <Pressable style={styles.secondaryButton} onPress={() => router.push('/(auth)/additional-info')}>
            <Text style={styles.secondaryButtonText}>Заполнить профиль</Text>
          </Pressable>
        </GlassView>
      ) : (
        <>
          <GlassView variant="profile" style={styles.hero}>
            <View style={styles.heroTop}>
              <View style={styles.heroTitleBlock}>
                <Text style={styles.eyebrow}>
                  {activeNutrition.source === 'ai' ? 'AI-рацион' : activeNutrition.source === 'local' ? 'Резервный расчет' : 'Расчет по профилю'}
                </Text>
                <Text style={styles.heroTitle}>{activeNutrition.calorieTarget} ккал</Text>
                <Text style={styles.heroSubtitle}>{getGoalTitle(activeNutrition.goalType)}</Text>
              </View>
              <View style={styles.aiBadge}>
                <Text style={styles.aiBadgeText}>{activeNutrition.source === 'profile' ? 'Профиль' : 'AI'}</Text>
              </View>
            </View>

            <Text style={styles.heroNote}>{activeNutrition.advice}</Text>
          </GlassView>

          <Pressable
            style={[styles.generateButton, isGenerating && styles.generateButtonDisabled]}
            onPress={handleGenerateNutrition}
            disabled={isGenerating}
          >
            {isGenerating ? (
              <ActivityIndicator size="small" color={theme.white} />
            ) : (
              <MaterialIcons name="auto-awesome" size={20} color={theme.white} />
            )}
            <Text style={styles.generateButtonText}>
              {isGenerating ? 'Synapse AI составляет рацион...' : 'Сгенерировать AI-рацион'}
            </Text>
          </Pressable>

          <View style={styles.macroGrid}>
            {activeNutrition.macros.map((macro) => (
              <GlassView key={macro.label} variant="card" style={styles.macroCard}>
                <View style={[styles.macroDot, { backgroundColor: macro.color }]} />
                <Text style={styles.macroValue}>{macro.value}{macro.unit}</Text>
                <Text style={styles.macroLabel}>{macro.label}</Text>
              </GlassView>
            ))}
          </View>

          <GlassView variant="card" style={styles.waterCard}>
            <View style={styles.waterHeader}>
              <View style={styles.waterTitleRow}>
                <MaterialIcons name="local-drink" size={22} color={theme.primary2} />
                <Text style={styles.sectionTitle}>Вода</Text>
              </View>
              <Text style={styles.waterValue}>{waterLiters.toFixed(1)} / {activeNutrition.waterTarget.toFixed(1)} л</Text>
            </View>

            <View style={styles.waterTrack}>
              <View style={[styles.waterFill, { width: `${waterProgress * 100}%` }]} />
            </View>

            <View style={styles.waterControls}>
              <Pressable style={styles.waterButton} onPress={() => updateWater(-1)}>
                <MaterialIcons name="remove" size={20} color={theme.text.primary} />
              </Pressable>
              <Text style={styles.waterHint}>{waterGlasses} стаканов по 250 мл</Text>
              <Pressable style={styles.waterButton} onPress={() => updateWater(1)}>
                <MaterialIcons name="add" size={20} color={theme.text.primary} />
              </Pressable>
            </View>
          </GlassView>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Меню на день</Text>
            <Text style={styles.sectionAction}>{activeNutrition.meals.length} приема</Text>
          </View>

          <View style={styles.mealList}>
            {activeNutrition.meals.map((meal) => (
              <GlassView key={`${meal.time}-${meal.title}`} variant="card" style={styles.mealCard}>
                <View style={styles.mealTime}>
                  <Text style={styles.mealTimeText}>{meal.time}</Text>
                </View>
                <View style={styles.mealBody}>
                  <View style={styles.mealTitleRow}>
                    <Text style={styles.mealTitle}>{meal.title}</Text>
                    <Text style={styles.mealCalories}>{meal.calories} ккал</Text>
                  </View>
                  <Text style={styles.mealDescription}>{meal.description}</Text>
                  <View style={styles.mealMeta}>
                    <Text style={styles.mealTag}>{meal.tag}</Text>
                    <Text style={styles.mealProtein}>{meal.protein} г белка</Text>
                  </View>
                </View>
              </GlassView>
            ))}
          </View>

          <GlassView variant="card" style={styles.note}>
            <MaterialIcons name="tips-and-updates" size={20} color={theme.status.warning} />
            <Text style={styles.noteText}>{activeNutrition.disclaimer}</Text>
          </GlassView>
        </>
      )}
    </Background>
  );
}

const createStyles = (theme: any, FONTS: any) => StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
    paddingTop: 8,
  },
  subtitle: {
    ...FONTS.textSm,
    color: theme.text.secondary,
    marginBottom: 0,
  },
  headerIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.input,
    borderWidth: 1,
    borderColor: theme.border.light,
  },
  emptyState: {
    padding: 18,
    alignItems: 'center',
  },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.input,
    borderWidth: 1,
    borderColor: theme.border.light,
    marginBottom: 14,
  },
  emptyTitle: {
    ...FONTS.cardTitle,
    color: theme.text.primary,
    fontSize: 20,
    textAlign: 'center',
    marginBottom: 8,
  },
  emptyText: {
    ...FONTS.textSm,
    color: theme.text.secondary,
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 18,
  },
  secondaryButton: {
    minHeight: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    backgroundColor: theme.primary2,
  },
  secondaryButtonText: {
    ...FONTS.text,
    color: theme.white,
    fontWeight: '800',
    marginBottom: 0,
  },
  hero: {
    padding: 16,
    marginBottom: 14,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 12,
  },
  heroTitleBlock: {
    flex: 1,
  },
  eyebrow: {
    ...FONTS.textSm,
    color: theme.primary2,
    marginBottom: 2,
  },
  heroTitle: {
    ...FONTS.cardDesc,
    color: theme.text.primary,
    fontSize: 34,
    marginBottom: 2,
  },
  heroSubtitle: {
    ...FONTS.textSm,
    color: theme.text.secondary,
    marginBottom: 0,
  },
  heroNote: {
    ...FONTS.textSm,
    color: theme.text.secondary,
    lineHeight: 18,
    marginBottom: 0,
  },
  aiBadge: {
    minWidth: 64,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
    backgroundColor: theme.primary2,
  },
  aiBadgeText: {
    color: theme.white,
    fontWeight: '800',
    fontSize: 12,
  },
  generateButton: {
    minHeight: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 10,
    backgroundColor: theme.primary2,
    marginBottom: 14,
  },
  generateButtonDisabled: {
    opacity: 0.72,
  },
  generateButtonText: {
    ...FONTS.text,
    color: theme.white,
    fontWeight: '800',
    marginBottom: 0,
  },
  macroGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  macroCard: {
    flex: 1,
    minHeight: 106,
    padding: 12,
    justifyContent: 'space-between',
  },
  macroDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginBottom: 8,
  },
  macroValue: {
    ...FONTS.cardTitle,
    color: theme.text.primary,
    fontSize: 20,
    marginBottom: 2,
  },
  macroLabel: {
    ...FONTS.textSm,
    color: theme.text.muted,
    marginBottom: 0,
  },
  waterCard: {
    padding: 14,
    marginBottom: 18,
  },
  waterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  waterTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    ...FONTS.cardTitle,
    color: theme.text.primary,
    fontSize: 18,
    marginBottom: 0,
  },
  waterValue: {
    ...FONTS.textSm,
    color: theme.primary2,
    marginBottom: 0,
    fontWeight: '700',
  },
  waterTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.inputBackground,
    overflow: 'hidden',
    marginBottom: 12,
  },
  waterFill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: theme.secondary,
  },
  waterControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  waterButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.input,
    borderWidth: 1,
    borderColor: theme.border.light,
  },
  waterHint: {
    ...FONTS.textSm,
    flex: 1,
    textAlign: 'center',
    color: theme.text.secondary,
    marginBottom: 0,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionAction: {
    ...FONTS.textSm,
    color: theme.text.muted,
    marginBottom: 0,
  },
  mealList: {
    gap: 10,
    marginBottom: 14,
  },
  mealCard: {
    flexDirection: 'row',
    gap: 12,
    padding: 12,
  },
  mealTime: {
    width: 54,
    minHeight: 54,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.input,
    borderWidth: 1,
    borderColor: theme.border.light,
  },
  mealTimeText: {
    color: theme.primary2,
    fontSize: 13,
    fontWeight: '800',
  },
  mealBody: {
    flex: 1,
  },
  mealTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 4,
  },
  mealTitle: {
    ...FONTS.cardTitle,
    flex: 1,
    color: theme.text.primary,
    fontSize: 16,
    marginBottom: 0,
  },
  mealCalories: {
    ...FONTS.textSm,
    color: theme.primary2,
    marginBottom: 0,
    fontWeight: '700',
  },
  mealDescription: {
    ...FONTS.textSm,
    color: theme.text.secondary,
    lineHeight: 18,
    marginBottom: 8,
  },
  mealMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  mealTag: {
    ...FONTS.textSm,
    color: theme.status.success,
    marginBottom: 0,
    fontWeight: '700',
  },
  mealProtein: {
    ...FONTS.textSm,
    color: theme.text.muted,
    marginBottom: 0,
  },
  note: {
    flexDirection: 'row',
    gap: 10,
    padding: 12,
    marginBottom: 8,
  },
  noteText: {
    ...FONTS.textSm,
    flex: 1,
    color: theme.text.secondary,
    lineHeight: 18,
    marginBottom: 0,
  },
});
