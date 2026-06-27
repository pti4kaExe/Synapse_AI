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
    OPENAI_API_KEY: Optional[str] = os.getenv("OPENAI_API_KEY")
    OPENAI_MODEL: str = os.getenv("OPENAI_MODEL", "gpt-4.1-mini")
    
    # Пути к данным
    DATA_DIR: str = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data")
    NORMS_FILE: str = os.path.join(DATA_DIR, "norms.csv")
    USER_PROFILES_FILE: str = os.path.join(DATA_DIR, "user_profiles.csv")

config = Config()
