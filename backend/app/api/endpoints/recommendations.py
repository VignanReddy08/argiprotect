from typing import List, Dict, Any
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ...database import get_db
from ...models import DiseaseKnowledge
from ...schemas import SprayPlanRequest, SprayPlanResponse
from ...services.recommendation_service import generate_field_spraying_plan

router = APIRouter(tags=["Precision Spraying Recommendations"])

@router.get("/recommendations")
def get_recommendation_guidelines(db: Session = Depends(get_db)):
    """Returns general agronomic precision-spraying guidelines and safety intervals."""
    diseases = db.query(DiseaseKnowledge).all()
    
    guidelines = []
    for d in diseases:
        guidelines.append({
            "disease_id": d.disease_id,
            "crop": d.crop,
            "name": d.name,
            "pathogen_type": d.pathogen_type,
            "severity_risk": d.severity_risk,
            "chemical_control": d.chemical_control,
            "organic_control": d.organic_control,
            "preventive_measures": d.preventive_measures,
        })

    return {
        "guidelines": guidelines,
        "general_spraying_rules": [
            "Never apply systemic fungicides during wind speeds exceeding 12 km/h to avoid spray drift.",
            "Do not spray if ambient temperature exceeds 30°C to minimize evaporative loss and foliage burn.",
            "Always maintain minimum 7-day Pre-Harvest Interval (PHI) for chemical applications.",
            "Rotate chemical fungicide FRAC groups (e.g. FRAC 4 vs FRAC 11) to avoid pathogen resistance build-up.",
            "Use medium droplet spectrum (250-350 µm) for optimal leaf canopy penetration."
        ],
        "hardware_integration_note": "Spraying hardware (drones, smart boom sprayers) is connected via simulated IoT MQTT telemetry for this capstone implementation."
    }

@router.post("/recommendations/field-plan", response_model=SprayPlanResponse)
def create_field_plan(payload: SprayPlanRequest):
    """
    Computes a tailored variable-rate field spraying plan based on plot area,
    detected disease, canopy severity percentage, and microclimate parameters.
    """
    plan = generate_field_spraying_plan(
        plot_name=payload.plot_name,
        crop=payload.crop,
        disease_detected=payload.disease_detected,
        severity_percent=payload.severity_percent,
        field_area_ha=payload.field_area_ha,
        equipment_type=payload.equipment_type,
        weather_temperature_c=payload.weather_temperature_c,
        weather_wind_speed_kmh=payload.weather_wind_speed_kmh,
        weather_humidity_percent=payload.weather_humidity_percent
    )
    return plan
