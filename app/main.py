# main.py
from contextlib import asynccontextmanager
import os
import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

# 引入路由
from api.v1.projects import api_router_projects
# 事件處理器註冊
from core.event_bus import event_bus
from services.handlers import notification_handler, audit_handler, payment_handler, project_storage_handler

# 預留未來環境變數讀取
load_dotenv()
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup logic
    event_bus.subscribe("project_created", project_storage_handler)
    event_bus.subscribe("project_status_changed", notification_handler)
    event_bus.subscribe("project_status_changed", audit_handler)
    event_bus.subscribe("project_status_changed", payment_handler)
    print("Event handlers registered.")
    yield
    # Shutdown logic can go here

app = FastAPI(title="TrustCase Freelance Platform API", lifespan=lifespan)

# 設定 CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 註冊 Router
app.include_router(api_router_projects, prefix="/api/v1")

@app.get("/")
async def root():
    return {
        "message": "TrustCase API Server is running",
        "database_connected": SUPABASE_URL is not None
    }

if __name__ == "__main__":
    print("--- DEBUG: Starting Uvicorn on 0.0.0.0:8000 ---")
    # Host 0.0.0.0 allows access from external network/host machine
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)