from fastapi import FastAPI, File, UploadFile, HTTPException, BackgroundTasks
from typing import List, Dict, Any
from datetime import datetime
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from app.api import endpoints
import os

app = FastAPI(title="Health AI ML Service")

allowed_origins = [origin.strip() for origin in os.getenv("ALLOWED_ORIGINS", "*").split(",") if origin.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=allowed_origins != ["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

upload_dir = os.path.join(os.getenv("TMPDIR", "data"), "raw") if os.getenv("VERCEL") else "data/raw"
os.makedirs(upload_dir, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=upload_dir), name="uploads")

# Подключаем роутеры
app.include_router(endpoints.router, prefix="/api")

# Также добавляем корневые маршруты для совместимости с Express
@app.get("/")
async def root():
    return await endpoints.root()

@app.get("/health")
async def health_check():
    return await endpoints.health_check()

@app.post("/upload-multiple")
async def upload_multiple(files: List[UploadFile] = File(...)):
    return await endpoints.upload_multiple_files(files)

@app.post("/analyze")
async def analyze_endpoint(request: Dict[str, Any], background_tasks: BackgroundTasks):
    return await endpoints.analyze(request, background_tasks)

if __name__ == "__main__":
    import uvicorn
    PORT = 8000
    HOST = "0.0.0.0"
    

    import socket
    hostname = socket.gethostname()
    SERVER_URL = socket.gethostbyname(hostname)

    
    print("=" * 50)
    print("🚀 ЗАПУСК HEALTH ML СЕРВИСА")
    print("=" * 50)
    print(f"📡 Локально: http://localhost:{PORT}")
    print(f"📡 В сети:   http://{SERVER_URL}:{PORT}")
    print(f"📌 Документация: http://localhost:{PORT}/docs")
    print(f"📁 Файлы сохраняются в: {os.path.abspath('data/raw')}")
    print("📋 Поддерживаются только CSV файлы")
    print("=" * 50)
    
    uvicorn.run(
        "main:app", 
        host=HOST,
        port=PORT,
        reload=True
    )
