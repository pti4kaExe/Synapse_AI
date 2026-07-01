import os
from typing import Optional
from dotenv import load_dotenv

ENV_FILE = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), ".env")
load_dotenv(ENV_FILE)

class Config:
    APP_NAME: str = "Health AI ML Service"
    VERSION: str = "1.0.0"
    HOST: str = os.getenv("HOST", "0.0.0.0")
    PORT: int = int(os.getenv("PORT", 8000))
    DEBUG: bool = os.getenv("DEBUG", "True").lower() == "true"
    DEEPSEEK_API_KEY: Optional[str] = os.getenv("DEEPSEEK_API_KEY")
    DEEPSEEK_BASE_URL: str = os.getenv("DEEPSEEK_BASE_URL", "https://api.deepseek.com")
    DEEPSEEK_MODEL: str = os.getenv("DEEPSEEK_MODEL", "deepseek-v4-flash")
    DEEPSEEK_THINKING: str = os.getenv("DEEPSEEK_THINKING", "disabled")
    
    # Пути к данным
    DATA_DIR: str = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data")
    NORMS_FILE: str = os.path.join(DATA_DIR, "norms.csv")
    USER_PROFILES_FILE: str = os.path.join(DATA_DIR, "user_profiles.csv")

config = Config()
