import datetime
from fastapi import APIRouter
from ...schemas import HealthStatusResponse
from ...services.ml_service import ml_service
from ...config import settings

router = APIRouter(tags=["Health"])

@router.get("/health", response_model=HealthStatusResponse)
def get_health_status():
    return HealthStatusResponse(
        status="healthy",
        project="AgriShield AI - Hybrid Edge-Cloud Smart Farming Platform",
        version="2.4.0",
        ai_engine="MobileNetV2 (Quantized INT8 / OpenCV Edge Pipeline)",
        database="SQLite (SQLAlchemy ORM with PostgreSQL Migration Path)",
        edge_platform="NVIDIA Jetson / Raspberry Pi 4 Abstraction Layer",
        cloud_status="Simulated AWS S3 & DynamoDB Gateway" if not settings.AWS_ENABLED else "AWS Production Live",
        timestamp=datetime.datetime.utcnow()
    )
