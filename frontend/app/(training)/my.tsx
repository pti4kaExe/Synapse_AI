import React, { useMemo, useState } from 'react';
import { Alert, Linking, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Background from '@/src/components/feature/Background';
import { GlassView } from '@/src/components/common/GlassView';
import { useTheme } from '@/src/themes/Context';
import { createTextStyles } from '@/src/constants/TextStyles';
import { useWorkoutStore, Workout } from '@/src/store/workoutStore';

type Difficulty = 'light' | 'medium' | 'hard';
const labels: Record<Difficulty, string> = { light: 'Лёгкая', medium: 'Средняя', hard: 'Сложная' };
const emptyDraft = { title: '', duration: '', calories: '', difficulty: 'medium' as Difficulty, exercises: '', description: '' };

export default function MyWorkoutsScreen() {
  const { theme } = useTheme();
  const FONTS = createTextStyles(theme);
  const styles = createStyles(theme, FONTS);
  const { workouts, addWorkout, updateWorkout, removeWorkout, toggleCompleted, togglePlannedForToday } = useWorkoutStore();
  const customWorkouts = useMemo(() => workouts.filter(item => item.source === 'custom'), [workouts]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState(emptyDraft);

  const difficultyColor = (value: Difficulty) => value === 'light' ? theme.status.success : value === 'medium' ? theme.status.warning : theme.status.error;

  const openEditor = (workout?: Workout) => {
    if (workout) {
      setEditingId(workout.id);
      setDraft({
        title: workout.title,
        duration: workout.duration.replace(/[^0-9]/g, ''),
        calories: workout.calories ? String(workout.calories) : '',
        difficulty: workout.difficulty,
        exercises: workout.exercises.map(item => item.name).join('\n'),
        description: workout.description,
      });
    } else {
      setEditingId(null);
      setDraft(emptyDraft);
    }
    setModalVisible(true);
  };

  const save = () => {
    const exercises = draft.exercises.split(/\n|,/).map(item => item.trim()).filter(Boolean);
    const duration = Number(draft.duration);
    if (!draft.title.trim() || duration <= 0 || exercises.length === 0) {
      Alert.alert('Тренировка', 'Введите название, длительность и хотя бы одно упражнение.');
      return;
    }
    const values: Partial<Workout> = {
      title: draft.title.trim(),
      description: draft.description.trim() || 'Пользовательская тренировка',
      duration: `${Math.round(duration)} мин`,
      calories: Math.max(0, Number(draft.calories) || 0) || undefined,
      difficulty: draft.difficulty,
      exercises: exercises.map(name => ({ name, description: '' })),
    };
    if (editingId) updateWorkout(editingId, values);
    else addWorkout({
      id: `custom-${Date.now()}`, userId: 'local-user', title: values.title!, description: values.description!,
      duration: values.duration!, difficulty: values.difficulty!, category: 'custom', goal: 'custom',
      exercises: values.exercises!, dateRecommended: new Date().toISOString(), completed: false,
      calories: values.calories, source: 'custom', plannedForToday: false,
    });
    setModalVisible(false);
  };

  const confirmDelete = (workout: Workout) => Alert.alert('Удалить тренировку?', workout.title, [
    { text: 'Отмена', style: 'cancel' },
    { text: 'Удалить', style: 'destructive', onPress: () => removeWorkout(workout.id) },
  ]);

  return (
    <Background>
      <View style={styles.header}>
        <Pressable style={styles.iconButton} onPress={() => router.back()}><Ionicons name="arrow-back" size={23} color={theme.text.primary} /></Pressable>
        <View style={styles.headerText}><Text style={styles.title}>Мои тренировки</Text><Text style={styles.subtitle}>Создавайте и добавляйте в план на сегодня</Text></View>
        <Pressable style={styles.addButton} onPress={() => openEditor()}><Ionicons name="add" size={25} color={theme.white} /></Pressable>
      </View>

      {customWorkouts.length === 0 ? (
        <GlassView variant="profile" style={styles.empty}>
          <Ionicons name="barbell-outline" size={54} color={theme.primary2} />
          <Text style={styles.emptyTitle}>Здесь будут ваши тренировки</Text>
          <Text style={styles.emptyText}>Создайте тренировку вручную или добавьте её из ссылки через AI-чат.</Text>
          <Pressable style={styles.primaryButton} onPress={() => openEditor()}><Text style={styles.primaryButtonText}>Создать тренировку</Text></Pressable>
        </GlassView>
      ) : customWorkouts.map(workout => (
        <GlassView key={workout.id} variant="card" style={styles.card}>
          <View style={styles.cardTop}>
            <View style={styles.workoutIcon}><Ionicons name="barbell-outline" size={22} color={theme.primary2} /></View>
            <Pressable style={styles.cardInfo} onPress={() => openEditor(workout)}>
              <Text style={styles.cardTitle}>{workout.title}</Text>
              <Text style={styles.cardMeta}>{workout.duration} · {workout.exercises.length} упр. · {labels[workout.difficulty]}</Text>
            </Pressable>
            {workout.externalUrl && <Pressable style={styles.smallButton} onPress={() => Linking.openURL(workout.externalUrl!)}><Ionicons name="play" size={18} color={theme.primary2} /></Pressable>}
            <Pressable style={styles.smallButton} onPress={() => confirmDelete(workout)}><Ionicons name="trash-outline" size={19} color={theme.status.error} /></Pressable>
          </View>
          <View style={styles.actions}>
            <Pressable style={[styles.planButton, workout.plannedForToday && styles.planButtonActive]} onPress={() => togglePlannedForToday(workout.id)}>
              <Ionicons name={workout.plannedForToday ? 'calendar' : 'calendar-outline'} size={18} color={workout.plannedForToday ? theme.white : theme.primary2} />
              <Text style={[styles.planButtonText, workout.plannedForToday && styles.activeText]}>{workout.plannedForToday ? 'В плане сегодня' : 'Добавить на сегодня'}</Text>
            </Pressable>
            <Pressable style={[styles.doneButton, workout.completed && styles.doneButtonActive]} onPress={() => toggleCompleted(workout.id)}>
              <Ionicons name={workout.completed ? 'checkmark-circle' : 'checkmark-circle-outline'} size={18} color={workout.completed ? theme.white : theme.status.success} />
              <Text style={[styles.doneButtonText, workout.completed && styles.activeText]}>{workout.completed ? 'Выполнено' : 'Выполнить'}</Text>
            </Pressable>
          </View>
        </GlassView>
      ))}

      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <View style={styles.backdrop}><View style={[styles.modal, { backgroundColor: theme.surface }]}><ScrollView keyboardShouldPersistTaps="handled">
          <View style={styles.modalHeader}><Text style={styles.modalTitle}>{editingId ? 'Изменить тренировку' : 'Новая тренировка'}</Text><Pressable onPress={() => setModalVisible(false)}><Ionicons name="close" size={26} color={theme.text.primary} /></Pressable></View>
          <Text style={styles.label}>Название</Text><TextInput style={styles.input} value={draft.title} onChangeText={title => setDraft({ ...draft, title })} placeholder="Тренировка дома" placeholderTextColor={theme.placeholder} />
          <View style={styles.inline}><View style={styles.half}><Text style={styles.label}>Минуты</Text><TextInput style={styles.input} value={draft.duration} onChangeText={duration => setDraft({ ...draft, duration })} keyboardType="number-pad" placeholder="30" placeholderTextColor={theme.placeholder} /></View><View style={styles.half}><Text style={styles.label}>Ккал</Text><TextInput style={styles.input} value={draft.calories} onChangeText={calories => setDraft({ ...draft, calories })} keyboardType="number-pad" placeholder="Необязательно" placeholderTextColor={theme.placeholder} /></View></View>
          <Text style={styles.label}>Сложность</Text><View style={styles.difficulties}>{(['light','medium','hard'] as Difficulty[]).map(value => <Pressable key={value} style={[styles.chip, draft.difficulty === value && { backgroundColor: difficultyColor(value), borderColor: difficultyColor(value) }]} onPress={() => setDraft({ ...draft, difficulty: value })}><Text style={[styles.chipText, draft.difficulty === value && styles.activeText]}>{labels[value]}</Text></Pressable>)}</View>
          <Text style={styles.label}>Упражнения</Text><TextInput style={[styles.input, styles.exercises]} value={draft.exercises} onChangeText={exercises => setDraft({ ...draft, exercises })} placeholder={'Каждое с новой строки\nПриседания\nПланка'} placeholderTextColor={theme.placeholder} multiline textAlignVertical="top" />
          <Text style={styles.label}>Описание</Text><TextInput style={[styles.input, styles.description]} value={draft.description} onChangeText={description => setDraft({ ...draft, description })} placeholder="Заметка" placeholderTextColor={theme.placeholder} multiline />
          <Pressable style={styles.saveButton} onPress={save}><Text style={styles.saveText}>Сохранить</Text></Pressable>
        </ScrollView></View></View>
      </Modal>
    </Background>
  );
}

const createStyles = (theme: any, FONTS: any) => StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20 },
  headerText: { flex: 1 }, title: { ...FONTS.title, color: theme.text.primary, fontSize: 27, marginBottom: 2 }, subtitle: { ...FONTS.textSm, color: theme.text.muted, marginBottom: 0 },
  iconButton: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.surfaceElevated },
  addButton: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.primary2 },
  empty: { alignItems: 'center', padding: 24 }, emptyTitle: { color: theme.text.primary, fontSize: 19, fontWeight: '800', marginTop: 14, marginBottom: 7 }, emptyText: { color: theme.text.muted, textAlign: 'center', lineHeight: 19, marginBottom: 18 },
  primaryButton: { minHeight: 48, borderRadius: 15, alignItems: 'center', justifyContent: 'center', alignSelf: 'stretch', backgroundColor: theme.primary2 }, primaryButtonText: { color: theme.white, fontWeight: '800' },
  card: { padding: 13, marginBottom: 11 }, cardTop: { flexDirection: 'row', alignItems: 'center', gap: 9 }, workoutIcon: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.surfaceElevated }, cardInfo: { flex: 1 }, cardTitle: { color: theme.text.primary, fontSize: 16, fontWeight: '800', marginBottom: 3 }, cardMeta: { color: theme.text.muted, fontSize: 12 }, smallButton: { width: 35, height: 35, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.surfaceElevated },
  actions: { flexDirection: 'row', gap: 8, marginTop: 12 }, planButton: { flex: 1.35, minHeight: 42, borderRadius: 13, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderWidth: 1, borderColor: theme.primary2 }, planButtonActive: { backgroundColor: theme.primary2 }, planButtonText: { color: theme.primary2, fontWeight: '800', fontSize: 12 }, doneButton: { flex: 1, minHeight: 42, borderRadius: 13, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, borderWidth: 1, borderColor: theme.status.success }, doneButtonActive: { backgroundColor: theme.status.success }, doneButtonText: { color: theme.status.success, fontWeight: '800', fontSize: 12 }, activeText: { color: theme.white },
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(3,8,20,0.82)' }, modal: { maxHeight: '92%', borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, borderWidth: 1, borderColor: theme.border.accent }, modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginHorizontal: -20, marginTop: -20, marginBottom: 20, padding: 20, backgroundColor: theme.surfaceElevated }, modalTitle: { color: theme.text.primary, fontSize: 21, fontWeight: '800' }, label: { color: theme.text.secondary, fontSize: 13, fontWeight: '700', marginBottom: 6 }, input: { minHeight: 50, borderRadius: 14, borderWidth: 1, borderColor: theme.border.accent, backgroundColor: theme.surfaceElevated, color: theme.text.primary, paddingHorizontal: 14, marginBottom: 14, fontSize: 15 }, inline: { flexDirection: 'row', gap: 10 }, half: { flex: 1 }, difficulties: { flexDirection: 'row', gap: 8, marginBottom: 14 }, chip: { flex: 1, minHeight: 44, borderRadius: 13, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: theme.border.accent, backgroundColor: theme.surfaceElevated }, chipText: { color: theme.text.secondary, fontWeight: '700', fontSize: 13 }, exercises: { minHeight: 125, paddingTop: 13 }, description: { minHeight: 75, paddingTop: 13 }, saveButton: { minHeight: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.primary2, marginBottom: 16 }, saveText: { color: theme.white, fontSize: 16, fontWeight: '800' },
});
