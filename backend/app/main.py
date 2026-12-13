from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.core.config import settings
from app.api import auth, incidents

# Database schema is managed exclusively through Alembic migrations.
app = FastAPI(title="SafePulse Agent API", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=settings.allowed_origins,
                   allow_credentials=True, allow_methods=["*"], allow_headers=["*"])
Path("uploads").mkdir(exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")
app.include_router(auth.router)
app.include_router(incidents.router)

@app.get("/health", tags=["Health"])
def health():
    return {"status": "ok", "service": "SafePulse Agent"}
