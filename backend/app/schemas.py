import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field

class PredictionResponse(BaseModel):
    scan_id: str
    crop: str
    predicted_class: str
    scientific_name: Optional[str] = None
    confidence: float
    confidence_percent: float
    health_status: str  # Healthy, Diseased, Uncertain
    severity_score: float
    severity_level: str  # None, Mild, Moderate, Severe
    lesion_coverage_percent: float
    chlorophyll_index: float
    model_name: str
    inference_mode: str
    inference_time_ms: float
    edge_device_id: str
    cloud_synced: bool
    image_url: str
    annotated_image_url: Optional[str] = None
    created_at: datetime.datetime
    
    # Recommendation summary
    recommended_action: str
    spray_chemical: Optional[str] = None
    spray_dosage: Optional[str] = None
    spray_volume: Optional[str] = None
    urgency: str
    
    # Agronomic info
    symptoms: Optional[str] = None
    preventive_measures: Optional[str] = None
    organic_control: Optional[str] = None
    chemical_control: Optional[str] = None
    
    # Quantitative features extracted by OpenCV
    features: Optional[Dict[str, Any]] = None


class ScanItem(BaseModel):
    id: int
    scan_id: str
    image_url: str
    annotated_image_url: Optional[str] = None
    crop_type: str
    predicted_class: str
    scientific_name: Optional[str] = None
    confidence: float
    health_status: str
    severity_level: str
    severity_score: float
    lesion_coverage_percent: float
    inference_mode: str
    inference_time_ms: float
    edge_device_id: str
    created_at: datetime.datetime
    recommended_action: Optional[str] = None
    spray_chemical: Optional[str] = None
    urgency: str

    class Config:
        from_attributes = True


class ScanDetail(ScanItem):
    chlorophyll_index: float
    model_name: str
    cloud_synced: bool
    spray_dosage: Optional[str] = None
    spray_volume: Optional[str] = None
    notes: Optional[str] = None


class AnalyticsOverview(BaseModel):
    total_scans: int
    healthy_count: int
    diseased_count: int
    uncertain_count: int
    overall_health_rate: float
    active_alerts: int
    avg_confidence: float
    avg_inference_latency_ms: float
    edge_devices_active: int
    last_cloud_sync: str


class DiseaseDistributionItem(BaseModel):
    name: str
    count: int
    percentage: float
    crop: str
    color: str


class TimelineItem(BaseModel):
    date: str
    healthy: int
    diseased: int
    total: int


class CropWiseCount(BaseModel):
    crop: str
    healthy: int
    diseased: int
    total: int


class ConfidenceBucket(BaseModel):
    range: str
    count: int


class ModelBenchmarkMetric(BaseModel):
    model_name: str
    architecture: str
    accuracy_percent: float
    precision_percent: float
    recall_percent: float
    f1_score_percent: float
    latency_jetson_ms: float
    latency_rpi4_ms: float
    model_size_mb: float
    parameters_million: float


class AnalyticsDiseases(BaseModel):
    distribution: List[DiseaseDistributionItem]
    timeline: List[TimelineItem]
    crop_counts: List[CropWiseCount]
    confidence_distribution: List[ConfidenceBucket]
    model_benchmarks: List[ModelBenchmarkMetric]


class DeviceStatusItem(BaseModel):
    id: int
    device_id: str
    name: str
    device_type: str
    ip_address: str
    status: str
    cpu_percent: float
    memory_percent: float
    temperature_c: float
    last_ping: datetime.datetime
    last_inference_time_ms: float
    total_inferences: int
    firmware_version: str
    is_simulated: bool

    class Config:
        from_attributes = True


class SystemLogItem(BaseModel):
    id: int
    timestamp: datetime.datetime
    level: str
    source: str
    message: str
    details: Optional[str] = None

    class Config:
        from_attributes = True


class EdgeCloudStatusResponse(BaseModel):
    devices: List[DeviceStatusItem]
    edge_simulator_enabled: bool
    aws_cloud_connected: bool
    aws_cloud_mode: str  # Simulated Gateway, Live AWS Connected, Offline
    s3_bucket: str
    dynamodb_table: str
    last_sync_time: str
    sync_status: str
    recent_logs: List[SystemLogItem]
    latency_history: List[Dict[str, Any]]


class SprayPlanRequest(BaseModel):
    plot_name: str = "Plot A - North Acre"
    crop: str = "Tomato"
    disease_detected: str = "Tomato Early Blight"
    severity_percent: float = Field(default=25.0, ge=0.0, le=100.0)
    field_area_ha: float = Field(default=2.5, gt=0.0)
    equipment_type: str = "Boom Sprayer"  # Boom Sprayer, Drone Hexacopter, Backpack Sprayer
    weather_temperature_c: float = 24.0
    weather_wind_speed_kmh: float = 6.5
    weather_humidity_percent: float = 68.0


class SprayPlanResponse(BaseModel):
    plan_id: str
    plot_name: str
    crop: str
    target_condition: str
    urgency: str
    urgency_badge_color: str
    recommendation_summary: str
    chemical_prescription: Dict[str, Any]
    application_parameters: Dict[str, Any]
    weather_suitability: Dict[str, Any]
    variable_rate_prescription: List[Dict[str, Any]]
    hardware_status: str
    hardware_note: str


class HealthStatusResponse(BaseModel):
    status: str
    project: str
    version: str
    ai_engine: str
    database: str
    edge_platform: str
    cloud_status: str
    timestamp: datetime.datetime
