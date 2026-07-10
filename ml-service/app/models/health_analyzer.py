import pandas as pd
import numpy as np
from datetime import datetime
from typing import Dict
from app.api.schemas import AnalysisRequest
from app.models.anomaly_detector import detect_anomalies
from app.utils.data_processor import calculate_bmi, analyze_metrics
from app.services.openai_client import HealthOpenAIClient

def get_bmi_category(bmi: float) -> str:
    """Определение категории BMI"""
    if bmi < 18.5:
        return "underweight"
    elif bmi < 25:
        return "normal"
    elif bmi < 30:
        return "overweight"
    else:
        return "obese"

def get_health_message(score: int) -> str:
    """Получение сообщения на основе health score"""
    if score >= 80:
        return "Отличное состояние здоровья! 🎉"
    elif score >= 60:
        return "Хорошее состояние, есть области для улучшения. 👍"
    elif score >= 40:
        return "Средние показатели, рекомендуется заняться здоровьем. 💪"
    else:
        return "Требуется внимание к здоровью. Рекомендуется консультация специалиста. 🩺"

def calculate_health_score(bmi: float, analysis: Dict, anomalies: Dict, df: pd.DataFrame) -> int:
    """Улучшенный расчет health score"""
    score = 70  # базовый
    
    # BMI (0-20 баллов)
    if 18.5 <= bmi <= 24.9:
        score += 20
    elif 25 <= bmi <= 29.9:
        score += 10
    else:
        score -= 10
    
    # Шаги (0-20 баллов)
    if 'steps' in analysis:
        avg_steps = analysis['steps']['value']
        if avg_steps >= 10000:
            score += 20
        elif avg_steps >= 8000:
            score += 15
        elif avg_steps >= 5000:
            score += 10
        elif avg_steps >= 3000:
            score += 5
    
    # Пульс (0-20 баллов)
    if 'heart_rate' in analysis:
        avg_hr = analysis['heart_rate']['value']
        if 60 <= avg_hr <= 70:
            score += 20
        elif 70 < avg_hr <= 80 or 50 <= avg_hr < 60:
            score += 15
        elif 80 < avg_hr <= 100:
            score += 10
        else:
            score -= 5
    
    # Сон (0-20 баллов)
    if 'sleep' in df.columns and not df['sleep'].isna().all():
        avg_sleep = df['sleep'].mean()
        if 7 <= avg_sleep <= 9:
            score += 20
        elif 6 <= avg_sleep < 7 or 9 < avg_sleep <= 10:
            score += 10
        elif avg_sleep > 0:
            score += 5
    
    # Аномалии (штраф)
    if anomalies["total"] > 0:
        score -= min(15, anomalies["total"] * 3)
    
    return max(0, min(100, score))

def generate_recommendation(bmi: float, analysis: Dict, health_score: int, df: pd.DataFrame) -> str:
    """Улучшенная генерация рекомендаций"""
    recommendations = []
    
    # По BMI
    bmi_category = get_bmi_category(bmi)
    if bmi_category == "underweight":
        recommendations.append("⚖️ Рекомендуется набрать массу. Сделайте акцент на силовых тренировках и регулярном восстановлении.")
    elif bmi_category == "overweight":
        recommendations.append("⚖️ Рекомендуется снизить вес. Добавьте кардио-тренировки.")
    elif bmi_category == "obese":
        recommendations.append("⚖️ Настоятельно рекомендуется снизить вес. Проконсультируйтесь с врачом.")
    
    # По шагам
    if 'steps' in analysis:
        avg_steps = analysis['steps']['value']
        if avg_steps < 5000:
            recommendations.append(f"👣 Мало шагов ({avg_steps:.0f}/день). Старайтесь ходить больше, цель - 8000-10000 шагов.")
        elif avg_steps < 8000:
            recommendations.append(f"👣 Хорошая активность ({avg_steps:.0f}/день), но можно увеличить до 10000.")
    
    # По пульсу
    if 'heart_rate' in analysis:
        avg_hr = analysis['heart_rate']['value']
        if avg_hr > 80:
            recommendations.append(f"❤️ Пульс ({avg_hr:.0f} уд/мин) выше нормы. Добавьте кардио-тренировки для укрепления сердца.")
        elif avg_hr < 55:
            recommendations.append(f"❤️ Пульс ({avg_hr:.0f} уд/мин) ниже нормы. Хорошая кардио-форма, но следите за самочувствием.")
    
    # По сну
    if 'sleep' in df.columns and not df['sleep'].isna().all():
        avg_sleep = df['sleep'].mean()
        if avg_sleep < 7:
            recommendations.append(f"😴 Недостаточно сна ({avg_sleep:.1f} ч). Старайтесь спать 7-9 часов.")
        elif avg_sleep > 10:
            recommendations.append(f"😴 Много сна ({avg_sleep:.1f} ч). Возможно, нужно больше активности днем.")
    
    # По калориям
    if 'calories' in analysis:
        avg_cal = analysis['calories']['value']
        if avg_cal < 100:
            recommendations.append(f"🔥 Низкий расход калорий ({avg_cal:.0f} ккал). Добавьте легкую активность: прогулку, разминку или короткую тренировку.")
        elif avg_cal > 700:
            recommendations.append(f"🔥 Высокий расход калорий ({avg_cal:.0f} ккал). Запланируйте восстановление и следите за самочувствием.")
    
    if not recommendations:
        if health_score >= 80:
            return "🌟 Отличные показатели! Продолжайте в том же духе и следите за регулярностью."
        else:
            return "👍 Все показатели в норме, но есть потенциал для улучшения."
    
    return " ".join(recommendations)

def build_data_quality(df: pd.DataFrame) -> Dict:
    """Summarize which metrics were actually present in uploaded CSV files."""
    metric_labels = {
        "steps": "Шаги",
        "calories": "Расход",
        "heart_rate": "Пульс",
        "sleep": "Сон",
        "distance": "Дистанция",
    }

    metric_days = {}
    for metric in metric_labels:
        if metric in df.columns:
            metric_days[metric] = int((df[metric].fillna(0) > 0).sum())
        else:
            metric_days[metric] = 0

    available_metrics = [
        label for metric, label in metric_labels.items()
        if metric_days.get(metric, 0) > 0
    ]
    missing_metrics = [
        label for metric, label in metric_labels.items()
        if metric_days.get(metric, 0) == 0
    ]

    return {
        "totalDays": int(len(df)),
        "metricDays": metric_days,
        "availableMetrics": available_metrics,
        "missingMetrics": missing_metrics,
        "hasRealData": any(days > 0 for days in metric_days.values()),
    }

async def analyze_health_data(request: AnalysisRequest):
    """Analyze health data and generate the final JSON response with OpenAI."""

    df = pd.DataFrame([item.model_dump() for item in request.healthData])
    df = df.fillna(0)
    data_quality = build_data_quality(df)

    bmi = calculate_bmi(request.userProfile.height, request.userProfile.weight)
    analysis = analyze_metrics(df, request.userProfile.age)
    anomalies = detect_anomalies(df)
    health_score = calculate_health_score(bmi, analysis, anomalies, df)

    data_stats = {
        "total_days": len(df),
        "date_range": {
            "from": df['date'].min() if not df.empty else None,
            "to": df['date'].max() if not df.empty else None
        }
    }

    local_recommendation = generate_recommendation(bmi, analysis, health_score, df)
    bmi_category = get_bmi_category(bmi)
    ai_result = await HealthOpenAIClient().generate_health_analysis(
        user_profile=request.userProfile.model_dump(),
        bmi=round(bmi, 2),
        bmi_category=bmi_category,
        analysis=analysis,
        anomalies=anomalies,
        local_health_score=health_score,
        local_recommendation=local_recommendation,
        data_stats=data_stats,
        health_data_sample=df.tail(14).to_dict(orient="records"),
    )

    return {
        "success": True,
        "healthScore": int(ai_result["healthScore"]),
        "bmi": round(bmi, 2),
        "bmiCategory": bmi_category,
        "analysis": analysis,
        "anomalies": anomalies,
        "recommendation": ai_result["recommendation"],
        "message": ai_result["message"],
        "aiInsights": {
            "keyInsights": ai_result["keyInsights"],
            "risks": ai_result["risks"],
        },
        "data_stats": data_stats,
        "dataQuality": data_quality,
        "timestamp": datetime.now().isoformat()
    }
