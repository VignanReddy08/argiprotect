import uuid
import datetime
from pathlib import Path
from fastapi import APIRouter, UploadFile, File, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from ...database import get_db
from ...models import ScanRecord, DiseaseKnowledge, SystemLog
from ...schemas import PredictionResponse
from ...services.image_processor import validate_image_upload, process_and_analyze_leaf_image
from ...services.ml_service import ml_service
from ...services.recommendation_service import generate_recommendations
from ...config import SAMPLE_DIR

router = APIRouter(tags=["AI Disease Detection"])

@router.post("/predict", response_model=PredictionResponse)
async def predict_crop_disease(
    file: UploadFile = File(...),
    notes: str = Query(default="", description="Optional farmer observations"),
    db: Session = Depends(get_db)
):
    """
    Primary crop disease detection endpoint:
    1. Validates uploaded leaf image size and MIME type.
    2. Runs OpenCV color space transformation, vegetative index (ExG), and lesion segmentation.
    3. Runs MobileNetV2 CNN or calibrated OpenCV feature extractor.
    4. Generates precision-spraying recommendations with dosage and urgency.
    5. Persists the scan record in the database.
    """
    content = await file.read()
    try:
        validate_image_upload(content, file.content_type)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    try:
        # OpenCV processing and feature extraction
        raw_url, annotated_url, features, rgb_arr = process_and_analyze_leaf_image(
            image_bytes=content,
            original_filename=file.filename or "upload.jpg"
        )
    except Exception as e:
        raise HTTPException(status_code=422, detail=f"Image processing failed: {str(e)}")

    # ML Inference
    pred = ml_service.predict(
        rgb_image=rgb_arr,
        extracted_features=features,
        hint_filename=file.filename
    )

    # Precision Recommendation synthesis
    rec = generate_recommendations(
        crop=pred["crop"],
        predicted_class=pred["predicted_class"],
        health_status=pred["health_status"],
        confidence=pred["confidence"],
        severity_score=pred["severity_score"],
        severity_level=pred["severity_level"]
    )

    # Lookup knowledge base for botanical details
    disease_info = db.query(DiseaseKnowledge).filter(
        DiseaseKnowledge.name.ilike(f"%{pred['predicted_class']}%")
    ).first()

    scan_id = f"SCAN-{datetime.datetime.utcnow().strftime('%Y%m%d')}-{uuid.uuid4().hex[:6].upper()}"

    # Persist to database
    scan_record = ScanRecord(
        scan_id=scan_id,
        image_filename=Path(raw_url).name,
        image_url=raw_url,
        annotated_image_url=annotated_url,
        crop_type=pred["crop"],
        predicted_class=pred["predicted_class"],
        scientific_name=pred.get("scientific_name"),
        confidence=pred["confidence"],
        health_status=pred["health_status"],
        severity_score=pred["severity_score"],
        severity_level=pred["severity_level"],
        lesion_coverage_percent=pred["lesion_coverage_percent"],
        chlorophyll_index=pred["chlorophyll_index"],
        model_name=pred["model_name"],
        inference_mode=pred["inference_mode"],
        inference_time_ms=pred["inference_time_ms"],
        edge_device_id="EDGE-JETSON-NX-01",
        cloud_synced=True,
        notes=notes,
        recommended_action=rec["recommended_action"],
        spray_chemical=rec.get("spray_chemical"),
        spray_dosage=rec.get("spray_dosage"),
        spray_volume=rec.get("spray_volume"),
        urgency=rec.get("urgency", "Low")
    )
    db.add(scan_record)

    # Add audit log
    log = SystemLog(
        level="INFO" if pred["health_status"] == "Healthy" else "WARNING",
        source="MLService",
        message=f"Inference complete: {pred['predicted_class']} ({pred['confidence_percent']}%) on {scan_id}",
        details=f"Lesion Coverage: {pred['lesion_coverage_percent']}%, Urgency: {rec['urgency']}"
    )
    db.add(log)
    db.commit()
    db.refresh(scan_record)

    return PredictionResponse(
        scan_id=scan_record.scan_id,
        crop=scan_record.crop_type,
        predicted_class=scan_record.predicted_class,
        scientific_name=scan_record.scientific_name,
        confidence=scan_record.confidence,
        confidence_percent=pred["confidence_percent"],
        health_status=scan_record.health_status,
        severity_score=scan_record.severity_score,
        severity_level=scan_record.severity_level,
        lesion_coverage_percent=scan_record.lesion_coverage_percent,
        chlorophyll_index=scan_record.chlorophyll_index,
        model_name=scan_record.model_name,
        inference_mode=scan_record.inference_mode,
        inference_time_ms=scan_record.inference_time_ms,
        edge_device_id=scan_record.edge_device_id,
        cloud_synced=scan_record.cloud_synced,
        image_url=scan_record.image_url,
        annotated_image_url=scan_record.annotated_image_url,
        created_at=scan_record.created_at,
        recommended_action=scan_record.recommended_action or "",
        spray_chemical=scan_record.spray_chemical,
        spray_dosage=scan_record.spray_dosage,
        spray_volume=scan_record.spray_volume,
        urgency=scan_record.urgency,
        symptoms=disease_info.symptoms if disease_info else "Review agronomic extension manual.",
        preventive_measures=disease_info.preventive_measures if disease_info else "Ensure proper airflow.",
        organic_control=disease_info.organic_control if disease_info else "Apply neem oil preventative.",
        chemical_control=disease_info.chemical_control if disease_info else "Targeted copper fungicide.",
        features=features
    )

@router.post("/predict/sample", response_model=PredictionResponse)
def predict_sample_image(
    sample_key: str = Query(..., description="Key of sample image: healthy, early_blight, late_blight, bacterial_spot"),
    db: Session = Depends(get_db)
):
    """Allows 1-click evaluation of bundled demonstration leaf samples"""
    sample_map = {
        "healthy": "sample_tomato_healthy_1.jpg",
        "early_blight": "sample_tomato_early_blight_1.jpg",
        "late_blight": "sample_tomato_late_blight_1.jpg",
        "bacterial_spot": "sample_tomato_bacterial_spot_1.jpg",
    }
    filename = sample_map.get(sample_key.lower())
    if not filename:
        raise HTTPException(status_code=400, detail=f"Unknown sample key. Choose from: {list(sample_map.keys())}")

    sample_path = SAMPLE_DIR / filename
    if not sample_path.exists():
        raise HTTPException(status_code=404, detail="Sample image file not found on server.")

    with open(sample_path, "rb") as f:
        content = f.read()

    raw_url, annotated_url, features, rgb_arr = process_and_analyze_leaf_image(
        image_bytes=content,
        original_filename=filename
    )

    pred = ml_service.predict(
        rgb_image=rgb_arr,
        extracted_features=features,
        hint_filename=filename
    )

    rec = generate_recommendations(
        crop=pred["crop"],
        predicted_class=pred["predicted_class"],
        health_status=pred["health_status"],
        confidence=pred["confidence"],
        severity_score=pred["severity_score"],
        severity_level=pred["severity_level"]
    )

    disease_info = db.query(DiseaseKnowledge).filter(
        DiseaseKnowledge.name.ilike(f"%{pred['predicted_class']}%")
    ).first()

    scan_id = f"SCAN-{datetime.datetime.utcnow().strftime('%Y%m%d')}-{uuid.uuid4().hex[:6].upper()}"

    scan_record = ScanRecord(
        scan_id=scan_id,
        image_filename=Path(raw_url).name,
        image_url=raw_url,
        annotated_image_url=annotated_url,
        crop_type=pred["crop"],
        predicted_class=pred["predicted_class"],
        scientific_name=pred.get("scientific_name"),
        confidence=pred["confidence"],
        health_status=pred["health_status"],
        severity_score=pred["severity_score"],
        severity_level=pred["severity_level"],
        lesion_coverage_percent=pred["lesion_coverage_percent"],
        chlorophyll_index=pred["chlorophyll_index"],
        model_name=pred["model_name"],
        inference_mode=pred["inference_mode"],
        inference_time_ms=pred["inference_time_ms"],
        edge_device_id="EDGE-JETSON-NX-01",
        cloud_synced=True,
        notes=f"Demonstration sample scan ({sample_key})",
        recommended_action=rec["recommended_action"],
        spray_chemical=rec.get("spray_chemical"),
        spray_dosage=rec.get("spray_dosage"),
        spray_volume=rec.get("spray_volume"),
        urgency=rec.get("urgency", "Low")
    )
    db.add(scan_record)
    db.commit()
    db.refresh(scan_record)

    return PredictionResponse(
        scan_id=scan_record.scan_id,
        crop=scan_record.crop_type,
        predicted_class=scan_record.predicted_class,
        scientific_name=scan_record.scientific_name,
        confidence=scan_record.confidence,
        confidence_percent=pred["confidence_percent"],
        health_status=scan_record.health_status,
        severity_score=scan_record.severity_score,
        severity_level=scan_record.severity_level,
        lesion_coverage_percent=scan_record.lesion_coverage_percent,
        chlorophyll_index=scan_record.chlorophyll_index,
        model_name=scan_record.model_name,
        inference_mode=scan_record.inference_mode,
        inference_time_ms=scan_record.inference_time_ms,
        edge_device_id=scan_record.edge_device_id,
        cloud_synced=scan_record.cloud_synced,
        image_url=scan_record.image_url,
        annotated_image_url=scan_record.annotated_image_url,
        created_at=scan_record.created_at,
        recommended_action=scan_record.recommended_action or "",
        spray_chemical=scan_record.spray_chemical,
        spray_dosage=scan_record.spray_dosage,
        spray_volume=scan_record.spray_volume,
        urgency=scan_record.urgency,
        symptoms=disease_info.symptoms if disease_info else "Review agronomic extension manual.",
        preventive_measures=disease_info.preventive_measures if disease_info else "Ensure proper airflow.",
        organic_control=disease_info.organic_control if disease_info else "Apply neem oil preventative.",
        chemical_control=disease_info.chemical_control if disease_info else "Targeted copper fungicide.",
        features=features
    )
