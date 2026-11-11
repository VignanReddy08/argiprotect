import os
from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from .config import settings, UPLOADS_DIR, SAMPLE_DIR
from .database import init_db
from .api.endpoints import health, predict, scans, analytics, devices, recommendations, diseases

# Initialize Database and Seed Data
init_db()

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Hybrid AI-Based Smart Farming Platform for Real-Time Crop Disease Detection & Precision Spraying",
    version="2.4.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount Static Directories for Images
app.mount("/uploads", StaticFiles(directory=str(UPLOADS_DIR)), name="uploads")
app.mount("/sample_images", StaticFiles(directory=str(SAMPLE_DIR)), name="sample_images")

# Mount API Routers
app.include_router(health.router, prefix="/api")
app.include_router(predict.router, prefix="/api")
app.include_router(scans.router, prefix="/api")
app.include_router(analytics.router, prefix="/api")
app.include_router(devices.router, prefix="/api")
app.include_router(recommendations.router, prefix="/api")
app.include_router(diseases.router, prefix="/api")

@app.get("/")
def root():
    return {
        "service": "AgriShield AI Smart Farming API",
        "status": "online",
        "documentation": "/docs",
        "edge_platform": "Jetson Nano / Raspberry Pi 4",
        "version": "2.4.0"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
