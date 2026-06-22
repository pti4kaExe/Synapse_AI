from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime

class UserProfile(BaseModel):
    userId: Optional[str] = None
    name: str
    age: int
    height: float
    weight: float
    gender: str
    healthGoal: str

class HealthDataPoint(BaseModel):
    date: str
    steps: Optional[int] = 0
    calories: Optional[float] = 0
    heart_rate: Optional[int] = 0
    distance: Optional[float] = 0
    sleep: Optional[float] = 0

class AnalysisRequest(BaseModel):
    userId: str
    userProfile: UserProfile
    healthData: List[HealthDataPoint]

class RecommendationRequest(BaseModel):
    goal: str
    userProfile: UserProfile
    healthHistory: List[Dict[str, Any]]

class AnalysisResponse(BaseModel):
    success: bool
    healthScore: int
    bmi: float
    bmiCategory: str
    analysis: Dict
    anomalies: Dict
    recommendation: str
    message: str
    timestamp: str

class RecommendationResponse(BaseModel):
    success: bool
    goal: str
    recommendations: List[str]
    weeklyPlan: Dict[str, str]
    personalized: bool
    message: str