# app/utils/csv_parser.py
import pandas as pd
import numpy as np
from datetime import datetime
from typing import List, Dict, Tuple, Optional
import os
from app.api.schemas import HealthDataPoint, UserProfile

class HealthDataParser:
    """Парсер для всех типов CSV файлов от устройства"""
    
    def __init__(self, data_dir: str = None):
        data_dir = data_dir or (os.path.join(os.getenv("TMPDIR", "/tmp"), "synapse-data") if os.getenv("VERCEL") else "data")
        self.data_dir = data_dir
        self.raw_dir = os.path.join(data_dir, "raw")
        self.processed_dir = os.path.join(data_dir, "processed")
        
        # Создаем папки если их нет
        os.makedirs(self.raw_dir, exist_ok=True)
        os.makedirs(self.processed_dir, exist_ok=True)
    
    def parse_activity_csv(self, file_path: str) -> pd.DataFrame:
        """
        Парсинг ACTIVITY_*.csv
        Формат: date,steps,distance,runDistance,calories
        Пример: 2026-01-27,6120,4344,253,163
        """
        try:
            # Читаем CSV с правильным форматом
            df = pd.read_csv(file_path)

            # Переименовываем колонки для соответствия нашей схеме
            df = df.rename(columns={
                'date': 'date',
                'steps': 'steps',
                'calories': 'calories',
                'distance': 'distance'  # distance в метрах
            })
            
            # Добавляем недостающие колонки
            if 'heart_rate' not in df.columns:
                df['heart_rate'] = None
            if 'sleep' not in df.columns:
                df['sleep'] = None
            
            # Конвертируем distance из метров в километры (опционально)
            if 'distance' in df.columns:
                df['distance_km'] = df['distance'] / 1000
            
            return df
        except Exception as e:
            print(f"Ошибка парсинга ACTIVITY файла: {e}")
            return pd.DataFrame()
    
    def parse_activity_stage_csv(self, file_path: str) -> pd.DataFrame:
        """
        Парсинг ACTIVITY_STAGE_*.csv
        Формат: date,start,stop,distance,calories,steps
        Это пошаговые данные в течение дня
        """
        try:
            df = pd.read_csv(file_path)
            
            # Группируем по дням для получения суммарных показателей
            daily_stats = df.groupby('date').agg({
                'steps': 'sum',
                'calories': 'sum',
                'distance': 'sum'
            }).reset_index()
            
            daily_stats['source'] = 'activity_stage'
            return daily_stats
        except Exception as e:
            print(f"Ошибка парсинга ACTIVITY_STAGE файла: {e}")
            return pd.DataFrame()
    
    def parse_heartrate_csv(self, file_path: str) -> pd.DataFrame:
        """
        Парсинг HEARTRATE_*.csv
        Формат: time,heartRate
        Пример: 2026-02-03 06:06:31+0000,73
        """
        try:
            df = pd.read_csv(file_path)
            
            # Извлекаем дату из временной метки
            df['date'] = pd.to_datetime(df['time']).dt.date
            
            # Вычисляем средний пульс за день
            daily_hr = df.groupby('date')['heartRate'].agg(['mean', 'min', 'max']).reset_index()
            daily_hr.columns = ['date', 'heart_rate_avg', 'heart_rate_min', 'heart_rate_max']
            
            return daily_hr
        except Exception as e:
            print(f"Ошибка парсинга HEARTRATE файла: {e}")
            return pd.DataFrame()
    
    def parse_heartrate_auto_csv(self, file_path: str) -> pd.DataFrame:
        """
        Парсинг HEARTRATE_AUTO_*.csv
        Формат: date,time,heartRate или date,heartRate
        """
        try:
            # Пробуем разные форматы
            df = pd.read_csv(file_path, header=None, names=['date', 'time', 'heartRate'])
            
            if 'time' in df.columns:
                # Если есть колонка времени, группируем по датам
                df['date'] = pd.to_datetime(df['date']).dt.date
                daily_hr = df.groupby('date')['heartRate'].mean().reset_index()
            else:
                # Если только дата и пульс
                df.columns = ['date', 'heartRate']
                daily_hr = df
            
            return daily_hr
        except Exception as e:
            print(f"Ошибка парсинга HEARTRATE_AUTO файла: {e}")
            return pd.DataFrame()
    
    def parse_sleep_csv(self, file_path: str) -> pd.DataFrame:
        """
        Парсинг SLEEP_MINUTE_*.csv
        Формат: date,time,stage,hr,respiratory_rate
        """
        try:
            df = pd.read_csv(file_path)
            
            # Анализируем сон по датам
            if {'deepSleepTime', 'shallowSleepTime', 'REMTime'}.issubset(df.columns):
                sleep_df = df.copy()
                for column in ['deepSleepTime', 'shallowSleepTime', 'REMTime']:
                    sleep_df[column] = pd.to_numeric(sleep_df[column], errors='coerce').fillna(0)

                sleep_df['total_sleep_hours'] = (
                    sleep_df['deepSleepTime'] +
                    sleep_df['shallowSleepTime'] +
                    sleep_df['REMTime']
                ) / 60
                sleep_df['deep_sleep_hours'] = sleep_df['deepSleepTime'] / 60
                sleep_df['light_sleep_hours'] = sleep_df['shallowSleepTime'] / 60
                sleep_df['rem_sleep_hours'] = sleep_df['REMTime'] / 60

                return sleep_df[[
                    'date',
                    'total_sleep_hours',
                    'light_sleep_hours',
                    'deep_sleep_hours',
                    'rem_sleep_hours'
                ]]

            sleep_stats = []
            
            for date in df['date'].unique():
                day_data = df[df['date'] == date]
                
                # Считаем время в разных стадиях сна
                light_sleep = len(day_data[day_data['stage'] == 'LIGHT'])
                deep_sleep = len(day_data[day_data['stage'] == 'DEEP'])
                rem_sleep = len(day_data[day_data['stage'] == 'REM'])
                
                total_sleep_minutes = light_sleep + deep_sleep + rem_sleep
                
                sleep_stats.append({
                    'date': date,
                    'total_sleep_hours': total_sleep_minutes / 60,
                    'light_sleep_hours': light_sleep / 60,
                    'deep_sleep_hours': deep_sleep / 60,
                    'rem_sleep_hours': rem_sleep / 60,
                    'avg_heart_rate': day_data['hr'].mean() if 'hr' in day_data.columns else None
                })
            
            return pd.DataFrame(sleep_stats)
        except Exception as e:
            print(f"Ошибка парсинга SLEEP файла: {e}")
            return pd.DataFrame()
    
    def parse_user_profile_csv(self, file_path: str) -> Dict:
        """
        Парсинг SPORT_*.csv с профилем пользователя
        Формат: userId,gender,height,weight,nickName,avatar,birthday
        """
        try:
            df = pd.read_csv(file_path)
            if len(df) > 0:
                user = df.iloc[0].to_dict()
                
                # Конвертируем в наш формат UserProfile
                profile = {
                    'userId': str(user.get('userId', '')),
                    'gender': 'male' if user.get('gender') == 1 else 'female',
                    'height': float(user.get('height', 0)),
                    'weight': float(user.get('weight', 0)),
                    'birthday': user.get('birthday', ''),
                    'nickName': user.get('nickName', '')
                }
                return profile
            return {}
        except Exception as e:
            print(f"Ошибка парсинга профиля: {e}")
            return {}
    
    def merge_all_health_data(self, user_id: str, files: Dict[str, str]) -> List[HealthDataPoint]:
        """
        Объединяет данные из всех CSV файлов в единый датасет
        
        files: словарь вида {
            'activity': 'path/to/ACTIVITY.csv',
            'heartrate': 'path/to/HEARTRATE.csv',
            'sleep': 'path/to/SLEEP.csv',
            'profile': 'path/to/SPORT_profile.csv'
        }
        """
        all_data = {}

        def as_file_list(value):
            if not value:
                return []
            return value if isinstance(value, list) else [value]
        
        # 1. Парсим активность
        for activity_file in as_file_list(files.get('activity')):
            activity_df = self.parse_activity_csv(activity_file)
            for _, row in activity_df.iterrows():
                date = str(row['date'])
                if date not in all_data:
                    all_data[date] = {'date': date}
                all_data[date]['steps'] = row.get('steps', 0)
                all_data[date]['calories'] = row.get('calories', 0)
                all_data[date]['distance'] = row.get('distance', 0) / 1000  # в км
        
        # 2. Парсим пульс
        for heartrate_file in as_file_list(files.get('heartrate')):
            hr_df = self.parse_heartrate_csv(heartrate_file)
            for _, row in hr_df.iterrows():
                date = str(row['date'])
                if date not in all_data:
                    all_data[date] = {'date': date}
                all_data[date]['heart_rate'] = row.get('heart_rate_avg', 0)
        
        # 3. Парсим сон
        for sleep_file in as_file_list(files.get('sleep')):
            sleep_df = self.parse_sleep_csv(sleep_file)
            for _, row in sleep_df.iterrows():
                date = str(row['date'])
                if date not in all_data:
                    all_data[date] = {'date': date}
                all_data[date]['sleep'] = row.get('total_sleep_hours', 0)
        
        # Конвертируем в список HealthDataPoint
        health_data = []
        for date, data in sorted(all_data.items()):
            health_data.append(HealthDataPoint(
                date=str(date),
                steps=int(data.get('steps', 0)),
                calories=float(data.get('calories', 0)),
                heart_rate=int(data.get('heart_rate', 0)) if data.get('heart_rate') else None,
                distance=float(data.get('distance', 0)),
                sleep=float(data.get('sleep', 0)) if data.get('sleep') else None
            ))
        
        return health_data
        

import pandas as pd
import numpy as np
from typing import Dict, List, Optional, Any
from datetime import datetime

# Предполагаем, что UserProfile импортируется из другого модуля
# Если нет, создаем класс или используем Dict
try:
    from app.models.user import UserProfile
except ImportError:
    # Если импорт не работает, создаем заглушку
    class UserProfile:
        def __init__(self, **kwargs):
            for key, value in kwargs.items():
                setattr(self, key, value)

def calculate_bmi(height_cm: float, weight_kg: float) -> float:
    """Расчет BMI"""
    if height_cm <= 0 or weight_kg <= 0:
        return 0
    height_m = height_cm / 100
    return weight_kg / (height_m ** 2)

def analyze_metrics(df: pd.DataFrame, age: int) -> Dict:
    """Анализ метрик с учетом возрастных норм"""
    analysis = {}
    
    # Анализ шагов
    if 'steps' in df.columns:
        steps_data = df[df['steps'] > 0]['steps']
        if not steps_data.empty:
            avg_steps = steps_data.mean()
            analysis['steps'] = {
                "value": float(avg_steps),
                "total": float(df['steps'].sum()),
                "status": "good" if avg_steps >= 8000 else "average" if avg_steps >= 5000 else "low",
                "message": get_steps_message(avg_steps)
            }
    
    # Анализ пульса
    if 'heart_rate' in df.columns:
        hr_data = df[df['heart_rate'] > 0]['heart_rate']
        if not hr_data.empty:
            avg_hr = hr_data.mean()
            min_hr = hr_data.min()
            max_hr = hr_data.max()
            
            analysis['heart_rate'] = {
                "value": float(avg_hr),
                "min": float(min_hr),
                "max": float(max_hr),
                "status": get_hr_status(avg_hr, age),
                "message": get_hr_message(avg_hr, age)
            }
    
    # Анализ калорий
    if 'calories' in df.columns:
        cal_data = df[df['calories'] > 0]['calories']
        if not cal_data.empty:
            avg_cal = cal_data.mean()
            analysis['calories'] = {
                "value": float(avg_cal),
                "total": float(df['calories'].sum()),
                "status": "normal" if 100 <= avg_cal <= 700 else "abnormal",
                "message": get_calories_message(avg_cal)
            }
    
    # Анализ сна
    if 'sleep' in df.columns:
        sleep_data = df[df['sleep'] > 0]['sleep']
        if not sleep_data.empty:
            avg_sleep = sleep_data.mean()
            analysis['sleep'] = {
                "value": float(avg_sleep),
                "status": "good" if 7 <= avg_sleep <= 9 else "average" if 6 <= avg_sleep < 7 else "low",
                "message": get_sleep_message(avg_sleep)
            }
    
    # Анализ дистанции
    if 'distance' in df.columns:
        dist_data = df[df['distance'] > 0]['distance']
        if not dist_data.empty:
            avg_dist = dist_data.mean()
            analysis['distance'] = {
                "value": float(avg_dist),
                "total": float(df['distance'].sum()),
                "message": f"Средняя дистанция: {avg_dist:.2f} км"
            }
    
    return analysis

def get_steps_message(steps: float) -> str:
    """Сообщение о шагах"""
    if steps >= 10000:
        return "🏆 Отличная активность! Более 10000 шагов в день."
    elif steps >= 8000:
        return "👍 Хорошая активность! Близко к цели в 10000 шагов."
    elif steps >= 5000:
        return "👌 Средняя активность. Старайтесь больше ходить."
    else:
        return "⚠️ Низкая активность. Рекомендуется больше двигаться."


def get_hr_status(hr: float, age: int) -> str:
    """Статус пульса по возрасту"""
    if 60 <= hr <= 80:
        return "excellent"
    elif 50 <= hr < 60 or 80 < hr <= 100:
        return "good"
    else:
        return "attention"

def get_hr_message(hr: float, age: int) -> str:
    """Сообщение о пульсе"""
    if 60 <= hr <= 70:
        return f"❤️ Отличный пульс! Средний показатель: {hr:.0f} уд/мин."
    elif 70 < hr <= 80:
        return f"❤️ Хороший пульс: {hr:.0f} уд/мин."
    elif hr > 80:
        return f"❤️ Пульс выше нормы: {hr:.0f} уд/мин. Рекомендуется кардио."
    else:
        return f"❤️ Пульс ниже нормы: {hr:.0f} уд/мин."

def get_calories_message(cal: float) -> str:
    """Сообщение о калориях"""
    if 200 <= cal <= 500:
        return f"🔥 Хороший расход калорий: {cal:.0f} ккал."
    elif 500 < cal <= 700:
        return f"🔥 Повышенный расход калорий: {cal:.0f} ккал."
    elif 100 <= cal < 200:
        return f"🔥 Умеренный расход калорий: {cal:.0f} ккал."
    else:
        return f"🔥 Обратите внимание на уровень активности: {cal:.0f} ккал."

def get_sleep_message(sleep: float) -> str:
    """Сообщение о сне"""
    if 7 <= sleep <= 8:
        return f"😴 Отличный сон! {sleep:.1f} часов - идеально."
    elif 8 < sleep <= 9:
        return f"😴 Хороший сон: {sleep:.1f} часов."
    elif 6 <= sleep < 7:
        return f"😴 Достаточно сна: {sleep:.1f} часов."
    else:
        return f"😴 Недостаточно сна: {sleep:.1f} часов. Старайтесь спать больше."

def personalize_recommendations(
    user_profile: Any,  # Pydantic модель UserProfile
    health_history: Optional[List] = None,
    goal: Optional[str] = None
) -> Dict:
    """
    Персонализирует рекомендации на основе данных пользователя и метрик здоровья
    Аргументы:
        user_profile: объект UserProfile с данными пользователя
        health_history: история здоровья (опционально)
        goal: цель пользователя (опционально)
    """
    # Формируем рекомендации
    recommendations = {
        "daily_goals": {},
        "tips": [],
        "warnings": [],
        "personalized": []
    }
    
    # Получаем данные из объекта UserProfile (используем getattr для безопасного доступа)
    age = getattr(user_profile, 'age', 30)
    gender = getattr(user_profile, 'gender', None)
    height = getattr(user_profile, 'height', None)
    weight = getattr(user_profile, 'weight', None)
    fitness_level = getattr(user_profile, 'fitness_level', 'beginner')
    
    print(f"👤 Персонализация для пользователя: age={age}, gender={gender}, goal={goal}")
    
    # На основе возраста
    if age < 18:
        recommendations['personalized'].append("👦 В вашем возрасте важно не перегружать организм. Фокусируйтесь на технике упражнений.")
    elif age > 40:
        recommendations['personalized'].append("👴 Уделите внимание суставам и восстановлению. Добавьте растяжку.")
    
    # На основе пола
    if gender == "female":
        recommendations['personalized'].append("👩 Учитывайте менструальный цикл при планировании нагрузок.")
    elif gender == "male":
        recommendations['personalized'].append("👨 Уделите внимание восстановлению после тренировок.")
    
    # На основе BMI
    if height and weight:
        bmi = calculate_bmi(height, weight)
        if bmi > 25:
            recommendations['personalized'].append("⚖️ С учетом вашего веса, начните с низкоударных тренировок.")
        elif bmi < 18.5:
            recommendations['personalized'].append("⚖️ Вам нужно набрать массу. Сделайте акцент на силовых тренировках и регулярном восстановлении.")
    
    # На основе цели
    if goal:
        if goal == "lose_weight":
            recommendations['personalized'].append("🎯 Для снижения веса: контролируйте калории и добавьте кардио.")
            recommendations['daily_goals']['calories'] = "дефицит 300-500 ккал"
            recommendations['daily_goals']['steps'] = 10000
        elif goal == "gain_mass":
            recommendations['personalized'].append("🎯 Для набора массы: увеличьте белок и силовые тренировки.")
            recommendations['daily_goals']['protein'] = "1.6-2.2г на кг веса"
        elif goal == "maintain":
            recommendations['personalized'].append("🎯 Для поддержания формы: баланс cardio и силовых.")
            recommendations['daily_goals']['steps'] = 8000
    
    # На основе уровня подготовки
    if fitness_level == 'beginner':
        recommendations['tips'].append("🌟 Начинайте с малого: 15-20 минут тренировок, постепенно увеличивая нагрузку")
    elif fitness_level == 'advanced':
        recommendations['tips'].append("💪 Добавьте вариативность в тренировки, чтобы избежать плато")
    
    # На основе истории здоровья (если есть)
    if health_history and len(health_history) > 0:
        try:
            steps_values = []
            for record in health_history:
                if isinstance(record, dict) and 'steps' in record:
                    steps_values.append(record['steps'])
            
            if steps_values:
                avg_steps = sum(steps_values) / len(steps_values)
                if avg_steps < 5000:
                    recommendations['personalized'].append(f"👣 Ваша средняя активность ({avg_steps:.0f} шагов) низкая. Начните с прогулок по 30 минут.")
                elif avg_steps < 8000:
                    recommendations['personalized'].append(f"👣 Хорошая активность ({avg_steps:.0f} шагов), но можно увеличить до 10000.")
                else:
                    recommendations['personalized'].append(f"👣 Отличная активность ({avg_steps:.0f} шагов)! Так держать!")
        except Exception as e:
            print(f"Ошибка при анализе истории: {e}")
    
    # Общие советы
    recommendations['tips'].append("💧 Пейте 1.5-2 литра воды в день")
    recommendations['tips'].append("😴 Спите 7-9 часов для восстановления")
    
    # Добавляем предупреждения на основе возраста
    if age > 60:
        recommendations['warnings'].append("Проконсультируйтесь с врачом перед началом интенсивных тренировок")
    
    if bmi > 30 if 'bmi' in locals() else False:
        recommendations['warnings'].append("Избыточный вес может создавать нагрузку на суставы")
    
    return recommendations

def generate_weekly_plan(goal: str, user_profile: Optional[Any] = None) -> Dict:
    """
    Генерация недельного плана тренировок
    Аргументы:
        goal: цель (lose_weight, gain_mass, maintain)
        user_profile: профиль пользователя (опционально)
    """
    
    # Базовые планы для разных целей
    plans = {
        "lose_weight": {
            "monday": "🏃 Кардио 30 мин + силовая тренировка (приседания, отжимания)",
            "tuesday": "🚶 Активная ходьба 60 мин + растяжка",
            "wednesday": "⚡ Интервальная тренировка 25 мин",
            "thursday": "🧘 Восстановление: йога/растяжка 30 мин",
            "friday": "🏋️ Кардио 30 мин + силовая (выпады, планка)",
            "saturday": "👨‍👩‍👧‍👦 Активность с семьей/друзьями",
            "sunday": "😴 Отдых или легкая прогулка"
        },
        "gain_mass": {
            "monday": "💪 Верх тела: жим, тяга, подтягивания (3 подхода по 8-10)",
            "tuesday": "🚴 Кардио легкое 20 мин",
            "wednesday": "🦵 Ноги: приседания, выпады (3 подхода по 10-12)",
            "thursday": "😴 Отдых",
            "friday": "💪 Верх тела + пресс (3 подхода по 10-12)",
            "saturday": "🏊 Активное восстановление",
            "sunday": "😴 Полный отдых"
        },
        "maintain": {
            "monday": "🔄 Круговая тренировка всего тела",
            "tuesday": "🏃 Кардио 30 мин умеренной интенсивности",
            "wednesday": "🏋️ Силовая тренировка: базовые упражнения",
            "thursday": "🧘 Йога/пилатес 45 мин",
            "friday": "⚡ Интервалы: 20 мин HIIT",
            "saturday": "🚶 Активный отдых",
            "sunday": "😴 Отдых"
        }
    }
    
    # Получаем план для цели или возвращаем план для поддержания
    plan = plans.get(goal, plans["maintain"]).copy()
    
    # Персонализация на основе возраста (если есть профиль)
    if user_profile:
        age = getattr(user_profile, 'age', 30)
        
        if age < 18:
            # Для подростков - меньше интенсивности
            for day, activity in plan.items():
                if "интенсив" in activity.lower() or "HIIT" in activity:
                    plan[day] = activity.replace("интенсив", "умеренную").replace("HIIT", "легкое кардио")
        elif age > 50:
            # Для пожилых - больше восстановления
            for day, activity in plan.items():
                if "силовая" in activity.lower() or "подход" in activity.lower():
                    plan[day] = activity + " (облегченный вариант)"
        
        # Добавляем дополнительные поля с рекомендациями
        fitness_level = getattr(user_profile, 'fitness_level', 'beginner')
        if fitness_level == 'beginner':
            plan['recommendation'] = "🌟 Начинайте с комфортного темпа, делайте больше перерывов"
        elif fitness_level == 'advanced':
            plan['recommendation'] = "💪 Увеличьте интенсивность, добавляйте дополнительные подходы"
    
    # Добавляем информацию о цели
    plan['goal'] = goal
    plan['focus'] = {
        "lose_weight": "Снижение веса",
        "gain_mass": "Набор мышечной массы",
        "maintain": "Поддержание формы"
    }.get(goal, "Общее оздоровление")
    
    return plan
