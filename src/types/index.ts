export interface PredictionResponse {
  scan_id: str;
  crop: string;
  predicted_class: string;
  scientific_name?: string;
  confidence: number;
  confidence_percent: number;
  health_status: 'Healthy' | 'Diseased' | 'Uncertain';
  severity_score: number;
  severity_level: 'None' | 'Mild' | 'Moderate' | 'Severe';
  lesion_coverage_percent: number;
  chlorophyll_index: number;
  model_name: string;
  inference_mode: string;
  inference_time_ms: number;
  edge_device_id: string;
  cloud_synced: boolean;
  image_url: string;
  annotated_image_url?: string;
  created_at: string;
  recommended_action: string;
  spray_chemical?: string;
  spray_dosage?: string;
  spray_volume?: string;
  urgency: 'Low' | 'Medium' | 'High' | 'Critical';
  symptoms?: string;
  preventive_measures?: string;
  organic_control?: string;
  chemical_control?: string;
  features?: Record<string, any>;
}

type str = string;

export interface ScanItem {
  id: number;
  scan_id: string;
  image_url: string;
  annotated_image_url?: string;
  crop_type: string;
  predicted_class: string;
  scientific_name?: string;
  confidence: number;
  health_status: 'Healthy' | 'Diseased' | 'Uncertain';
  severity_level: string;
  severity_score: number;
  lesion_coverage_percent: number;
  inference_mode: string;
  inference_time_ms: number;
  edge_device_id: string;
  created_at: string;
  recommended_action?: string;
  spray_chemical?: string;
  urgency: string;
}

export interface ScanDetail extends ScanItem {
  chlorophyll_index: number;
  model_name: string;
  cloud_synced: boolean;
  spray_dosage?: string;
  spray_volume?: string;
  notes?: string;
}

export interface AnalyticsOverview {
  total_scans: number;
  healthy_count: number;
  diseased_count: number;
  uncertain_count: number;
  overall_health_rate: number;
  active_alerts: number;
  avg_confidence: number;
  avg_inference_latency_ms: number;
  edge_devices_active: number;
  last_cloud_sync: string;
}

export interface DiseaseDistributionItem {
  name: string;
  count: number;
  percentage: number;
  crop: string;
  color: string;
}

export interface TimelineItem {
  date: string;
  healthy: number;
  diseased: number;
  total: number;
}

export interface CropWiseCount {
  crop: string;
  healthy: number;
  diseased: number;
  total: number;
}

export interface ConfidenceBucket {
  range: string;
  count: number;
}

export interface ModelBenchmarkMetric {
  model_name: string;
  architecture: string;
  accuracy_percent: number;
  precision_percent: number;
  recall_percent: number;
  f1_score_percent: number;
  latency_jetson_ms: number;
  latency_rpi4_ms: number;
  model_size_mb: number;
  parameters_million: number;
}

export interface AnalyticsDiseases {
  distribution: DiseaseDistributionItem[];
  timeline: TimelineItem[];
  crop_counts: CropWiseCount[];
  confidence_distribution: ConfidenceBucket[];
  model_benchmarks: ModelBenchmarkMetric[];
}

export interface DeviceStatusItem {
  id: number;
  device_id: string;
  name: string;
  device_type: string;
  ip_address: string;
  status: string;
  cpu_percent: number;
  memory_percent: number;
  temperature_c: number;
  last_ping: string;
  last_inference_time_ms: number;
  total_inferences: number;
  firmware_version: string;
  is_simulated: boolean;
}

export interface SystemLogItem {
  id: number;
  timestamp: string;
  level: string;
  source: string;
  message: string;
  details?: string;
}

export interface EdgeCloudStatusResponse {
  devices: DeviceStatusItem[];
  edge_simulator_enabled: boolean;
  aws_cloud_connected: boolean;
  aws_cloud_mode: string;
  s3_bucket: string;
  dynamodb_table: string;
  last_sync_time: string;
  sync_status: string;
  recent_logs: SystemLogItem[];
  latency_history: { inference: string; jetson: number; rpi4: number }[];
}

export interface DiseaseKnowledge {
  id: number;
  disease_id: string;
  crop: string;
  name: string;
  scientific_name?: string;
  pathogen_type: string;
  symptoms: string;
  causes: string;
  preventive_measures: string;
  chemical_control: string;
  organic_control: string;
  severity_risk: string;
}

export interface SprayPlanRequest {
  plot_name: string;
  crop: string;
  disease_detected: string;
  severity_percent: number;
  field_area_ha: number;
  equipment_type: string;
  weather_temperature_c: number;
  weather_wind_speed_kmh: number;
  weather_humidity_percent: number;
}

export interface SprayPlanResponse {
  plan_id: string;
  plot_name: string;
  crop: string;
  target_condition: string;
  urgency: string;
  urgency_badge_color: string;
  recommendation_summary: string;
  chemical_prescription: {
    active_chemical: string;
    base_rate: string;
    total_product_required: string;
    total_carrier_volume: string;
    pre_harvest_interval_days: number;
    re_entry_interval_hours: number;
    savings_vs_blanket_percent: number;
  };
  application_parameters: {
    equipment: string;
    recommended_nozzle: string;
    droplet_spectrum: string;
    operating_pressure_bar: number;
    recommended_ground_speed_kmh: number;
  };
  weather_suitability: {
    is_favorable: boolean;
    temperature_c: number;
    wind_speed_kmh: number;
    humidity_percent: number;
    drift_risk: string;
    advisory: string;
  };
  variable_rate_prescription: {
    zone_id: string;
    area_ha: number;
    severity_range: string;
    application_rate_percent: number;
    target_dosage: string;
    status: string;
  }[];
  hardware_status: string;
  hardware_note: string;
}
