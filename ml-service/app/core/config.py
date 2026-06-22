import os
from typing import Optional

class Config:
    APP_NAME: str = "Health AI ML Service"
    VERSION: str = "1.0.0"
    HOST: str = os.getenv("HOST", "0.0.0.0")
    PORT: int = int(os.getenv("PORT", 8000))
    DEBUG: bool = os.getenv("DEBUG", "True").lower() == "true"
    
    # Пути к данным
    DATA_DIR: str = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data")
    NORMS_FILE: str = os.path.join(DATA_DIR, "norms.csv")
    USER_PROFILES_FILE: str = os.path.join(DATA_DIR, "user_profiles.csv")

config = Config()