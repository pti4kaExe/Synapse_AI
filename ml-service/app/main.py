import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from fastapi import FastAPI, HTTPException

from datetime import datetime
from app.api import endpoints
from app.core import config
from app.models import health_analyzer, recommender, anomaly_detector
from app.utils import data_processor

app = FastAPI(title="Health AI ML Service")

# Подключаем роутеры
app.include_router(endpoints.router, prefix="/api")

# Маршруты
@app.get("/")
def root():
    return {
        "service": "Health AI ML Service",
        "status": "running",
        "endpoints": {
            "/health": "GET - Health check",
            "/api/analyze": "POST - Analyze health data",
            "/api/recommend": "POST - Get recommendations"
        }
    }

@app.get("/health")
def health_check():
    return {"status": "healthy", "timestamp": datetime.now().isoformat()}

@app.post("/api/analyze")
async def analyze_health_data(request: endpoints.AnalysisRequest):
    """Анализ данных здоровья"""
    try:
        return await health_analyzer.analyze_health_data(request)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/recommend")
async def get_recommendations(request: endpoints.RecommendationRequest):
    """Получение рекомендаций по цели"""
    try:
        return await recommender.get_recommendations(request)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

