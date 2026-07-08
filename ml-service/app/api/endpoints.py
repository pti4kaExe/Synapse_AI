from fastapi import APIRouter, UploadFile, File, Form, HTTPException, BackgroundTasks
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import shutil
import os
from datetime import datetime
import uuid
import re  
from app.utils.csv_parser import HealthDataParser
from app.models.health_analyzer import analyze_health_data
from app.models.workout import Workout, WorkoutStorage
from app.api.schemas import (
    AnalysisRequest,
    UserProfile,
    HealthDataPoint,
    RecommendationRequest,
    ChatRequest,
    AuthRegisterRequest,
    AuthLoginRequest,
    UserUpdateRequest,
)
from app.models.recommender import get_recommendations
from app.services.openai_client import HealthOpenAIClient, OpenAIClientError
from app.services import database
import json

router = APIRouter()

# Конфигурация
UPLOAD_DIR = "data/raw"
os.makedirs(UPLOAD_DIR, exist_ok=True)
database.init_db()

class FileInfo(BaseModel):
    originalName: str
    savedAs: str
    size: int
    path: str

class UploadResponse(BaseModel):
    success: bool
    message: str
    files: List[FileInfo]


@router.post("/auth/register")
async def register_user(request: AuthRegisterRequest):
    try:
        if len(request.password) < 6:
            raise HTTPException(status_code=400, detail="Пароль должен быть минимум 6 символов")

        user = database.create_user(
            email=request.email,
            password=request.password,
            name=request.name,
        )
        token = database.create_session(user["id"])

        return {
            "success": True,
            "user": user,
            "token": token,
            "message": "Аккаунт создан",
        }
    except ValueError as e:
        raise HTTPException(status_code=409, detail=str(e))
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/auth/login")
async def login_user(request: AuthLoginRequest):
    try:
        user = database.authenticate_user(request.email, request.password)

        if not user:
            raise HTTPException(status_code=401, detail="Неверный email или пароль")

        token = database.create_session(user["id"])

        return {
            "success": True,
            "user": user,
            "token": token,
            "message": "Вход выполнен",
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.patch("/users/{user_id}/profile")
async def update_user_profile(user_id: str, request: UserUpdateRequest):
    try:
        user = database.update_user_profile(
            user_id=user_id,
            profile=request.model_dump(exclude_unset=True),
        )

        if not user:
            raise HTTPException(status_code=404, detail="Пользователь не найден")

        return {
            "success": True,
            "user": user,
            "message": "Профиль обновлен",
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/analyses/{user_id}")
async def get_analysis_history(user_id: str):
    try:
        return database.get_user_analyses(user_id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Корневой маршрут для проверки
@router.get("/")
async def root():
    return {
        "message": "Сервер работает!",
        "status": "online",
        "time": datetime.now().isoformat(),
        "serverInfo": {
            "version": "1.0.0",
            "uploadDir": UPLOAD_DIR
        }
    }

# Загрузка нескольких файлов
@router.post("/upload-multiple", response_model=UploadResponse)
async def upload_multiple_files(
    files: List[UploadFile] = File(..., description="CSV файлы для загрузки")
):
    """
    Загрузка нескольких CSV файлов
    """
    try:
        if not files:
            raise HTTPException(status_code=400, detail="Файлы не найдены")
        
        # Проверка на CSV
        for file in files:
            if not file.filename.lower().endswith('.csv'):
                raise HTTPException(
                    status_code=400, 
                    detail=f"Файл {file.filename} не является CSV. Только CSV файлы разрешены"
                )
        
        saved_files = []
        
        for file in files:
            # Очищаем имя файла 
            clean_name = re.sub(r'[^a-zA-Z0-9.]', '_', file.filename)
            clean_name = re.sub(r'\s+', '_', clean_name)
            unique_name = f"{datetime.now().timestamp()}-{clean_name}"
            file_path = os.path.join(UPLOAD_DIR, unique_name)
            
            # Сохраняем файл
            with open(file_path, "wb") as buffer:
                shutil.copyfileobj(file.file, buffer)
            
            saved_files.append({
                "originalName": file.filename,
                "savedAs": unique_name,
                "size": os.path.getsize(file_path),
                "path": f"/uploads/{unique_name}"
            })
            
            print(f"  ✅ Успешно загружен: {file.filename} ({os.path.getsize(file_path)} bytes)")
        
        return {
            "success": True,
            "message": f"Загружено {len(saved_files)} файлов",
            "files": saved_files
        }
        
    except Exception as e:
        print(f"❌ Ошибка при загрузке: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        
        for file in files:
            await file.close()

# Анализ данных 
@router.post("/analyze")
async def analyze(
    request: Dict[str, Any],
    background_tasks: BackgroundTasks
):
    """
    Анализ данных пользователя на основе загруженных файлов
    """
    try:
        print("📊 Получен запрос на анализ:")
        print(f"  Request: {json.dumps(request, indent=2, default=str)}")
        
        # Извлекаем данные
        profile_data = request.get('profile', {})
        files_info = request.get('files', [])
        user_id = request.get('userId', str(uuid.uuid4()))
        
        # Создаем профиль пользователя
        user_profile = UserProfile(
            name=profile_data.get('name', ''),
            age=int(profile_data.get('age', 30)),
            height=float(profile_data.get('height', 170)),
            weight=float(profile_data.get('weight', 70)),
            gender=profile_data.get('gender', 'male'),
            healthGoal=profile_data.get('healthGoal', profile_data.get('goal', 'maintain'))
        )
        
        print(f"  User: {user_id}")
        print(f"  Profile: {user_profile}")
        print(f"  Files: {[f.get('originalName') for f in files_info]}")
        
        # Если есть файлы, парсим их
        health_data = []
        parser = HealthDataParser()
        
        if files_info:
            # Собираем пути к файлам
            files_dict = {
                'activity': [],
                'heartrate': [],
                'sleep': [],
                'profile': []
            }
            for file_info in files_info:
                file_path = os.path.join(UPLOAD_DIR, file_info['savedAs'])
                if os.path.exists(file_path):
                    # Определяем тип файла по имени
                    filename = file_info['originalName'].lower()
                    if 'activity' in filename:
                        files_dict['activity'].append(file_path)
                    elif 'heartrate' in filename:
                        files_dict['heartrate'].append(file_path)
                    elif 'sleep' in filename:
                        files_dict['sleep'].append(file_path)
                    elif 'profile' in filename:
                        files_dict['profile'].append(file_path)
            
            # Парсим данные
            if any(files_dict.values()):
                health_data = parser.merge_all_health_data(user_id, files_dict)
        
        # Если нет данных из файлов, создаем тестовые
        if not health_data:
            # Создаем тестовые данные для демонстрации
            from datetime import timedelta
            import random
            
            start_date = datetime.now() - timedelta(days=30)
            for i in range(30):
                date = (start_date + timedelta(days=i)).strftime('%Y-%m-%d')
                health_data.append(HealthDataPoint(
                    date=date,
                    steps=random.randint(3000, 12000),
                    calories=random.uniform(1800, 2500),
                    heart_rate=random.randint(60, 80),
                    distance=random.uniform(2.5, 8.0),
                    sleep=random.uniform(6.5, 8.5)
                ))
        
        # Создаем запрос для анализа
        analysis_request = AnalysisRequest(
            userId=user_id,
            userProfile=user_profile,
            healthData=health_data
        )
        
        # Анализируем данные
        result = await analyze_health_data(analysis_request)
        
        # Добавляем информацию о пользователе в результат
        result["userInfo"] = {
            "name": user_profile.name,
            "goal": user_profile.healthGoal
        }
        
        # Добавляем опции для выбора цели
        result["options"] = [
            {"id": "1", "text": "🔥 Похудеть", "value": "lose_weight"},
            {"id": "2", "text": "💪 Набрать массу", "value": "gain_mass"},
            {"id": "3", "text": "✨ Поддерживать форму", "value": "maintain"}
        ]
        
        if user_id and user_id != "temp-user-id":
            try:
                saved_result = database.save_analysis(user_id, result)
                result["id"] = saved_result["id"]
                result["savedAt"] = saved_result["savedAt"]
            except Exception as save_error:
                print(f"Could not save analysis for user {user_id}: {save_error}")

        print(f"✅ Анализ завершен, healthScore: {result.get('healthScore')}")
        
        return result
        
    except Exception as e:
        print(f"❌ Ошибка анализа: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))
# Простой эндпоинт для тестирования с фронтенда
@router.post("/simple-analyze")
async def simple_analyze(
    name: str = Form(...),
    age: int = Form(...),
    height: float = Form(...),
    weight: float = Form(...),
    gender: str = Form(...),
    healthGoal: str = Form(...),
    files: List[UploadFile] = File(None)
):
    
    try:
        print("📥 Получен упрощенный запрос на анализ")
        
        # Сначала загружаем файлы, если есть
        files_info = []
        if files:
            for file in files:
                if file.filename:

                    clean_name = re.sub(r'[^a-zA-Z0-9.]', '_', file.filename)
                    unique_name = f"{datetime.now().timestamp()}-{clean_name}"
                    file_path = os.path.join(UPLOAD_DIR, unique_name)
                    
                    with open(file_path, "wb") as buffer:
                        shutil.copyfileobj(file.file, buffer)
                    
                    files_info.append({
                        "originalName": file.filename,
                        "savedAs": unique_name,
                        "size": os.path.getsize(file_path),
                        "path": f"/uploads/{unique_name}"
                    })
        
        # Создаем запрос для анализа
        analysis_request = {
            "profile": {
                "name": name,
                "age": age,
                "height": height,
                "weight": weight,
                "gender": gender,
                "healthGoal": healthGoal
            },
            "files": files_info,
            "userId": str(uuid.uuid4())
        }
        
        # Вызываем основной анализ
        return await analyze(analysis_request, BackgroundTasks())
        
    except Exception as e:
        print(f"❌ Ошибка в simple_analyze: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if files:
            for file in files:
                await file.close()

# Эндпоинт для получения рекомендаций
@router.post("/recommend")
async def get_recommendations_endpoint(request: RecommendationRequest):
    """Получение персонализированных рекомендаций по цели"""
    try:
        from app.models.recommender import get_recommendations
        return await get_recommendations(request)
    except Exception as e:
        print(f"❌ Ошибка в /recommend: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))
    

# Проверка здоровья
@router.post("/chat")
async def chat_with_ai(request: ChatRequest):
    try:
        answer = await HealthOpenAIClient().generate_chat_response(
            message=request.message,
            user_profile=request.userProfile.model_dump(),
            analysis_context=request.analysisContext,
            chat_history=[message.model_dump() for message in request.chatHistory],
        )

        return {
            "success": True,
            "message": answer,
            "timestamp": datetime.now().isoformat(),
        }
    except OpenAIClientError as e:
        print(f"AI chat error: {str(e)}")
        raise HTTPException(status_code=503, detail="AI assistant is temporarily unavailable")
    except Exception as e:
        print(f"Chat error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/health")
async def health_check():
    return {
        "status": "healthy", 
        "timestamp": datetime.now().isoformat(),
        "upload_dir": UPLOAD_DIR,
        "files_count": len(os.listdir(UPLOAD_DIR)) if os.path.exists(UPLOAD_DIR) else 0
    }

import pandas as pd
from typing import List, Dict
from app.api.schemas import RecommendationRequest
from app.utils.data_processor import personalize_recommendations, generate_weekly_plan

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
        
        # Персонализация - personalize_recommendations 
        personalized_dict = personalize_recommendations(user_profile, health_history, normalized_goal)
        
        # Извлекаем советы из словаря
        personalized_tips = []
        if isinstance(personalized_dict, dict):
            # Добавляем персонализированные советы
            personalized_tips.extend(personalized_dict.get('personalized', []))
            # Добавляем общие советы
            personalized_tips.extend(personalized_dict.get('tips', []))
            # Добавляем предупреждения как советы
            for warning in personalized_dict.get('warnings', []):
                personalized_tips.append(f"⚠️ {warning}")
        
        # Получаем базовые рекомендации
        base_recommendations = recommendations_db.get(normalized_goal, recommendations_db["maintain"])
        
        # Объединяем (сначала персонализированные, потом базовые)
        all_recommendations = personalized_tips + base_recommendations
        
        # Ограничиваем до 10 рекомендаций
        all_recommendations = all_recommendations[:10]
        
        # Генерация недельного плана
        weekly_plan = generate_weekly_plan(normalized_goal, user_profile)
        
        return {
            "success": True,
            "goal": normalized_goal,
            "recommendations": all_recommendations,
            "weeklyPlan": weekly_plan,
            "personalized": len(personalized_tips) > 0,
            "message": f"Рекомендации для цели: {normalized_goal.replace('_', ' ')}"
        }
        
    except Exception as e:
        print(f"❌ Ошибка в recommender: {str(e)}")
        import traceback
        traceback.print_exc()
        
        # Возвращаем базовые рекомендации вместо ошибки
        try:
            weekly_plan = generate_weekly_plan("maintain", request.userProfile)
        except:
            weekly_plan = {}
        
        return {
            "success": True,
            "goal": "maintain",
            "recommendations": [
                "Поддерживайте баланс калорий",
                "Тренировки всего тела 2-3 раза в неделю",
                "Разнообразное питание"
            ],
            "weeklyPlan": weekly_plan,
            "personalized": False,
            "message": "Базовые рекомендации для здорового образа жизни"
        }

        # ЭНДПОЙНТЫ ДЛЯ ТРЕНИРОВОК ОБНОВОЧКА
from app.models.workout import WorkoutStorage, Workout

workout_storage = WorkoutStorage()

class AddWorkoutRequest(BaseModel):
    userId: str
    workout: Dict
    chatId: Optional[str] = None

@router.post("/workouts/add")
async def add_workout(request: AddWorkoutRequest):
    """Добавить одну тренировку"""
    try:
        workout = workout_storage.add_workout(
            userId=request.userId,
            workout=request.workout
        )
        return {
            "success": True,
            "workout": workout,
            "message": "Тренировка добавлена"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/workouts/add-multiple")
async def add_multiple_workouts(request: Dict):
    """Добавить несколько тренировок"""
    try:
        userId = request.get('userId')
        workouts = request.get('workouts', [])
        
        added = workout_storage.add_multiple_workouts(userId, workouts)
        
        return {
            "success": True,
            "count": len(added),
            "workouts": added,
            "message": f"Добавлено {len(added)} тренировок"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/workouts/{userId}")
async def get_user_workouts(userId: str, goal: Optional[str] = None):
    """Получить тренировки пользователя"""
    try:
        workouts = workout_storage.get_user_workouts(userId)
        
        if goal:
            workouts = [w for w in workouts if w.get('goal') == goal]
        
        workouts.sort(key=lambda x: x.get('dateRecommended', ''), reverse=True)
        
        return {
            "success": True,
            "count": len(workouts),
            "workouts": workouts
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/workouts/{workoutId}/complete")
async def complete_workout(userId: str, workoutId: str):
    """Отметить тренировку выполненной"""
    try:
        workout = workout_storage.mark_completed(userId, workoutId)
        if workout:
            return {
                "success": True,
                "workout": workout,
                "message": "Тренировка выполнена! 🎉"
            }
        else:
            raise HTTPException(status_code=404, detail="Тренировка не найдена")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
