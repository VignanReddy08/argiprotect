import datetime
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, Session
from .config import settings
from .models import Base, ScanRecord, EdgeDevice, DiseaseKnowledge, SystemLog

# SQLAlchemy engine
connect_args = {"check_same_thread": False} if settings.DATABASE_URL.startswith("sqlite") else {}
engine = create_engine(settings.DATABASE_URL, connect_args=connect_args, echo=False)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def init_db():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_data(db)
    finally:
        db.close()

def seed_data(db: Session):
    # 1. Seed Disease Knowledge Base
    if db.query(DiseaseKnowledge).count() == 0:
        diseases = [
            DiseaseKnowledge(
                disease_id="tomato_healthy",
                crop="Tomato",
                name="Healthy Tomato Leaf",
                scientific_name="Solanum lycopersicum",
                pathogen_type="Healthy",
                symptoms="Leaves exhibit uniform, vibrant green coloration with no necrotic lesions, chlorosis, or bacterial spotting. Leaf margins are smooth and turgid.",
                causes="Optimal irrigation, balanced macronutrient (N-P-K) levels, proper spacing, and adequate sun exposure.",
                preventive_measures="Maintain current drip irrigation scheduling, rotate crops annually, and ensure proper soil drainage and airflow through staking.",
                chemical_control="None required. Routine application of chemicals is unnecessary and harmful to beneficial entomofauna.",
                organic_control="Apply preventive neem oil foliar spray or compost tea once monthly to fortify natural plant cuticle immunity.",
                severity_risk="None"
            ),
            DiseaseKnowledge(
                disease_id="tomato_early_blight",
                crop="Tomato",
                name="Tomato Early Blight",
                scientific_name="Alternaria solani",
                pathogen_type="Fungal",
                symptoms="Dark brown to black necrotic spots with characteristic concentric rings ('target-board' or 'bullseye' pattern) primarily on older, lower foliage. Yellow chlorotic halos often surround lesions.",
                causes="Fungal pathogen Alternaria solani. Thrives in warm temperatures (24-29°C / 75-84°F) accompanied by high humidity, overhead sprinkler irrigation, or prolonged heavy dew.",
                preventive_measures="Prune lowest foliage (first 30 cm) to avoid splash-borne soil spores. Use drip irrigation. Mulch around plant bases to prevent soil splashing onto leaves.",
                chemical_control="Apply protective fungicides such as Chlorothalonil (2.0-2.5 g/L), Mancozeb (75% WP @ 2.0 g/L), or systemic Azoxystrobin upon early detection. Repeat every 7-10 days.",
                organic_control="Spray copper octanoate or Bacillus subtilis bio-fungicide at 7-day intervals. Remove and burn heavily infected lower foliage.",
                severity_risk="High"
            ),
            DiseaseKnowledge(
                disease_id="tomato_late_blight",
                crop="Tomato",
                name="Tomato Late Blight",
                scientific_name="Phytophthora infestans",
                pathogen_type="Oomycete / Fungal-like",
                symptoms="Rapidly expanding, irregular, water-soaked greenish-black lesions that turn brown and papery. In high humidity, white downy mold appears on the leaf underside.",
                causes="Phytophthora infestans. Favored by cool (15-20°C / 60-68°F), persistently wet, foggy or rainy weather. Capable of devastating entire fields within 7 to 10 days.",
                preventive_measures="Strict foliage moisture management, avoid overhead sprinkling, plant certified blight-resistant hybrids (e.g., Mountain Magic, Defiant), destroy cull piles.",
                chemical_control="Immediate intervention required: Apply Metalaxyl-M + Mancozeb (2.5 g/L) or Cymoxanil + Famoxadone. Ensure thorough coverage of both leaf surfaces. PHI: 7 days.",
                organic_control="Fixed copper fungicides (copper hydroxide / Bordeaux mixture) applied preventively before rain events. Heavily infected plants must be bagged and destroyed.",
                severity_risk="Critical"
            ),
            DiseaseKnowledge(
                disease_id="tomato_bacterial_spot",
                crop="Tomato",
                name="Tomato Bacterial Spot",
                scientific_name="Xanthomonas campestris pv. vesicatoria",
                pathogen_type="Bacterial",
                symptoms="Small (1-3 mm), dark brown to black circular lesions that appear water-soaked. Lesions may coalesce, causing blighted leaflets with ragged holes. Yellow halo commonly develops.",
                causes="Seed-borne bacterial pathogen Xanthomonas. Enters through natural stomata or wound openings created by wind-blown sand or mechanical pruning during wet conditions.",
                preventive_measures="Use hot water treated or certified disease-free seeds. Never work in wet fields. Clean and sanitize pruning tools with 10% bleach solution between rows.",
                chemical_control="Foliar spray with Copper Hydroxide combined with Mancozeb (acts synergistically to overcome copper-tolerant bacterial strains) or Streptomycin sulfate.",
                organic_control="Bio-bactericides containing Bacillus amyloliquefaciens strain D747 or bacteriophage formulations targeting Xanthomonas spp.",
                severity_risk="High"
            ),
            DiseaseKnowledge(
                disease_id="potato_early_blight",
                crop="Potato",
                name="Potato Early Blight",
                scientific_name="Alternaria solani",
                pathogen_type="Fungal",
                symptoms="Brown, angular necrotic spots with concentric rings delimited by leaf veins. Can cause premature defoliation and tuber dry rot.",
                causes="Fungal pathogen Alternaria solani. Accelerated by plant stress, alternating wet and dry foliage cycles, and low soil nitrogen levels.",
                preventive_measures="Adequate nitrogen fertilization, balanced irrigation, 3-year crop rotation with non-solanaceous crops.",
                chemical_control="Preventive applications of Mancozeb or Chlorothalonil; curative Difenoconazole + Azoxystrobin.",
                organic_control="Copper oxychloride spray combined with Trichoderma harzianum soil inoculation.",
                severity_risk="Medium"
            ),
            DiseaseKnowledge(
                disease_id="potato_late_blight",
                crop="Potato",
                name="Potato Late Blight",
                scientific_name="Phytophthora infestans",
                pathogen_type="Oomycete / Fungal-like",
                symptoms="Large, olive-green to dark brown lesions starting at leaf margins and tips. Lesions spread rapidly across petioles and stems.",
                causes="Phytophthora infestans spreading via windblown sporangia under wet, cool conditions.",
                preventive_measures="Use certified seed tubers, eliminate volunteer potato plants, hill soil high over tubers.",
                chemical_control="Systemic Dimethomorph or Fluopicolide mixed with protective contact fungicide.",
                organic_control="Preventive copper hydroxide applications prior to forecasted rain periods.",
                severity_risk="Critical"
            ),
            DiseaseKnowledge(
                disease_id="pepper_bell_bacterial_spot",
                crop="Pepper Bell",
                name="Pepper Bacterial Spot",
                scientific_name="Xanthomonas euvesicatoria",
                pathogen_type="Bacterial",
                symptoms="Small, slightly raised blister-like spots on underside of leaves; later turn brown with light tan centers, causing leaf drop.",
                causes="Warm, humid, rainy weather splashing bacteria from debris or infested seeds.",
                preventive_measures="Crop rotation, drip irrigation, avoid handling plants when wet.",
                chemical_control="Copper-based sprays tank-mixed with Mancozeb.",
                organic_control="Bacillus subtilis Serenade or copper octanoate.",
                severity_risk="High"
            ),
            DiseaseKnowledge(
                disease_id="corn_common_rust",
                crop="Corn",
                name="Corn Common Rust",
                scientific_name="Puccinia sorghi",
                pathogen_type="Fungal",
                symptoms="Golden-brown to cinnamon-brown powdery pustules (uredinia) on both upper and lower leaf surfaces, erupting through epidermis.",
                causes="Airborne fungal spores transported northwards from subtropical overwintering areas.",
                preventive_measures="Plant resistant corn hybrids, early season planting.",
                chemical_control="Triazole fungicides (Pyraclostrobin or Propiconazole) if rust reaches ear leaf prior to tasseling.",
                organic_control="Sulfur-based dusts or bio-fungicide sprays.",
                severity_risk="Medium"
            ),
        ]
        db.add_all(diseases)
        db.commit()

    # 2. Seed Edge Devices
    if db.query(EdgeDevice).count() == 0:
        devices = [
            EdgeDevice(
                device_id="EDGE-JETSON-NX-01",
                name="North Field Alpha - Jetson Nano",
                device_type="NVIDIA Jetson Nano 4GB",
                ip_address="192.168.1.104",
                status="Online",
                cpu_percent=26.4,
                memory_percent=44.1,
                temperature_c=47.5,
                last_ping=datetime.datetime.utcnow(),
                last_inference_time_ms=42.3,
                total_inferences=1842,
                firmware_version="v2.4.1-jetpack4.6",
                is_simulated=True
            ),
            EdgeDevice(
                device_id="EDGE-RPI4-GREENHOUSE-02",
                name="Greenhouse B - Raspberry Pi 4",
                device_type="Raspberry Pi 4 Model B (8GB)",
                ip_address="192.168.1.118",
                status="Online",
                cpu_percent=18.2,
                memory_percent=32.8,
                temperature_c=41.8,
                last_ping=datetime.datetime.utcnow(),
                last_inference_time_ms=184.6,
                total_inferences=914,
                firmware_version="v2.3.0-arm64",
                is_simulated=True
            ),
            EdgeDevice(
                device_id="EDGE-DRONE-SPRAYER-03",
                name="Hexacopter Sprayer Edge Pod",
                device_type="Jetson Xavier NX 16GB",
                ip_address="192.168.1.145",
                status="Standby",
                cpu_percent=12.0,
                memory_percent=28.5,
                temperature_c=39.0,
                last_ping=datetime.datetime.utcnow(),
                last_inference_time_ms=18.5,
                total_inferences=340,
                firmware_version="v2.5.0-flight",
                is_simulated=True
            )
        ]
        db.add_all(devices)
        db.commit()

    # 3. Seed Realistic Historical Crop Scans
    if db.query(ScanRecord).count() == 0:
        now = datetime.datetime.utcnow()
        scans = [
            ScanRecord(
                scan_id="SCAN-20261028-0912",
                image_filename="sample_tomato_early_blight_1.jpg",
                image_url="/sample_images/sample_tomato_early_blight_1.jpg",
                annotated_image_url="/sample_images/sample_tomato_early_blight_1.jpg",
                crop_type="Tomato",
                predicted_class="Tomato Early Blight",
                scientific_name="Alternaria solani",
                confidence=0.964,
                health_status="Diseased",
                severity_score=38.5,
                severity_level="Moderate",
                lesion_coverage_percent=14.2,
                chlorophyll_index=0.62,
                model_name="MobileNetV2-Quantized-v2.1",
                inference_mode="Edge Inference (Jetson Nano)",
                inference_time_ms=41.2,
                edge_device_id="EDGE-JETSON-NX-01",
                cloud_synced=True,
                created_at=now - datetime.timedelta(hours=2, minutes=15),
                notes="Early concentric rings detected on lower third leaves. Weather forecast indicates 85% humidity.",
                recommended_action="Apply targeted Chlorothalonil 720 SC (2.0 L/ha) via boom sprayer. Prune lower diseased foliage.",
                spray_chemical="Chlorothalonil 720 SC",
                spray_dosage="2.0 L / ha (2.0 ml/L)",
                spray_volume="400 L/ha",
                urgency="High"
            ),
            ScanRecord(
                scan_id="SCAN-20261028-0845",
                image_filename="sample_tomato_healthy_1.jpg",
                image_url="/sample_images/sample_tomato_healthy_1.jpg",
                annotated_image_url="/sample_images/sample_tomato_healthy_1.jpg",
                crop_type="Tomato",
                predicted_class="Healthy Tomato Leaf",
                scientific_name="Solanum lycopersicum",
                confidence=0.988,
                health_status="Healthy",
                severity_score=0.0,
                severity_level="None",
                lesion_coverage_percent=0.0,
                chlorophyll_index=0.92,
                model_name="MobileNetV2-Quantized-v2.1",
                inference_mode="Edge Inference (Jetson Nano)",
                inference_time_ms=39.8,
                edge_device_id="EDGE-JETSON-NX-01",
                cloud_synced=True,
                created_at=now - datetime.timedelta(hours=3, minutes=40),
                notes="Vigorous canopy growth. Healthy chlorophyll index across plot.",
                recommended_action="No fungicide intervention. Maintain current drip fertigation schedule.",
                spray_chemical="None (Healthy Plant)",
                spray_dosage="N/A",
                spray_volume="N/A",
                urgency="Low"
            ),
            ScanRecord(
                scan_id="SCAN-20261027-1420",
                image_filename="sample_tomato_late_blight_1.jpg",
                image_url="/sample_images/sample_tomato_late_blight_1.jpg",
                annotated_image_url="/sample_images/sample_tomato_late_blight_1.jpg",
                crop_type="Tomato",
                predicted_class="Tomato Late Blight",
                scientific_name="Phytophthora infestans",
                confidence=0.942,
                health_status="Diseased",
                severity_score=62.0,
                severity_level="Severe",
                lesion_coverage_percent=26.8,
                chlorophyll_index=0.48,
                model_name="MobileNetV2-Quantized-v2.1",
                inference_mode="Edge Inference (Jetson Nano)",
                inference_time_ms=44.1,
                edge_device_id="EDGE-JETSON-NX-01",
                cloud_synced=True,
                created_at=now - datetime.timedelta(days=1, hours=4),
                notes="Water-soaked grayish lesions spreading rapidly. High risk of field loss.",
                recommended_action="Immediate systemic chemical treatment with Metalaxyl-M + Mancozeb (2.5 kg/ha). Restrict field access.",
                spray_chemical="Metalaxyl-M + Mancozeb (Ridomil Gold)",
                spray_dosage="2.5 kg / ha",
                spray_volume="500 L/ha",
                urgency="Critical"
            ),
            ScanRecord(
                scan_id="SCAN-20261027-1110",
                image_filename="sample_tomato_bacterial_spot_1.jpg",
                image_url="/sample_images/sample_tomato_bacterial_spot_1.jpg",
                annotated_image_url="/sample_images/sample_tomato_bacterial_spot_1.jpg",
                crop_type="Tomato",
                predicted_class="Tomato Bacterial Spot",
                scientific_name="Xanthomonas campestris",
                confidence=0.925,
                health_status="Diseased",
                severity_score=24.0,
                severity_level="Mild",
                lesion_coverage_percent=8.5,
                chlorophyll_index=0.74,
                model_name="MobileNetV2-Quantized-v2.1",
                inference_mode="Edge Inference (Raspberry Pi 4)",
                inference_time_ms=178.4,
                edge_device_id="EDGE-RPI4-GREENHOUSE-02",
                cloud_synced=True,
                created_at=now - datetime.timedelta(days=1, hours=8),
                notes="Small necrotic specks with chlorotic margins. Detected in Greenhouse Row 4.",
                recommended_action="Apply Copper Hydroxide (Kocide 3000 @ 1.8 kg/ha) tank-mixed with Mancozeb to prevent resistance.",
                spray_chemical="Copper Hydroxide (Kocide 3000)",
                spray_dosage="1.8 kg / ha",
                spray_volume="350 L/ha",
                urgency="High"
            ),
            ScanRecord(
                scan_id="SCAN-20261026-1630",
                image_filename="sample_potato_early_blight_1.jpg",
                image_url="/sample_images/sample_potato_early_blight_1.jpg",
                annotated_image_url="/sample_images/sample_potato_early_blight_1.jpg",
                crop_type="Potato",
                predicted_class="Potato Early Blight",
                scientific_name="Alternaria solani",
                confidence=0.910,
                health_status="Diseased",
                severity_score=31.0,
                severity_level="Moderate",
                lesion_coverage_percent=11.4,
                chlorophyll_index=0.69,
                model_name="MobileNetV2-Quantized-v2.1",
                inference_mode="Edge Inference (Jetson Nano)",
                inference_time_ms=43.5,
                edge_device_id="EDGE-JETSON-NX-01",
                cloud_synced=True,
                created_at=now - datetime.timedelta(days=2, hours=3),
                notes="Spotted in southern potato plot. Soil nitrogen was borderline deficient.",
                recommended_action="Foliar spray with Difenoconazole (Score 250 EC @ 300 mL/ha). Supplement nitrogen via fertigation.",
                spray_chemical="Difenoconazole (Score 250 EC)",
                spray_dosage="300 mL / ha",
                spray_volume="300 L/ha",
                urgency="High"
            ),
            ScanRecord(
                scan_id="SCAN-20261026-1015",
                image_filename="sample_corn_common_rust_1.jpg",
                image_url="/sample_images/sample_corn_common_rust_1.jpg",
                annotated_image_url="/sample_images/sample_corn_common_rust_1.jpg",
                crop_type="Corn",
                predicted_class="Corn Common Rust",
                scientific_name="Puccinia sorghi",
                confidence=0.887,
                health_status="Diseased",
                severity_score=19.0,
                severity_level="Mild",
                lesion_coverage_percent=6.2,
                chlorophyll_index=0.79,
                model_name="MobileNetV2-Quantized-v2.1",
                inference_mode="Edge Inference (Jetson Nano)",
                inference_time_ms=40.7,
                edge_device_id="EDGE-JETSON-NX-01",
                cloud_synced=True,
                created_at=now - datetime.timedelta(days=2, hours=8),
                notes="Brown pustules on upper leaves. Crop is at V10 vegetative stage.",
                recommended_action="Monitor pustule density. If rust progresses to ear leaf, apply Azoxystrobin + Propiconazole (Quilt Xcel).",
                spray_chemical="Azoxystrobin + Propiconazole",
                spray_dosage="750 mL / ha",
                spray_volume="250 L/ha",
                urgency="Medium"
            ),
            ScanRecord(
                scan_id="SCAN-20261025-1540",
                image_filename="sample_pepper_bell_healthy_1.jpg",
                image_url="/sample_images/sample_pepper_bell_healthy_1.jpg",
                annotated_image_url="/sample_images/sample_pepper_bell_healthy_1.jpg",
                crop_type="Pepper Bell",
                predicted_class="Healthy Pepper Leaf",
                scientific_name="Capsicum annuum",
                confidence=0.974,
                health_status="Healthy",
                severity_score=0.0,
                severity_level="None",
                lesion_coverage_percent=0.0,
                chlorophyll_index=0.91,
                model_name="MobileNetV2-Quantized-v2.1",
                inference_mode="Edge Inference (Raspberry Pi 4)",
                inference_time_ms=181.2,
                edge_device_id="EDGE-RPI4-GREENHOUSE-02",
                cloud_synced=True,
                created_at=now - datetime.timedelta(days=3, hours=2),
                notes="Excellent foliage vigor in greenhouse section 1.",
                recommended_action="No treatment required. Continue standard bio-organic nutrition.",
                spray_chemical="None (Healthy Plant)",
                spray_dosage="N/A",
                spray_volume="N/A",
                urgency="Low"
            ),
        ]
        db.add_all(scans)
        db.commit()

    # 4. Seed System Logs
    if db.query(SystemLog).count() == 0:
        now = datetime.datetime.utcnow()
        logs = [
            SystemLog(
                timestamp=now - datetime.timedelta(minutes=5),
                level="INFO",
                source="EdgeDevice",
                message="Heartbeat telemetry acknowledged from EDGE-JETSON-NX-01.",
                details="CPU: 26.4%, Temp: 47.5°C, Memory: 44.1%, Latency: 42.3ms"
            ),
            SystemLog(
                timestamp=now - datetime.timedelta(minutes=18),
                level="INFO",
                source="CloudSync",
                message="AWS Cloud Synchronization completed. 2 batch records committed.",
                details="S3 bucket: s3://agrishield-crop-scans-demo; DynamoDB telemetry updated."
            ),
            SystemLog(
                timestamp=now - datetime.timedelta(hours=1, minutes=12),
                level="WARNING",
                source="MLService",
                message="High disease severity detected: Tomato Early Blight (38.5% severity).",
                details="Confidence: 96.4%, urgency flagged as High for automated spraying recommendation."
            ),
            SystemLog(
                timestamp=now - datetime.timedelta(hours=2, minutes=45),
                level="INFO",
                source="SprayEngine",
                message="Precision-spraying prescription generated for Plot A (North Field).",
                details="Chemical: Chlorothalonil 720 SC @ 2.0 L/ha; VRS dosage map computed."
            ),
            SystemLog(
                timestamp=now - datetime.timedelta(hours=4),
                level="INFO",
                source="EdgeDevice",
                message="Device EDGE-RPI4-GREENHOUSE-02 boot sequence verified.",
                details="MobileNetV2 INT8 quantized model loaded into edge RAM."
            ),
        ]
        db.add_all(logs)
        db.commit()
