from pydantic import BaseModel, Field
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

class NutritionRequest(BaseModel):
    userProfile: UserProfile
    latestAnalysis: Optional[Dict[str, Any]] = None

class NutritionMeal(BaseModel):
    time: str
    title: str
    description: str
    calories: int
    protein: int
    tag: str

class NutritionMacro(BaseModel):
    protein: int
    fat: int
    carbs: int

class NutritionResponse(BaseModel):
    success: bool
    source: str
    calorieTarget: int
    macros: NutritionMacro
    waterTarget: float
    meals: List[NutritionMeal]
    advice: str
    disclaimer: str

class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    message: str
    userProfile: UserProfile
    analysisContext: Optional[Dict[str, Any]] = None
    chatHistory: List[ChatMessage] = Field(default_factory=list)

class ChatResponse(BaseModel):
    success: bool
    message: str
    timestamp: str

class WorkoutLinkRequest(BaseModel):
    url: str
    userProfile: UserProfile
    note: Optional[str] = None

class AuthRegisterRequest(BaseModel):
    name: str
    email: str
    password: str

class AuthLoginRequest(BaseModel):
    email: str
    password: str

class UserUpdateRequest(BaseModel):
    name: Optional[str] = None
    gender: Optional[str] = None
    age: Optional[str] = None
    weight: Optional[str] = None
    height: Optional[str] = None
    healthGoal: Optional[str] = None
    avatarUrl: Optional[str] = None

class AuthResponse(BaseModel):
    success: bool
    user: Dict[str, Any]
    token: str
    message: str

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
