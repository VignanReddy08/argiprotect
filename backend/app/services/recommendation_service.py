import uuid
from typing import Dict, Any


def generate_recommendations(
    crop: str,
    predicted_class: str,
    health_status: str,
    confidence: float,
    severity_score: float,
    severity_level: str,
) -> Dict[str, Any]:
    """Synthesizes crop-specific agronomic recommendations for Indian farming conditions."""
    if health_status == "Uncertain" or confidence < 0.70:
        return {
            "recommended_action": (
                "Confidence is below 70%. Hold chemical spraying and capture a clear photo of the leaf "
                "under diffused daylight against a plain background before deciding treatment."
            ),
            "spray_chemical": "Hold Spraying",
            "spray_dosage": "N/A",
            "spray_volume": "N/A",
            "urgency": "Medium",
            "reason": "Prevents unnecessary chemical spend and wrong fungicide selection.",
            "hardware_note": "Verify diagnosis before mixing tank solution.",
        }

    if health_status == "Healthy":
        return {
            "recommended_action": (
                f"{crop} foliage looks healthy with strong chlorophyll density. No fungicide or bactericide spray needed. "
                "Continue balanced basal/top-dress nutrition and regular field scouting every 5-7 days."
            ),
            "spray_chemical": "None (Healthy Foliage)",
            "spray_dosage": "N/A",
            "spray_volume": "N/A",
            "urgency": "Low",
            "reason": "Healthy crop canopy does not benefit from preventive chemical sprays.",
            "hardware_note": "No chemical discharge required.",
        }

    pred_lower = predicted_class.lower()

    # Paddy diseases
    if "blast" in pred_lower:
        return {
            "recommended_action": (
                "Paddy Leaf Blast detected. Drain excess standing water if severe, avoid excess urea top-dressing, "
                "and apply Tricyclazole 75% WP or Isoprothiolane 40% EC promptly to protect neck and panicle stages."
            ),
            "spray_chemical": "Tricyclazole 75% WP (Beam)",
            "spray_dosage": "300 g / ha (0.6 g / L)",
            "spray_volume": "500 L / ha",
            "urgency": "Critical" if severity_level == "Severe" else "High",
            "reason": "Tricyclazole inhibits melanin biosynthesis in Magnaporthe oryzae and prevents neck blast.",
            "hardware_note": "Ensure uniform coverage across upper leaf blades during morning or late evening.",
        }

    if "bacterial leaf blight" in pred_lower or "paddy bacterial" in pred_lower:
        return {
            "recommended_action": (
                "Paddy Bacterial Leaf Blight (BLB) detected. Temporarily drain field water for 3-4 days, "
                "stop nitrogen application, and spray Streptocycline tank-mixed with Copper Oxychloride."
            ),
            "spray_chemical": "Streptocycline + Copper Oxychloride 50% WP",
            "spray_dosage": "150 g Streptocycline + 1.25 kg Copper / ha",
            "spray_volume": "500 L / ha",
            "urgency": "High",
            "reason": "Bactericide combination suppresses Xanthomonas oryzae spread across irrigated plots.",
            "hardware_note": "Avoid spraying during strong winds to prevent cross-bund drift.",
        }

    if "brown spot" in pred_lower:
        return {
            "recommended_action": (
                "Paddy Brown Spot detected (often linked to low potassium/zinc). Spray Mancozeb 75% WP or "
                "Propiconazole 25% EC and supplement potash/zinc sulfate in soil management."
            ),
            "spray_chemical": "Mancozeb 75% WP / Propiconazole 25% EC",
            "spray_dosage": "1.25 kg / ha (2.5 g / L)",
            "spray_volume": "500 L / ha",
            "urgency": "Medium" if severity_level == "Mild" else "High",
            "reason": "Arrests Bipolaris oryzae spotting and preserves grain-filling leaf area.",
            "hardware_note": "Standard flat-fan nozzle at 2.8-3.0 bar pressure.",
        }

    # Mirchi (Chilli) diseases
    if "leaf curl" in pred_lower:
        return {
            "recommended_action": (
                "Leaf Curl (Murda) symptoms detected. Viral spread is driven by thrips and whiteflies. "
                "Uproot severely stunted plants, install yellow/blue sticky traps, and spray vector control."
            ),
            "spray_chemical": "Imidacloprid 17.8% SL or Diafenthiuron 50% WP + Neem Oil",
            "spray_dosage": "250 mL / ha (0.5 mL / L) + 3 mL/L Neem",
            "spray_volume": "500 L / ha",
            "urgency": "Critical" if severity_level != "Mild" else "High",
            "reason": "Halts whitefly and thrips vectors that transmit Begomovirus across Mirchi and Tomato rows.",
            "hardware_note": "Direct spray toward leaf undersides where thrips and whiteflies congregate.",
        }

    if "anthracnose" in pred_lower:
        return {
            "recommended_action": (
                "Mirchi Anthracnose / Die-Back detected. Remove infected twigs/pods and spray Azoxystrobin + "
                "Difenoconazole or Carbendazim + Mancozeb to stop concentric fruit and leaf rot."
            ),
            "spray_chemical": "Azoxystrobin 18.2% + Difenoconazole 11.4% SC",
            "spray_dosage": "500 mL / ha (1.0 mL / L)",
            "spray_volume": "500 L / ha",
            "urgency": "High",
            "reason": "Systemic strobilurin-triazole blend controls Colletotrichum capsici before pod infection.",
            "hardware_note": "Use hollow-cone nozzle for dense chilli canopy penetration.",
        }

    if "cercospora" in pred_lower or "tikka" in pred_lower:
        return {
            "recommended_action": (
                f"{predicted_class} detected. Apply Carbendazim 12% + Mancozeb 63% WP (Saaf) or Hexaconazole "
                "to prevent premature defoliation and preserve pod/peg development."
            ),
            "spray_chemical": "Carbendazim 12% + Mancozeb 63% WP",
            "spray_dosage": "1.0 kg / ha (2.0 g / L)",
            "spray_volume": "500 L / ha",
            "urgency": "Medium" if severity_level == "Mild" else "High",
            "reason": "Combines systemic curative and contact protective action against Cercospora spores.",
            "hardware_note": "Spray evenly across lower and middle foliage.",
        }

    # Cotton diseases
    if "cotton bacterial" in pred_lower or "bacterial spot" in pred_lower:
        return {
            "recommended_action": (
                f"{predicted_class} detected. Spray Copper Oxychloride 50% WP mixed with Streptocycline. "
                "Avoid intercultural operations while foliage is wet."
            ),
            "spray_chemical": "Copper Oxychloride 50% WP + Streptocycline",
            "spray_dosage": "1.25 kg Copper + 100 g Streptocycline / ha",
            "spray_volume": "500 L / ha",
            "urgency": "High",
            "reason": "Controls Xanthomonas angular leaf lesions and prevents boll rot spread.",
            "hardware_note": "Medium droplet spray (250-350 µm) across mid-to-upper canopy.",
        }

    if "alternaria" in pred_lower or "early blight" in pred_lower:
        if severity_level == "Mild":
            return {
                "recommended_action": (
                    f"{predicted_class} detected at mild onset. Prune heavily affected lower leaves and apply "
                    "protective Mancozeb 75% WP or Chlorothalonil 75% WP."
                ),
                "spray_chemical": "Mancozeb 75% WP",
                "spray_dosage": "1.25 kg / ha (2.5 g / L)",
                "spray_volume": "450 L / ha",
                "urgency": "High",
                "reason": "Prevents Alternaria conidia from spreading upward during humid weather.",
                "hardware_note": "Target lower and middle canopy at 3.0 bar pressure.",
            }
        return {
            "recommended_action": (
                f"Moderate to severe {predicted_class} detected. Apply systemic dual-action Azoxystrobin + "
                "Difenoconazole and avoid evening overhead irrigation."
            ),
            "spray_chemical": "Azoxystrobin + Difenoconazole (Amistar Top)",
            "spray_dosage": "500 mL / ha (1.0 mL / L)",
            "spray_volume": "500 L / ha",
            "urgency": "High",
            "reason": "Translaminar activity stops established mycelial lesions.",
            "hardware_note": "Uniform canopy spray with hollow-cone or flat-fan nozzles.",
        }

    if "late blight" in pred_lower:
        return {
            "recommended_action": (
                "Late Blight (Phytophthora infestans) spreads rapidly in cool, cloudy, humid weather. "
                "Apply Metalaxyl-M 4% + Mancozeb 64% WP or Cymoxanil + Mancozeb within 24 hours."
            ),
            "spray_chemical": "Metalaxyl-M 4% + Mancozeb 64% WP (Ridomil Gold)",
            "spray_dosage": "1.25 kg / ha (2.5 g / L)",
            "spray_volume": "500 L / ha",
            "urgency": "Critical",
            "reason": "Stops aggressive oomycete sporulation before full canopy collapse.",
            "hardware_note": "Prioritize affected rows and border strips immediately.",
        }

    if "rust" in pred_lower:
        return {
            "recommended_action": (
                "Wheat Brown Leaf Rust detected. Spray Propiconazole 25% EC (Tilt) or Tebuconazole "
                "at early pustule appearance to protect flag leaf grain filling."
            ),
            "spray_chemical": "Propiconazole 25% EC (Tilt)",
            "spray_dosage": "500 mL / ha (1.0 mL / L)",
            "spray_volume": "500 L / ha",
            "urgency": "High",
            "reason": "Triazole fungicide halts Puccinia triticina urediniospore spread on the flag leaf.",
            "hardware_note": "Boom or knapsack flat-fan nozzle pass across rust foci.",
        }

    if "turcicum" in pred_lower:
        return {
            "recommended_action": (
                "Maize Turcicum Leaf Blight detected. Apply Mancozeb 75% WP or Azoxystrobin + Propiconazole "
                "before lesions reach the cob-leaf level."
            ),
            "spray_chemical": "Mancozeb 75% WP / Azoxystrobin",
            "spray_dosage": "1.25 kg / ha (2.5 g / L)",
            "spray_volume": "500 L / ha",
            "urgency": "Medium" if severity_level == "Mild" else "High",
            "reason": "Protects upper photosynthetic leaves critical for cob weight.",
            "hardware_note": "High-clearance boom or drone pass.",
        }

    return {
        "recommended_action": (
            f"Targeted management advised for {predicted_class}. Remove heavily infected leaves and "
            "apply recommended protective copper or broad-spectrum fungicide."
        ),
        "spray_chemical": "Copper Oxychloride 50% WP",
        "spray_dosage": "1.25 kg / ha",
        "spray_volume": "450 L / ha",
        "urgency": "Medium",
        "reason": "Broad-spectrum protective barrier against foliar pathogens.",
        "hardware_note": "Standard sprayer calibration.",
    }


def _select_field_chemical(disease_low: str) -> tuple[str, float, str, int]:
    if "blast" in disease_low:
        return "Tricyclazole 75% WP (Beam)", 0.30, "kg", 500
    if "bacterial leaf blight" in disease_low or "paddy bacterial" in disease_low:
        return "Streptocycline + Copper Oxychloride 50% WP", 1.40, "kg", 500
    if "brown spot" in disease_low:
        return "Mancozeb 75% WP (Dithane M-45)", 1.25, "kg", 500
    if "leaf curl" in disease_low:
        return "Imidacloprid 17.8% SL + Neem Oil", 0.25, "L", 500
    if "anthracnose" in disease_low:
        return "Azoxystrobin + Difenoconazole SC", 0.50, "L", 500
    if "cercospora" in disease_low or "tikka" in disease_low:
        return "Carbendazim 12% + Mancozeb 63% WP", 1.00, "kg", 500
    if "rust" in disease_low:
        return "Propiconazole 25% EC (Tilt)", 0.50, "L", 500
    if "late blight" in disease_low:
        return "Metalaxyl-M + Mancozeb (Ridomil Gold)", 1.25, "kg", 500
    if "early blight" in disease_low or "alternaria" in disease_low or "turcicum" in disease_low:
        return "Mancozeb 75% WP / Azoxystrobin", 1.25, "kg", 450
    if "bacterial" in disease_low:
        return "Copper Oxychloride 50% WP + Streptocycline", 1.35, "kg", 500
    return "Copper Oxychloride 50% WP", 1.25, "kg", 450


def generate_field_spraying_plan(
    plot_name: str,
    crop: str,
    disease_detected: str,
    severity_percent: float,
    field_area_ha: float,
    equipment_type: str,
    weather_temperature_c: float,
    weather_wind_speed_kmh: float,
    weather_humidity_percent: float,
) -> Dict[str, Any]:
    """Generates a variable-rate field spraying plan tailored for Indian crops."""
    plan_id = f"PLAN-{uuid.uuid4().hex[:8].upper()}"
    disease_low = disease_detected.lower()

    if "healthy" in disease_low or severity_percent < 5:
        urgency = "Low"
    elif "late blight" in disease_low or "blast" in disease_low or severity_percent >= 40:
        urgency = "Critical"
    elif severity_percent >= 20:
        urgency = "High"
    else:
        urgency = "Medium"

    wind_ok = weather_wind_speed_kmh <= 12.0
    temp_ok = weather_temperature_c <= 33.0
    humidity_ok = weather_humidity_percent >= 35.0
    weather_suitable = wind_ok and temp_ok and humidity_ok

    drift_risk = (
        "Low"
        if weather_wind_speed_kmh < 8.0
        else ("Moderate" if weather_wind_speed_kmh <= 12.0 else "High — Delay Spraying")
    )

    if "healthy" in disease_low or severity_percent < 3:
        chem_name = "None Required (Healthy Foliage)"
        base_rate_per_ha = 0.0
        unit = "kg"
        water_l_per_ha = 0
        chemical_savings_percent = 100.0
    else:
        chem_name, base_rate_per_ha, unit, water_l_per_ha = _select_field_chemical(disease_low)
        chemical_savings_percent = 28.5

    # Variable-rate zones: 35% hotspot @ 120%, 45% buffer @ 80%, 20% healthy @ 0%
    vrs_factor = 0.78 if base_rate_per_ha > 0 else 0.0
    total_chemical_needed = round(base_rate_per_ha * field_area_ha * vrs_factor, 2)
    total_water_volume_l = round(water_l_per_ha * field_area_ha * vrs_factor, 0)

    vrs_zones = [
        {
            "zone_id": "Zone 1 — High-Infection Patch",
            "area_ha": round(field_area_ha * 0.35, 2),
            "severity_range": "35% - 60%",
            "application_rate_percent": 120 if base_rate_per_ha > 0 else 0,
            "target_dosage": f"{round(base_rate_per_ha * 1.2, 2)} {unit}/ha" if base_rate_per_ha > 0 else "0.0",
            "status": "Spot Curative Spray" if base_rate_per_ha > 0 else "No Spray",
        },
        {
            "zone_id": "Zone 2 — Surrounding Buffer",
            "area_ha": round(field_area_ha * 0.45, 2),
            "severity_range": "10% - 34%",
            "application_rate_percent": 80 if base_rate_per_ha > 0 else 0,
            "target_dosage": f"{round(base_rate_per_ha * 0.8, 2)} {unit}/ha" if base_rate_per_ha > 0 else "0.0",
            "status": "Protective Barrier" if base_rate_per_ha > 0 else "No Spray",
        },
        {
            "zone_id": "Zone 3 — Healthy Canopy",
            "area_ha": round(field_area_ha * 0.20, 2),
            "severity_range": "< 10%",
            "application_rate_percent": 0,
            "target_dosage": "0.0 (Skip)",
            "status": "Bypassed",
        },
    ]

    return {
        "plan_id": plan_id,
        "plot_name": plot_name,
        "crop": crop,
        "target_condition": disease_detected,
        "urgency": urgency,
        "urgency_badge_color": "red" if urgency in ["Critical", "High"] else "amber",
        "recommendation_summary": (
            f"Variable-rate spray schedule for {plot_name} ({field_area_ha} ha / {round(field_area_ha * 2.471, 1)} acres) "
            f"targeting {disease_detected}."
        ),
        "chemical_prescription": {
            "active_chemical": chem_name,
            "base_rate": f"{base_rate_per_ha} {unit}/ha" if base_rate_per_ha > 0 else "N/A",
            "total_product_required": f"{total_chemical_needed} {unit}" if base_rate_per_ha > 0 else "0",
            "total_carrier_volume": f"{int(total_water_volume_l)} L water",
            "pre_harvest_interval_days": 7,
            "re_entry_interval_hours": 24,
            "savings_vs_blanket_percent": chemical_savings_percent,
        },
        "application_parameters": {
            "equipment": equipment_type,
            "recommended_nozzle": "Hollow-Cone or Flat-Fan (XR11004)",
            "droplet_spectrum": "Medium (250 - 350 µm)",
            "operating_pressure_bar": 3.0,
            "recommended_ground_speed_kmh": 6.0 if equipment_type == "Boom Sprayer" else 14.0,
        },
        "weather_suitability": {
            "is_favorable": weather_suitable,
            "temperature_c": weather_temperature_c,
            "wind_speed_kmh": weather_wind_speed_kmh,
            "humidity_percent": weather_humidity_percent,
            "drift_risk": drift_risk,
            "advisory": (
                "Field weather is suitable for spraying (best applied 6:30–9:30 AM or 4:30–6:30 PM)."
                if weather_suitable
                else "Caution: High wind or heat increases drift and evaporation. Postpone spraying until calm."
            ),
        },
        "variable_rate_prescription": vrs_zones,
        "hardware_status": "Advisory Mode",
        "hardware_note": "Verify product label dilution and local KVK recommendations before tank mixing.",
    }
