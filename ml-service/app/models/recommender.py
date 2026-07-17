from typing import List, Dict, Optional
from app.api.schemas import RecommendationRequest
from app.utils.data_processor import personalize_recommendations, generate_weekly_plan
from app.models.workout import WorkoutStorage 
from app.services.openai_client import HealthOpenAIClient, OpenAIClientError
from datetime import datetime
import uuid


workout_storage = WorkoutStorage()

def generate_workout_plan(goal: str, user_profile) -> List[Dict]:
    """Генерирует тренировки на основе цели"""
    
    workouts = []
    
    if goal == "lose_weight":
        workouts = [
            {
                "title": "Жиросжигающее кардио",
                "description": "Интервальные тренировки для сжигания калорий",
                "duration": "30 мин",
                "difficulty": "medium",
                "category": "cardio",
                "goal": goal,
                "completed": False,
                "exercises": [
                    {"name": "Бег на месте", "duration": "3 мин", "description": "Высокий темп"},
                    {"name": "Бёрпи", "sets": 3, "reps": "15", "description": "Взрывные движения"},
                    {"name": "Скакалка", "duration": "2 мин", "description": "Средний темп"},
                    {"name": "Выпады с прыжком", "sets": 3, "reps": "12", "description": "Чередуйте ноги"}
                ]
            },
            {
                "title": "Силовая для похудения",
                "description": "Круговая тренировка на все группы мышц",
                "duration": "40 мин",
                "difficulty": "hard",
                "category": "strength",
                "goal": goal,
                "completed": False,
                "exercises": [
                    {"name": "Приседания", "sets": 3, "reps": "15", "description": "Спина прямая"},
                    {"name": "Отжимания", "sets": 3, "reps": "10", "description": "Локти под 45°"},
                    {"name": "Планка", "sets": 3, "duration": "45 сек", "description": "На прямых руках"}
                ]
            }
        ]
    elif goal == "gain_mass":
        workouts = [
            {
                "title": "Базовая силовая",
                "description": "Базовые упражнения для роста мышц",
                "duration": "50 мин",
                "difficulty": "hard",
                "category": "strength",
                "goal": goal,
                "completed": False,
                "exercises": [
                    {"name": "Жим лежа", "sets": 4, "reps": "8-10", "description": "Средний хват"},
                    {"name": "Приседания", "sets": 4, "reps": "8-10", "description": "Спина прямая"},
                    {"name": "Тяга штанги", "sets": 4, "reps": "8-10", "description": "К поясу"}
                ]
            }
        ]
    else:  
        workouts = [
            {
                "title": "Тонус тела",
                "description": "Поддержание формы и здоровья",
                "duration": "35 мин",
                "difficulty": "light",
                "category": "full_body",
                "goal": goal,
                "completed": False,
                "exercises": [
                    {"name": "Разминка", "duration": "5 мин", "description": "Суставная гимнастика"},
                    {"name": "Круговая", "duration": "25 мин", "description": "Базовые упражнения"},
                    {"name": "Растяжка", "duration": "5 мин", "description": "Заминка"}
                ]
            }
        ]
    
    calorie_defaults = {"light": 140, "medium": 240, "hard": 360}
    now = datetime.utcnow().isoformat()
    return [
        {
            **workout,
            "id": f"ai-{uuid.uuid4().hex}",
            "userId": "ai-user",
            "dateRecommended": now,
            "calories": workout.get("calories", calorie_defaults.get(workout.get("difficulty"), 200)),
            "source": "ai",
            "plannedForToday": True,
        }
        for workout in workouts
    ]

async def get_recommendations(request: RecommendationRequest):
    """Получение рекомендаций по цели"""
    try:
        goal = request.goal
        user_profile = request.userProfile
        health_history = request.healthHistory
        
        print(f"📊 Получен запрос рекомендаций: goal={goal}, age={user_profile.age}")
        
        # Нормализуем цель
        goal = goal.lower().strip().replace(" ", "_")
        
        # Маппинг целей
        goal_mapping = {
            "lose weight": "lose_weight",
            "lose_weight": "lose_weight",
            "gain mass": "gain_mass",
            "gain_mass": "gain_mass",
            "maintain": "maintain",
            "maintain weight": "maintain"
        }
        
        normalized_goal = goal_mapping.get(goal, "maintain")
        
        # Базовые рекомендации по целям
        recommendations_db = {
            "lose_weight": [
                "Создайте дефицит 300-500 ккал в день",
                "Увеличьте кардио до 150 мин/неделю",
                "Пейте 2-3 литра воды ежедневно",
                "Сократите потребление сахара",
                "Увеличьте потребление белка"
            ],
            "gain_mass": [
                "Создайте профицит 300-500 ккал",
                "Силовые тренировки 3-4 раза в неделю",
                "Употребляйте 1.6-2.2г белка на кг веса",
                "Уделяйте внимание восстановлению",
                "Фокусируйтесь на базовых упражнениях"
            ],
            "maintain": [
                "Поддерживайте баланс калорий",
                "Тренировки всего тела 2-3 раза в неделю",
                "Разнообразное питание",
                "Регулярные проверки здоровья",
                "Баланс активности и отдыха"
            ]
        }
        
        # Персонализация
        personalized_dict = personalize_recommendations(user_profile, health_history, normalized_goal)
        
        # Извлекаем советы из словаря
        personalized_tips = []
        if isinstance(personalized_dict, dict):
            personalized_tips.extend(personalized_dict.get('personalized', []))
            personalized_tips.extend(personalized_dict.get('tips', []))
            for warning in personalized_dict.get('warnings', []):
                personalized_tips.append(f"⚠️ {warning}")
        
        # Получаем базовые рекомендации
        base_recommendations = recommendations_db.get(normalized_goal, recommendations_db["maintain"])
        
        # Объединяем
        all_recommendations = personalized_tips + base_recommendations
        all_recommendations = all_recommendations[:10]
        
        # Генерация недельного плана
        weekly_plan = generate_weekly_plan(normalized_goal, user_profile)
        profile_payload = user_profile.model_dump() if hasattr(user_profile, "model_dump") else dict(user_profile)
        try:
            ai_result = await HealthOpenAIClient().generate_recommendations(
                goal=normalized_goal,
                user_profile=profile_payload,
                health_history=health_history,
                local_recommendations=all_recommendations,
                local_weekly_plan=weekly_plan,
            )
        except (OpenAIClientError, KeyError, TypeError) as error:
            print(f"AI recommendations fallback for {normalized_goal}: {error}")
            ai_result = {
                "recommendations": all_recommendations,
                "weeklyPlan": weekly_plan,
                "message": f"План для цели «{normalized_goal}» составлен на основе профиля.",
            }
        
        # Генерация плана тренировок
        workout_plan = generate_workout_plan(normalized_goal, user_profile)
        
        # Постоянное хранение выполняет мобильное приложение. Файловая система
        # serverless-функции Vercel доступна только для чтения.
        saved_workouts = workout_plan
        
        # Добавляем опции для продолжения диалога
        options = [
            {"id": "1", "text": "🔥 Похудеть", "value": "lose_weight"},
            {"id": "2", "text": "💪 Набрать массу", "value": "gain_mass"},
            {"id": "3", "text": "✨ Поддерживать", "value": "maintain"},
            {"id": "4", "text": "🔄 Новый анализ", "value": "restart"}
        ]
        
        return {
            "success": True,
            "goal": normalized_goal,
            "recommendations": ai_result["recommendations"][:10],
            "workoutPlan": workout_plan,
            "savedWorkouts": saved_workouts,
            "weeklyPlan": ai_result["weeklyPlan"],
            "personalized": len(personalized_tips) > 0,
            "message": ai_result["message"],
            "options": options
        }
        
    except Exception as e:
        print(f"❌ Ошибка в recommender: {str(e)}")
        import traceback
        traceback.print_exc()
        
        fallback_goal = request.goal.lower().strip().replace(" ", "_")
        if fallback_goal not in {"lose_weight", "gain_mass", "maintain"}:
            fallback_goal = "maintain"
        fallback_plan = generate_workout_plan(fallback_goal, request.userProfile)
        return {
            "success": True,
            "goal": fallback_goal,
            "recommendations": [
                "Поддерживайте баланс калорий",
                "Тренировки всего тела 2-3 раза в неделю",
                "Разнообразное питание"
            ],
            "workoutPlan": fallback_plan,
            "weeklyPlan": {},
            "personalized": False,
            "message": "Базовые рекомендации для здорового образа жизни",
            "options": [
                {"id": "1", "text": "🔥 Похудеть", "value": "lose_weight"},
                {"id": "2", "text": "💪 Набрать массу", "value": "gain_mass"},
                {"id": "3", "text": "✨ Поддерживать", "value": "maintain"},
                {"id": "4", "text": "🔄 Новый анализ", "value": "restart"}
            ]
        }
