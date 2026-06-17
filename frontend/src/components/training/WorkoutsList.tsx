// src/components/training/WorkoutsList.tsx
import React, { useMemo, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Modal,
    SafeAreaView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Background from '@/src/components/feature/Background';
import { GlassView } from '@/src/components/common/GlassView';
import { useTheme } from '@/src/themes/Context';
import { createTextStyles } from '@/src/constants/TextStyles';
import { useWorkoutStore, Workout } from '@/src/store/workoutStore';

interface WorkoutsListProps {
    difficulty: 'light' | 'medium' | 'hard';
    title: string;
}

const WorkoutsList: React.FC<WorkoutsListProps> = ({ difficulty, title }) => {
    const { theme } = useTheme();
    const FONTS = createTextStyles(theme);
    const styles = createStyles(theme, FONTS);
    const router = useRouter();

    const [selectedWorkout, setSelectedWorkout] = useState<Workout | null>(null);
    const [modalVisible, setModalVisible] = useState(false);

    const { workouts, markAsCompleted } = useWorkoutStore();

    // Фильтруем по сложности
    const filteredWorkouts = useMemo(() => {
        return workouts
            .filter(w => w.difficulty === difficulty)
            .sort((a, b) =>
                new Date(b.dateRecommended).getTime() - new Date(a.dateRecommended).getTime()
            );
    }, [workouts, difficulty]);

    const handleWorkoutPress = (workout: Workout) => {
        setSelectedWorkout(workout);
        setModalVisible(true);
    };

    const handleCompleteWorkout = () => {
        if (selectedWorkout) {
            markAsCompleted(selectedWorkout.id);
            setModalVisible(false);
        }
    };

    const getDifficultyColor = (diff: string) => {
        switch (diff) {
            case 'light': return theme.status.success;
            case 'medium': return theme.status.warning;
            case 'hard': return theme.status.error;
            default: return theme.text.muted;
        }
    };

    const getCategoryIcon = (category: string) => {
        switch (category) {
            case 'strength': return '💪';
            case 'cardio': return '🏃';
            case 'full_body': return '🤸';
            case 'yoga': return '🧘';
            default: return '🏋️';
        }
    };

    const renderWorkoutCard = ({ item }: { item: Workout }) => (
        <TouchableOpacity onPress={() => handleWorkoutPress(item)} activeOpacity={0.7}>
            <GlassView variant="card" style={styles.card}>
                <View style={styles.cardHeader}>
                    <View style={styles.titleContainer}>
                        <Text style={styles.workoutIcon}>{getCategoryIcon(item.category)}</Text>
                        <View style={styles.titleWrapper}>
                            <Text style={[FONTS.cardTitle, styles.cardTitle]} numberOfLines={1}>
                                {item.title}
                            </Text>
                            <Text style={[FONTS.textSm, styles.goalText]}>
                                🎯 {item.goal === 'lose_weight' ? 'Похудение' :
                                    item.goal === 'gain_mass' ? 'Набор массы' : 'Поддержание'}
                            </Text>
                        </View>
                    </View>
                    {item.completed && (
                        <View style={styles.completedBadge}>
                            <Ionicons name="checkmark-circle" size={28} color={theme.status.success} />
                        </View>
                    )}
                </View>

                <Text style={[FONTS.textSm, styles.description]} numberOfLines={2}>
                    {item.description}
                </Text>

                <View style={styles.metaRow}>
                    <View style={styles.metaItem}>
                        <Ionicons name="time-outline" size={16} color={theme.text.muted} />
                        <Text style={[FONTS.textSm, styles.metaText]}>
                            {item.duration}
                        </Text>
                    </View>

                    <View style={styles.metaItem}>
                        <Ionicons name="barbell-outline" size={16} color={theme.text.muted} />
                        <Text style={[FONTS.textSm, styles.metaText]}>
                            {item.exercises.length} {getWordEnding(item.exercises.length, ['упражнение', 'упражнения', 'упражнений'])}
                        </Text>
                    </View>

                    {item.calories && (
                        <View style={styles.metaItem}>
                            <Ionicons name="flame-outline" size={16} color={theme.text.muted} />
                            <Text style={[FONTS.textSm, styles.metaText]}>
                                {item.calories} ккал
                            </Text>
                        </View>
                    )}
                </View>

                {item.completed && item.dateCompleted && (
                    <Text style={[FONTS.textSm, styles.completedDate]}>
                        ✓ Выполнено {new Date(item.dateCompleted).toLocaleDateString('ru-RU')}
                    </Text>
                )}
            </GlassView>
        </TouchableOpacity>
    );

    const getWordEnding = (num: number, words: [string, string, string]) => {
        const cases = [2, 0, 1, 1, 1, 2];
        return words[
            num % 100 > 4 && num % 100 < 20 ? 2 : cases[Math.min(num % 10, 5)]
        ];
    };

    return (
        <Background scrollable={false} noPadding>
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                        <Ionicons name="arrow-back" size={24} color={theme.text.primary} />
                    </TouchableOpacity>
                    <Text style={[FONTS.secondTitle, styles.headerTitle]}>
                        {title}
                    </Text>
                    <View style={{ width: 40 }} />
                </View>

                {filteredWorkouts.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <View style={styles.emptyIconContainer}>
                            <Ionicons name="fitness-outline" size={64} color={theme.primary2} />
                        </View>
                        <Text style={[FONTS.text, styles.emptyText]}>
                            У вас пока нет {difficulty === 'light' ? 'легких' :
                                difficulty === 'medium' ? 'средних' : 'сложных'} тренировок
                        </Text>
                        <Text style={[FONTS.textSm, styles.emptySubtext]}>
                            Пройдите анализ в AI ассистенте, чтобы получить персональный план тренировок
                        </Text>
                    </View>
                ) : (
                    <FlatList
                        data={filteredWorkouts}
                        renderItem={renderWorkoutCard}
                        keyExtractor={item => item.id}
                        contentContainerStyle={styles.list}
                        showsVerticalScrollIndicator={false}
                    />
                )}

                {/* Модальное окно с деталями */}
                <Modal
                    animationType="slide"
                    transparent={true}
                    visible={modalVisible}
                    onRequestClose={() => setModalVisible(false)}
                >
                    <View style={styles.modalOverlay}>
                        <SafeAreaView style={styles.modalSafeArea}>
                            <GlassView style={styles.modalContent}>
                                {selectedWorkout && (
                                    <>
                                        <View style={styles.modalHeader}>
                                            <TouchableOpacity
                                                onPress={() => setModalVisible(false)}
                                                style={styles.modalCloseButton}
                                                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                                            >
                                                <Ionicons name="close" size={28} color={theme.text.primary} />
                                            </TouchableOpacity>
                                            <Text style={[FONTS.secondTitle, styles.modalTitle]} numberOfLines={2}>
                                                {selectedWorkout.title}
                                            </Text>
                                        </View>

                                        <FlatList
                                            data={selectedWorkout.exercises}
                                            keyExtractor={(_, index) => index.toString()}
                                            showsVerticalScrollIndicator={false}
                                            ListHeaderComponent={
                                                <>
                                                    <Text style={[FONTS.text, styles.modalDescription]}>
                                                        {selectedWorkout.description}
                                                    </Text>

                                                    <View style={styles.modalMeta}>
                                                        <View style={styles.modalMetaItem}>
                                                            <Ionicons name="time-outline" size={20} color={theme.primary2} />
                                                            <Text style={[FONTS.text, styles.modalMetaText]}>
                                                                {selectedWorkout.duration}
                                                            </Text>
                                                        </View>
                                                        <View style={styles.modalMetaItem}>
                                                            <Ionicons name="flag-outline" size={20} color={theme.primary2} />
                                                            <Text style={[FONTS.text, styles.modalMetaText]}>
                                                                {selectedWorkout.goal === 'lose_weight' ? 'Похудение' :
                                                                    selectedWorkout.goal === 'gain_mass' ? 'Набор массы' : 'Поддержание'}
                                                            </Text>
                                                        </View>
                                                    </View>

                                                    <Text style={[FONTS.cardTitle, styles.exercisesTitle]}>
                                                        Упражнения:
                                                    </Text>
                                                </>
                                            }
                                            renderItem={({ item: exercise, index }) => (
                                                <GlassView key={index} variant="chip" style={styles.exerciseCard}>
                                                    <View style={styles.exerciseHeader}>
                                                        <Text style={[FONTS.text, styles.exerciseName]}>
                                                            {index + 1}. {exercise.name}
                                                        </Text>
                                                        {exercise.sets && exercise.reps && (
                                                            <View style={styles.exerciseBadge}>
                                                                <Text style={styles.exerciseBadgeText}>
                                                                    {exercise.sets}×{exercise.reps}
                                                                </Text>
                                                            </View>
                                                        )}
                                                    </View>

                                                    <View style={styles.exerciseDetails}>
                                                        {exercise.duration && (
                                                            <View style={styles.exerciseDetailItem}>
                                                                <Ionicons name="timer-outline" size={16} color={theme.primary2} />
                                                                <Text style={[FONTS.textSm, styles.exerciseDetailText]}>
                                                                    {exercise.duration}
                                                                </Text>
                                                            </View>
                                                        )}
                                                        {exercise.rest && (
                                                            <View style={styles.exerciseDetailItem}>
                                                                <Ionicons name="pause-outline" size={16} color={theme.primary2} />
                                                                <Text style={[FONTS.textSm, styles.exerciseDetailText]}>
                                                                    отдых {exercise.rest}
                                                                </Text>
                                                            </View>
                                                        )}
                                                    </View>

                                                    <Text style={[FONTS.textSm, styles.exerciseDescription]}>
                                                        {exercise.description}
                                                    </Text>
                                                </GlassView>
                                            )}
                                            ListFooterComponent={
                                                !selectedWorkout.completed ? (
                                                    <TouchableOpacity
                                                        style={styles.completeButton}
                                                        onPress={handleCompleteWorkout}
                                                        activeOpacity={0.8}
                                                    >
                                                        <Ionicons name="checkmark-circle" size={24} color={theme.white} />
                                                        <Text style={styles.completeButtonText}>
                                                            Отметить выполненной
                                                        </Text>
                                                    </TouchableOpacity>
                                                ) : (
                                                    <View style={styles.completedInfo}>
                                                        <Ionicons name="checkmark-circle" size={32} color={theme.status.success} />
                                                        <Text style={[FONTS.text, styles.completedInfoText]}>
                                                            Тренировка выполнена!
                                                        </Text>
                                                        <Text style={[FONTS.textSm, styles.completedDateText]}>
                                                            {new Date(selectedWorkout.dateCompleted!).toLocaleDateString('ru-RU', {
                                                                day: 'numeric',
                                                                month: 'long',
                                                                year: 'numeric'
                                                            })}
                                                        </Text>
                                                    </View>
                                                )
                                            }
                                        />
                                    </>
                                )}
                            </GlassView>
                        </SafeAreaView>
                    </View>
                </Modal>
            </SafeAreaView>
        </Background>
    );
};

const createStyles = (theme: any, FONTS: any) => StyleSheet.create({
    safeArea: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: theme.border.light,
        backgroundColor: theme.surface,
    },
    headerTitle: {
        color: theme.text.primary,
        fontSize: 20,
    },
    backButton: {
        padding: 8,
        borderRadius: 20,
        backgroundColor: theme.inputBackground,
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    list: {
        padding: 16,
        paddingBottom: 32,
        gap: 12,
    },
    card: {
        padding: 16,
        borderRadius: 16,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 8,
    },
    titleContainer: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 12,
        flex: 1,
    },
    titleWrapper: {
        flex: 1,
    },
    workoutIcon: {
        fontSize: 32,
        width: 40,
        textAlign: 'center',
    },
    cardTitle: {
        color: theme.text.primary,
        fontSize: 16,
        marginBottom: 2,
    },
    goalText: {
        color: theme.primary2,
        fontSize: 11,
    },
    completedBadge: {
        marginLeft: 8,
    },
    description: {
        color: theme.text.secondary,
        marginBottom: 12,
        lineHeight: 18,
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
        flexWrap: 'wrap',
    },
    metaItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    metaText: {
        color: theme.text.muted,
        fontSize: 12,
    },
    completedDate: {
        color: theme.status.success,
        fontSize: 11,
        marginTop: 8,
        textAlign: 'right',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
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
    emptyText: {
        color: theme.text.primary,
        textAlign: 'center',
        fontSize: 18,
        marginBottom: 8,
    },
    emptySubtext: {
        color: theme.text.muted,
        textAlign: 'center',
        lineHeight: 20,
    },
    // Modal styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
    },
    modalSafeArea: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: theme.surfaceElevated,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: 20,
        maxHeight: '90%',
    },
    modalHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    modalCloseButton: {
        padding: 4,
        marginRight: 12,
    },
    modalTitle: {
        color: theme.text.primary,
        flex: 1,
        fontSize: 20,
    },
    modalDescription: {
        color: theme.text.secondary,
        marginBottom: 16,
        lineHeight: 22,
    },
    modalMeta: {
        flexDirection: 'row',
        gap: 20,
        marginBottom: 20,
        paddingVertical: 12,
        paddingHorizontal: 16,
        backgroundColor: theme.inputBackground,
        borderRadius: 12,
    },
    modalMetaItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    modalMetaText: {
        color: theme.text.primary,
    },
    exercisesTitle: {
        marginBottom: 12,
        color: theme.text.primary,
        fontSize: 18,
    },
    exerciseCard: {
        padding: 16,
        borderRadius: 12,
        marginBottom: 8,
        backgroundColor: theme.inputBackground,
    },
    exerciseHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    exerciseName: {
        color: theme.text.primary,
        fontWeight: '500',
        flex: 1,
    },
    exerciseBadge: {
        backgroundColor: theme.primary2 + '20',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },
    exerciseBadgeText: {
        color: theme.primary2,
        fontSize: 12,
        fontWeight: '600',
    },
    exerciseDetails: {
        flexDirection: 'row',
        gap: 16,
        marginBottom: 6,
        flexWrap: 'wrap',
    },
    exerciseDetailItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    exerciseDetailText: {
        color: theme.primary2,
        fontSize: 12,
    },
    exerciseDescription: {
        color: theme.text.muted,
        fontSize: 12,
        lineHeight: 16,
    },
    completeButton: {
        backgroundColor: theme.primary2,
        padding: 16,
        borderRadius: 16,
        alignItems: 'center',
        marginTop: 20,
        marginBottom: 10,
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 8,
    },
    completeButtonText: {
        color: theme.white,
        fontSize: 16,
        fontWeight: '600',
    },
    completedInfo: {
        alignItems: 'center',
        marginTop: 20,
        marginBottom: 10,
        padding: 20,
    },
    completedInfoText: {
        color: theme.status.success,
        fontSize: 18,
        fontWeight: '600',
        marginTop: 8,
    },
    completedDateText: {
        color: theme.text.muted,
        marginTop: 4,
    },
});

export default WorkoutsList;