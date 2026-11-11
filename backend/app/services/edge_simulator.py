import random
import datetime
from typing import Dict, Any, List
from ..config import settings

class EdgeDeviceSimulator:
    def __init__(self):
        self.simulator_enabled = settings.EDGE_SIMULATOR_ENABLED
        self.last_sync = datetime.datetime.utcnow() - datetime.timedelta(minutes=3)
        self.cloud_status = "Simulated Local Cloud Gateway" if not settings.AWS_ENABLED else "AWS Cloud Connected"

    def get_live_telemetry(self, device_id: str, device_type: str) -> Dict[str, Any]:
        """Generates realistic operational telemetry for edge devices"""
        now = datetime.datetime.utcnow()
        if "jetson" in device_type.lower():
            cpu = round(random.uniform(22.0, 36.5), 1)
            mem = round(random.uniform(41.0, 48.0), 1)
            temp = round(random.uniform(44.0, 49.5), 1)
            latency = round(random.uniform(39.0, 47.5), 1)
        elif "raspberry" in device_type.lower():
            cpu = round(random.uniform(15.0, 28.0), 1)
            mem = round(random.uniform(30.0, 38.0), 1)
            temp = round(random.uniform(39.0, 43.5), 1)
            latency = round(random.uniform(175.0, 195.0), 1)
        else:
            cpu = round(random.uniform(10.0, 20.0), 1)
            mem = round(random.uniform(25.0, 32.0), 1)
            temp = round(random.uniform(37.0, 41.0), 1)
            latency = round(random.uniform(16.0, 24.0), 1)

        return {
            "device_id": device_id,
            "status": "Online",
            "cpu_percent": cpu,
            "memory_percent": mem,
            "temperature_c": temp,
            "latency_ms": latency,
            "last_ping": now.isoformat(),
            "cloud_sync_state": "Synced",
        }

    def get_cloud_metrics(self) -> Dict[str, Any]:
        now = datetime.datetime.utcnow()
        return {
            "aws_connected": settings.AWS_ENABLED,
            "cloud_mode": "AWS Live Connected" if settings.AWS_ENABLED else "Simulated Cloud Gateway (Local Capstone Mode)",
            "s3_bucket": settings.AWS_S3_BUCKET_NAME,
            "dynamodb_table": settings.AWS_DYNAMODB_TABLE,
            "sync_status": "Synchronized (Zero Lag)",
            "last_sync_time": self.last_sync.strftime("%Y-%m-%d %H:%M:%S UTC"),
            "queue_depth": 0,
            "data_transferred_mb": 42.8,
            "encryption": "AES-256 (In-Transit & At-Rest)"
        }

    def toggle_simulator(self) -> bool:
        self.simulator_enabled = not self.simulator_enabled
        return self.simulator_enabled

edge_simulator = EdgeDeviceSimulator()
