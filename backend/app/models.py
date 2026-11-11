import datetime
from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, Text
from sqlalchemy.orm import declarative_base

Base = declarative_base()

class ScanRecord(Base):
    __tablename__ = "scans"

    id = Column(Integer, primary_key=True, index=True)
    scan_id = Column(String(64), unique=True, index=True, nullable=False)
    image_filename = Column(String(255), nullable=False)
    image_url = Column(String(255), nullable=False)
    annotated_image_url = Column(String(255), nullable=True)
    crop_type = Column(String(64), nullable=False, default="Tomato")
    predicted_class = Column(String(128), nullable=False)
    scientific_name = Column(String(128), nullable=True)
    confidence = Column(Float, nullable=False)
    health_status = Column(String(32), nullable=False)  # Healthy, Diseased, Uncertain
    severity_score = Column(Float, nullable=False, default=0.0)  # 0.0 - 100.0
    severity_level = Column(String(32), nullable=False, default="None")  # None, Mild, Moderate, Severe
    lesion_coverage_percent = Column(Float, nullable=False, default=0.0)
    chlorophyll_index = Column(Float, nullable=False, default=0.85)
    model_name = Column(String(128), nullable=False, default="MobileNetV2-Quantized-v2.1")
    inference_mode = Column(String(64), nullable=False, default="Edge Inference")
    inference_time_ms = Column(Float, nullable=False, default=45.0)
    edge_device_id = Column(String(64), nullable=False, default="EDGE-JETSON-NX-01")
    cloud_synced = Column(Boolean, nullable=False, default=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow, index=True)
    notes = Column(Text, nullable=True)
    
    # Recommendation details
    recommended_action = Column(Text, nullable=True)
    spray_chemical = Column(String(128), nullable=True)
    spray_dosage = Column(String(128), nullable=True)
    spray_volume = Column(String(64), nullable=True)
    urgency = Column(String(32), nullable=False, default="Low")  # Low, Medium, High, Critical


class EdgeDevice(Base):
    __tablename__ = "edge_devices"

    id = Column(Integer, primary_key=True, index=True)
    device_id = Column(String(64), unique=True, index=True, nullable=False)
    name = Column(String(128), nullable=False)
    device_type = Column(String(64), nullable=False)  # NVIDIA Jetson Nano, Raspberry Pi 4 Model B
    ip_address = Column(String(64), nullable=False, default="192.168.1.120")
    status = Column(String(32), nullable=False, default="Online")  # Online, Offline, Busy, Degraded
    cpu_percent = Column(Float, nullable=False, default=24.5)
    memory_percent = Column(Float, nullable=False, default=42.0)
    temperature_c = Column(Float, nullable=False, default=46.2)
    last_ping = Column(DateTime, default=datetime.datetime.utcnow)
    last_inference_time_ms = Column(Float, nullable=False, default=48.2)
    total_inferences = Column(Integer, nullable=False, default=1420)
    firmware_version = Column(String(32), nullable=False, default="v2.4.1-edge")
    is_simulated = Column(Boolean, nullable=False, default=True)


class DiseaseKnowledge(Base):
    __tablename__ = "disease_knowledge"

    id = Column(Integer, primary_key=True, index=True)
    disease_id = Column(String(64), unique=True, index=True, nullable=False)
    crop = Column(String(64), nullable=False, index=True)
    name = Column(String(128), nullable=False)
    scientific_name = Column(String(128), nullable=True)
    pathogen_type = Column(String(64), nullable=False)  # Fungal, Bacterial, Viral, Healthy, Physiological
    symptoms = Column(Text, nullable=False)
    causes = Column(Text, nullable=False)
    preventive_measures = Column(Text, nullable=False)
    chemical_control = Column(Text, nullable=False)
    organic_control = Column(Text, nullable=False)
    severity_risk = Column(String(32), nullable=False, default="Medium")


class SystemLog(Base):
    __tablename__ = "system_logs"

    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow, index=True)
    level = Column(String(16), nullable=False, default="INFO")  # INFO, WARNING, ERROR, SUCCESS
    source = Column(String(32), nullable=False, default="EdgeDevice")  # EdgeDevice, CloudSync, MLService, SprayEngine
    message = Column(String(255), nullable=False)
    details = Column(Text, nullable=True)
