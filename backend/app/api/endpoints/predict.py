import uuid
import datetime
from pathlib import Path
from typing import Optional
from fastapi import APIRouter, UploadFile, File, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from ...database import get_db
from ...models import ScanRecord, DiseaseKnowledge, SystemLog
from ...schemas import PredictionResponse
from ...services.image_processor import validate_image_upload, process_and_analyze_leaf_image
from ...services.ml_service import ml_service
from ...services.recommendation_service import generate_recommendations
from ...config import SAMPLE_DIR

router = APIRouter(tags=["Disease Detection"])

SAMPLE_IMAGE_MAP = {
    "paddy_healthy": "sample_paddy_healthy_1.jpg",
    "paddy_blast": "sample_paddy_blast_1.jpg",
    "paddy_bacterial_blight": "sample_paddy_bacterial_blight_1.jpg",
    "paddy_brown_spot": "sample_paddy_brown_spot_1.jpg",
    "mirchi_healthy": "sample_mirchi_healthy_1.jpg",
    "mirchi_leaf_curl": "sample_mirchi_leaf_curl_1.jpg",
    "mirchi_anthracnose": "sample_mirchi_anthracnose_1.jpg",
    "cotton_bacterial_blight": "sample_cotton_bacterial_blight_1.jpg",
    "wheat_leaf_rust": "sample_wheat_leaf_rust_1.jpg",
    # Legacy aliases
    "healthy": "sample_paddy_healthy_1.jpg",
    "early_blight": "sample_tomato_early_blight_1.jpg",
    "late_blight": "sample_tomato_late_blight_1.jpg",
    "bacterial_spot": "sample_tomato_bacterial_spot_1.jpg",
}


def _run_and_persist_prediction(
    content: bytes,
    filename: str,
    notes: str,
    crop_hint: Optional[str],
    db: Session,
) -> PredictionResponse:
    raw_url, annotated_url, features, rgb_arr = process_and_analyze_leaf_image(
        image_bytes=content,
        original_filename=filename,
    )

    pred = ml_service.predict(
        rgb_image=rgb_arr,
        extracted_features=features,
        hint_filename=filename,
        crop_hint=crop_hint,
    )

    rec = generate_recommendations(
        crop=pred["crop"],
        predicted_class=pred["predicted_class"],
        health_status=pred["health_status"],
        confidence=pred["confidence"],
        severity_score=pred["severity_score"],
        severity_level=pred["severity_level"],
    )

    disease_info = (
        db.query(DiseaseKnowledge)
        .filter(DiseaseKnowledge.name.ilike(f"%{pred['predicted_class']}%"))
        .first()
    )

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
        edge_device_id="FIELD-CAM-01",
        cloud_synced=True,
        notes=notes,
        recommended_action=rec["recommended_action"],
        spray_chemical=rec.get("spray_chemical"),
        spray_dosage=rec.get("spray_dosage"),
        spray_volume=rec.get("spray_volume"),
        urgency=rec.get("urgency", "Low"),
    )
    db.add(scan_record)

    log = SystemLog(
        level="INFO" if pred["health_status"] == "Healthy" else "WARNING",
        source="MLService",
        message=f"Diagnosis complete: {pred['predicted_class']} ({pred['confidence_percent']}%) on {scan_id}",
        details=f"Crop: {pred['crop']}, Lesion Coverage: {pred['lesion_coverage_percent']}%, Urgency: {rec['urgency']}",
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
        symptoms=disease_info.symptoms if disease_info else "Inspect leaf underside and stem nodes for progressive lesions.",
        preventive_measures=disease_info.preventive_measures if disease_info else "Maintain proper plant spacing and drainage.",
        organic_control=disease_info.organic_control if disease_info else "Neem oil (1500 ppm) foliar spray or Trichoderma treatment.",
        chemical_control=disease_info.chemical_control if disease_info else "Apply recommended fungicide or bactericide per KVK schedule.",
        features=features,
    )


@router.post("/predict", response_model=PredictionResponse)
async def predict_crop_disease(
    file: UploadFile = File(...),
    notes: str = Query(default="", description="Optional farmer observations"),
    crop_hint: str = Query(default="", description="Optional crop name (e.g. Paddy, Mirchi, Cotton, Wheat, Tomato)"),
    db: Session = Depends(get_db),
):
    """Analyzes uploaded crop leaf image and returns disease diagnosis and spray recommendation."""
    content = await file.read()
    try:
        validate_image_upload(content, file.content_type)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    try:
        return _run_and_persist_prediction(
            content=content,
            filename=file.filename or "upload.jpg",
            notes=notes,
            crop_hint=crop_hint or None,
            db=db,
        )
    except Exception as e:
        raise HTTPException(status_code=422, detail=f"Image processing failed: {str(e)}")


@router.post("/predict/sample", response_model=PredictionResponse)
def predict_sample_image(
    sample_key: str = Query(..., description="Sample key e.g. paddy_blast, mirchi_leaf_curl, cotton_bacterial_blight"),
    db: Session = Depends(get_db),
):
    """Runs diagnosis on a bundled Indian crop sample leaf image."""
    filename = SAMPLE_IMAGE_MAP.get(sample_key.lower())
    if not filename:
        raise HTTPException(
            status_code=400,
            detail=f"Unknown sample key. Choose from: {list(SAMPLE_IMAGE_MAP.keys())}",
        )

    sample_path = SAMPLE_DIR / filename
    if not sample_path.exists():
        raise HTTPException(status_code=404, detail="Sample image file not found on server.")

    with open(sample_path, "rb") as f:
        content = f.read()

    return _run_and_persist_prediction(
        content=content,
        filename=filename,
        notes=f"Sample leaf check ({sample_key})",
        crop_hint=None,
        db=db,
    )
