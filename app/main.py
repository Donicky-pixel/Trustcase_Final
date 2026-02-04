# main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import os
from dotenv import load_dotenv

# 預留未來環境變數讀取
load_dotenv()
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")

# 引入路由
from api.v1.projects import api_router_projects

app = FastAPI(title="TrustCase Freelance Platform API")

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
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)