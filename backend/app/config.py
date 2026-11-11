import os
from pathlib import Path
from pydantic import BaseModel

BASE_DIR = Path(__file__).resolve().parent.parent
UPLOADS_DIR = BASE_DIR / "uploads"
SAMPLE_DIR = BASE_DIR / "sample_images"
MODELS_DIR = BASE_DIR / "models"

UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
SAMPLE_DIR.mkdir(parents=True, exist_ok=True)
MODELS_DIR.mkdir(parents=True, exist_ok=True)

class Settings(BaseModel):
    PROJECT_NAME: str = os.getenv("PROJECT_NAME", "AgriShield AI - Smart Farming Platform")
    DATABASE_URL: str = os.getenv("DATABASE_URL", f"sqlite:///{BASE_DIR}/agrishield.db")
    EDGE_SIMULATOR_ENABLED: bool = os.getenv("EDGE_SIMULATOR_ENABLED", "True").lower() in ("true", "1")
    EDGE_DEVICE_ID: str = os.getenv("EDGE_DEVICE_ID", "EDGE-JETSON-NX-01")
    EDGE_DEVICE_NAME: str = os.getenv("EDGE_DEVICE_NAME", "Jetson Nano 4GB AI Edge Node")
    AWS_ENABLED: bool = os.getenv("AWS_ENABLED", "False").lower() in ("true", "1")
    AWS_REGION: str = os.getenv("AWS_REGION", "us-east-1")
    AWS_S3_BUCKET_NAME: str = os.getenv("AWS_S3_BUCKET_NAME", "agrishield-crop-scans-demo")
    AWS_DYNAMODB_TABLE: str = os.getenv("AWS_DYNAMODB_TABLE", "agrishield-scan-telemetry")
    MODEL_PATH: str = os.getenv("MODEL_PATH", str(MODELS_DIR / "mobilenetv2_crop.onnx"))
    CONFIDENCE_THRESHOLD: float = float(os.getenv("CONFIDENCE_THRESHOLD", "0.70"))
    CORS_ORIGINS: list[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:8000",
        "http://127.0.0.1:8000",
        "*",
    ]

settings = Settings()
