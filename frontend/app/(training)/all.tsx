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
import Button from '@/src/components/common/Button';

type FilterType = 'all' | 'light' | 'medium' | 'hard';

export default function AllWorkoutsScreen() {
    const { theme } = useTheme();
    const FONTS = createTextStyles(theme);
    const styles = createStyles(theme, FONTS);
    const router = useRouter();

    const [selectedWorkout, setSelectedWorkout] = useState<Workout | null>(null);
    const [modalVisible, setModalVisible] = useState(false);
    const [activeFilter, setActiveFilter] = useState<FilterType>('all');

    const { workouts, markAsCompleted } = useWorkoutStore();

    // Фильтруем тренировки на основе активного фильтра
    const filteredWorkouts = useMemo(() => {
        if (activeFilter === 'all') return workouts;
        return workouts.filter(w => w.difficulty === activeFilter);
    }, [workouts, activeFilter]);

    const getFilterColor = (filter: FilterType) => {
        switch (filter) {
            case 'light': return theme.status.success;
            case 'medium': return theme.status.warning;
            case 'hard': return theme.status.error;
            default: return theme.primary2; // для "все" используем primary2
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
                            <View style={styles.tagsRow}>
                                <View style={[styles.difficultyTag, { backgroundColor: getFilterColor(item.difficulty) + '20' }]}>
                                    <Text style={[styles.difficultyTagText, { color: getFilterColor(item.difficulty) }]}>
                                        {item.difficulty === 'light' ? '🌱 Легкая' :
                                            item.difficulty === 'medium' ? '⭐ Средняя' : '💪 Сложная'}
                                    </Text>
                                </View>
                                <Text style={styles.goalTag}>
                                    🎯 {item.goal === 'lose_weight' ? 'Похудение' :
                                        item.goal === 'gain_mass' ? 'Набор массы' : 'Поддержание'}
                                </Text>
                            </View>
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
                        <Text style={[FONTS.textSm, styles.metaText]}>{item.duration}</Text>
                    </View>

                    <View style={styles.metaItem}>
                        <Ionicons name="barbell-outline" size={16} color={theme.text.muted} />
                        <Text style={[FONTS.textSm, styles.metaText]}>
                            {item.exercises.length} упр.
                        </Text>
                    </View>

                    {item.calories && (
                        <View style={styles.metaItem}>
                            <Ionicons name="flame-outline" size={16} color={theme.text.muted} />
                            <Text style={[FONTS.textSm, styles.metaText]}>{item.calories} ккал</Text>
                        </View>
                    )}
                </View>
            </GlassView>
        </TouchableOpacity>
    );

    return (
        <Background scrollable={false} noPadding>
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                        <Ionicons name="arrow-back" size={24} color={theme.text.primary} />
                    </TouchableOpacity>
                    <Text style={[FONTS.secondTitle, styles.headerTitle]}>
                        Все тренировки
                    </Text>
                    <Text style={styles.count}>{workouts.length}</Text>
                </View>

                {/* Фильтры с обводкой вместо фона */}
                <View style={styles.filters}>
                    <TouchableOpacity
                        style={[
                            styles.filterButton,
                            activeFilter === 'all' && {
                                borderColor: theme.primary2,
                                borderWidth: 2,
                                backgroundColor: theme.primary2 + '10'
                            }
                        ]}
                        onPress={() => setActiveFilter('all')}
                    >
                        <Text style={[
                            styles.filterText,
                            activeFilter === 'all' && { color: theme.primary2, fontWeight: '600' }
                        ]}>
                            Все
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[
                            styles.filterButton,
                            activeFilter === 'light' && {
                                borderColor: theme.status.success,
                                borderWidth: 2,
                                backgroundColor: theme.status.success + '10'
                            }
                        ]}
                        onPress={() => setActiveFilter('light')}
                    >
                        <Text style={[
                            styles.filterText,
                            activeFilter === 'light' && { color: theme.status.success, fontWeight: '600' }
                        ]}>
                            🌱 Легкие
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[
                            styles.filterButton,
                            activeFilter === 'medium' && {
                                borderColor: theme.status.warning,
                                borderWidth: 2,
                                backgroundColor: theme.status.warning + '10'
                            }
                        ]}
                        onPress={() => setActiveFilter('medium')}
                    >
                        <Text style={[
                            styles.filterText,
                            activeFilter === 'medium' && { color: theme.status.warning, fontWeight: '600' }
                        ]}>
                            ⭐ Средние
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[
                            styles.filterButton,
                            activeFilter === 'hard' && {
                                borderColor: theme.status.error,
                                borderWidth: 2,
                                backgroundColor: theme.status.error + '10'
                            }
                        ]}
                        onPress={() => setActiveFilter('hard')}
                    >
                        <Text style={[
                            styles.filterText,
                            activeFilter === 'hard' && { color: theme.status.error, fontWeight: '600' }
                        ]}>
                            💪 Сложные
                        </Text>
                    </TouchableOpacity>
                </View>

                {filteredWorkouts.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <View style={styles.emptyIconContainer}>
                            <Ionicons name="fitness-outline" size={64} color={theme.primary2} />
                        </View>
                        <Text style={[FONTS.text, styles.emptyTitle]}>
                            {activeFilter === 'all'
                                ? 'У вас пока нет тренировок'
                                : `Нет ${activeFilter === 'light' ? 'легких' :
                                    activeFilter === 'medium' ? 'средних' : 'сложных'} тренировок`}
                        </Text>
                        <Text style={[FONTS.textSm, styles.emptyMessage]}>
                            Пройдите анализ в AI ассистенте, чтобы получить персональные тренировки
                        </Text>
                        <Button onPress={() => router.push('/(tabs)/synapseAi')} title='Перейти к анализу' variant='welcome' />
                    </View>
                ) : (
                    <FlatList
                        data={filteredWorkouts}
                        renderItem={renderWorkoutCard}
                        keyExtractor={item => item.id}
                        contentContainerStyle={styles.list}
                        showsVerticalScrollIndicator={false}
                        initialNumToRender={10}
                        maxToRenderPerBatch={10}
                        windowSize={5}
                        key={activeFilter} // Принудительное обновление при смене фильтра
                    />
                )}
            </SafeAreaView>

            {/* Модальное окно с деталями тренировки */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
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
                </View>
            </Modal>
        </Background>
    );
}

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
    count: {
        ...FONTS.cardDesc,
        color: theme.primary2,
        fontSize: 18,
        width: 40,
        textAlign: 'center',
    },
    filters: {
        flexDirection: 'row',
        paddingHorizontal: 8,
        paddingVertical: 12,
        gap: 8,
        backgroundColor: theme.surface,
        borderBottomWidth: 1,
        borderBottomColor: theme.border.light,
    },
    filterButton: {
        flex: 1,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: theme.inputBackground,
        justifyContent: "center",
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'transparent',
    },
    filterText: {
        ...FONTS.textSm,
        color: theme.text.muted,
        fontSize: 12,
    },
    list: {
        padding: 16,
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
        marginBottom: 4,
    },
    tagsRow: {
        flexDirection: 'row',
        gap: 8,
        flexWrap: 'wrap',
    },
    difficultyTag: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 8,
    },
    difficultyTagText: {
        fontSize: 10,
        fontWeight: '500',
    },
    goalTag: {
        fontSize: 10,
        color: theme.primary2,
        paddingHorizontal: 8,
        paddingVertical: 2,
        backgroundColor: theme.inputBackground,
        borderRadius: 8,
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
    // Modal styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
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