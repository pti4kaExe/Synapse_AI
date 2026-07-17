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
    NutritionRequest,
    WorkoutLinkRequest,
)
from app.models.recommender import get_recommendations
from app.services.openai_client import HealthOpenAIClient, OpenAIClientError
from app.services import database
import json
import base64
import tempfile
from html import unescape
from urllib.parse import urlparse
from urllib.request import Request, urlopen

router = APIRouter()

# Конфигурация
UPLOAD_DIR = os.path.join(tempfile.gettempdir(), "synapse-raw") if os.getenv("VERCEL") else "data/raw"
os.makedirs(UPLOAD_DIR, exist_ok=True)
database.init_db()

class FileInfo(BaseModel):
    originalName: str
    savedAs: str
    size: int
    path: str
    contentBase64: Optional[str] = None

class UploadResponse(BaseModel):
    success: bool
    message: str
    files: List[FileInfo]


def _detect_goal_type(goal: str) -> str:
    normalized = (goal or "").lower()
    if any(word in normalized for word in ["похуд", "сниз", "lose", "weight loss"]):
        return "lose"
    if any(word in normalized for word in ["масс", "мыш", "gain", "bulk"]):
        return "gain"
    return "maintain"


def _build_local_nutrition_plan(user_profile: UserProfile) -> Dict[str, Any]:
    age = max(1, int(user_profile.age or 28))
    height = max(50.0, float(user_profile.height or 170))
    weight = max(30.0, float(user_profile.weight or 70))
    is_female = str(user_profile.gender).lower() == "female"
    goal_type = _detect_goal_type(user_profile.healthGoal)

    bmr = (10 * weight) + (6.25 * height) - (5 * age) + (-161 if is_female else 5)
    maintenance = bmr * 1.35
    calorie_target = round(
        max(1400, min(3200, maintenance - 350 if goal_type == "lose" else maintenance + 300 if goal_type == "gain" else maintenance))
    )
    protein = round(weight * (1.9 if goal_type == "gain" else 1.6))
    fat = round((calorie_target * 0.28) / 9)
    carbs = round((calorie_target - protein * 4 - fat * 9) / 4)
    water_target = round(max(1.8, min(3.5, weight * 0.035)), 1)

    if goal_type == "lose":
        meals = [
            ("08:30", "Завтрак", "Греческий йогурт, ягоды, овсянка и семена чиа", 0.24, 28, "Белок + клетчатка"),
            ("13:00", "Обед", "Куриная грудка, киноа, овощной салат и оливковое масло", 0.34, 42, "Сытный обед"),
            ("16:30", "Перекус", "Творог 5%, яблоко и горсть миндаля", 0.14, 22, "Без скачков сахара"),
            ("19:30", "Ужин", "Лосось, брокколи, зеленый салат и лимонная заправка", 0.28, 36, "Легкий вечер"),
        ]
    elif goal_type == "gain":
        meals = [
            ("08:00", "Завтрак", "Омлет из 3 яиц, цельнозерновой тост, авокадо и фрукты", 0.27, 34, "Энергия на утро"),
            ("12:30", "Обед", "Индейка, рис басмати, овощи и йогуртовый соус", 0.33, 46, "После тренировки"),
            ("16:00", "Перекус", "Протеиновый смузи, банан, арахисовая паста и молоко", 0.18, 30, "Профицит"),
            ("20:00", "Ужин", "Говядина, картофель, овощи гриль и зелень", 0.22, 40, "Восстановление"),
        ]
    else:
        meals = [
            ("08:30", "Завтрак", "Овсянка, яйцо, ягоды и натуральный йогурт", 0.25, 26, "Баланс"),
            ("13:00", "Обед", "Курица, гречка, овощи и оливковое масло", 0.35, 40, "Главный прием"),
            ("16:30", "Перекус", "Фрукты, творог или йогурт и орехи", 0.15, 20, "Ровная энергия"),
            ("19:30", "Ужин", "Рыба, овощи, немного крупы и зелень", 0.25, 34, "Спокойный вечер"),
        ]

    return {
        "calorieTarget": calorie_target,
        "macros": {
            "protein": protein,
            "fat": fat,
            "carbs": carbs,
        },
        "waterTarget": water_target,
        "meals": [
            {
                "time": time,
                "title": title,
                "description": description,
                "calories": round(calorie_target * share),
                "protein": meal_protein,
                "tag": tag,
            }
            for time, title, description, share, meal_protein, tag in meals
        ],
        "advice": "Держите белок в каждом приеме пищи и распределяйте воду равномерно в течение дня.",
        "disclaimer": "Рацион носит информационный характер и не заменяет консультацию специалиста.",
    }


def _detect_goal_type(goal: str) -> str:
    normalized = (goal or "").lower()
    if any(word in normalized for word in ["похуд", "сниз", "lose", "weight loss"]):
        return "lose"
    if any(word in normalized for word in ["масс", "мыш", "gain", "bulk"]):
        return "gain"
    return "maintain"


def _build_local_nutrition_plan(user_profile: UserProfile) -> Dict[str, Any]:
    age = int(user_profile.age)
    height = float(user_profile.height)
    weight = float(user_profile.weight)
    is_female = str(user_profile.gender).lower() == "female"
    goal_type = _detect_goal_type(user_profile.healthGoal)

    bmr = (10 * weight) + (6.25 * height) - (5 * age) + (-161 if is_female else 5)
    maintenance = bmr * 1.35
    calorie_target = round(
        max(1300, min(3400, maintenance - 350 if goal_type == "lose" else maintenance + 300 if goal_type == "gain" else maintenance))
    )
    protein = round(weight * (1.9 if goal_type == "gain" else 1.6))
    fat = round((calorie_target * 0.28) / 9)
    carbs = round((calorie_target - protein * 4 - fat * 9) / 4)
    water_target = round(max(1.8, min(3.5, weight * 0.035)), 1)

    if goal_type == "lose":
        meals = [
            ("08:30", "Завтрак", "Греческий йогурт, ягоды, овсянка и семена чиа", 0.24, 28, "Белок + клетчатка"),
            ("13:00", "Обед", "Куриная грудка, киноа, овощной салат и оливковое масло", 0.34, 42, "Сытный обед"),
            ("16:30", "Перекус", "Творог 5%, яблоко и горсть миндаля", 0.14, 22, "Без скачков сахара"),
            ("19:30", "Ужин", "Лосось, брокколи, зеленый салат и лимонная заправка", 0.28, 36, "Легкий вечер"),
        ]
    elif goal_type == "gain":
        meals = [
            ("08:00", "Завтрак", "Омлет из 3 яиц, цельнозерновой тост, авокадо и фрукты", 0.27, 34, "Энергия на утро"),
            ("12:30", "Обед", "Индейка, рис басмати, овощи и йогуртовый соус", 0.33, 46, "После тренировки"),
            ("16:00", "Перекус", "Протеиновый смузи, банан, арахисовая паста и молоко", 0.18, 30, "Профицит"),
            ("20:00", "Ужин", "Говядина, картофель, овощи гриль и зелень", 0.22, 40, "Восстановление"),
        ]
    else:
        meals = [
            ("08:30", "Завтрак", "Овсянка, яйцо, ягоды и натуральный йогурт", 0.25, 26, "Баланс"),
            ("13:00", "Обед", "Курица, гречка, овощи и оливковое масло", 0.35, 40, "Главный прием"),
            ("16:30", "Перекус", "Фрукты, творог или йогурт и орехи", 0.15, 20, "Ровная энергия"),
            ("19:30", "Ужин", "Рыба, овощи, немного крупы и зелень", 0.25, 34, "Спокойный вечер"),
        ]

    return {
        "calorieTarget": calorie_target,
        "macros": {
            "protein": protein,
            "fat": fat,
            "carbs": carbs,
        },
        "waterTarget": water_target,
        "meals": [
            {
                "time": time,
                "title": title,
                "description": description,
                "calories": round(calorie_target * share),
                "protein": meal_protein,
                "tag": tag,
            }
            for time, title, description, share, meal_protein, tag in meals
        ],
        "advice": "Держите белок в каждом приеме пищи и распределяйте воду равномерно в течение дня.",
        "disclaimer": "Рацион носит информационный характер и не заменяет консультацию специалиста.",
    }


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
        total_size = 0
        
        for file in files:
            # Очищаем имя файла 
            clean_name = re.sub(r'[^a-zA-Z0-9.]', '_', file.filename)
            clean_name = re.sub(r'\s+', '_', clean_name)
            unique_name = f"{datetime.now().timestamp()}-{clean_name}"
            content = await file.read()
            total_size += len(content)
            if total_size > 3 * 1024 * 1024:
                raise HTTPException(status_code=413, detail="Общий размер CSV-файлов превышает 3 МБ")
            
            saved_files.append({
                "originalName": file.filename,
                "savedAs": unique_name,
                "size": len(content),
                "path": "",
                "contentBase64": base64.b64encode(content).decode("ascii")
            })
            
            print(f"  ✅ Успешно загружен: {file.filename} ({len(content)} bytes)")
        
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
            temp_paths = []
            for file_info in files_info:
                encoded_content = file_info.get("contentBase64")
                if encoded_content:
                    suffix = os.path.splitext(file_info.get("originalName", "data.csv"))[1] or ".csv"
                    temp_file = tempfile.NamedTemporaryFile(delete=False, suffix=suffix, dir=tempfile.gettempdir())
                    temp_file.write(base64.b64decode(encoded_content, validate=True))
                    temp_file.close()
                    file_path = temp_file.name
                    temp_paths.append(file_path)
                else:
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
            for temp_path in temp_paths:
                try:
                    os.unlink(temp_path)
                except OSError:
                    pass
        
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
                    calories=random.uniform(100, 600),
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


def _read_page_metadata(url: str) -> tuple[str, str]:
    parsed = urlparse(url)
    if parsed.scheme not in {"http", "https"} or not parsed.hostname:
        raise HTTPException(status_code=400, detail="Некорректная ссылка на тренировку")
    hostname = parsed.hostname.lower()
    allowed = ("youtube.com", "youtu.be", "chloeting.com")
    if not any(hostname == domain or hostname.endswith(f".{domain}") for domain in allowed):
        return "Тренировка по ссылке", "Пользователь добавил ссылку на внешнюю тренировку."
    try:
        request = Request(url, headers={"User-Agent": "Mozilla/5.0 SynapseAI/1.0"})
        with urlopen(request, timeout=7) as response:
            html = response.read(400_000).decode("utf-8", errors="ignore")
        title_match = re.search(r'<meta[^>]+property=["\']og:title["\'][^>]+content=["\']([^"\']+)', html, re.I)
        description_match = re.search(r'<meta[^>]+property=["\']og:description["\'][^>]+content=["\']([^"\']+)', html, re.I)
        title = unescape(title_match.group(1)).strip() if title_match else "Тренировка по ссылке"
        description = unescape(description_match.group(1)).strip() if description_match else ""
        return title[:240], description[:1000]
    except Exception as error:
        print(f"Workout metadata error: {error}")
        return "Тренировка по ссылке", "Метаданные страницы недоступны; используйте ссылку и комментарий пользователя."


@router.post("/workouts/from-link")
async def workout_from_link(request: WorkoutLinkRequest):
    title, description = _read_page_metadata(request.url)
    try:
        suggestion = await HealthOpenAIClient().analyze_workout_link(
            url=request.url,
            page_title=title,
            page_description=description,
            user_profile=request.userProfile.model_dump(),
            note=request.note or "",
        )
        return {"success": True, "url": request.url, **suggestion}
    except OpenAIClientError as error:
        raise HTTPException(status_code=503, detail=str(error))


@router.post("/nutrition/generate")
async def generate_nutrition(request: NutritionRequest):
    local_plan = _build_local_nutrition_plan(request.userProfile)

    try:
        ai_plan = await HealthOpenAIClient().generate_nutrition_plan(
            user_profile=request.userProfile.model_dump(),
            latest_analysis=request.latestAnalysis,
            local_plan=local_plan,
        )

        return {
            "success": True,
            "source": "ai",
            **local_plan,
            **ai_plan,
        }
    except OpenAIClientError as e:
        print(f"AI nutrition error: {str(e)}")
        return {
            "success": True,
            "source": "local",
            **local_plan,
        }
    except Exception as e:
        print(f"Nutrition error: {str(e)}")
        return {
            "success": True,
            "source": "local",
            **local_plan,
        }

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
