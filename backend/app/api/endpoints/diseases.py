from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from ...database import get_db
from ...models import DiseaseKnowledge

router = APIRouter(tags=["Disease Knowledge Base"])

@router.get("/diseases")
def list_diseases(
    crop: Optional[str] = Query(None, description="Filter by crop name (e.g. Tomato, Potato)"),
    pathogen: Optional[str] = Query(None, description="Filter by Fungal, Bacterial, Viral, Healthy"),
    db: Session = Depends(get_db)
):
    """Returns supported plant conditions, diagnostic symptoms, and integrated pest management practices."""
    query = db.query(DiseaseKnowledge)
    if crop and crop.lower() != "all":
        query = query.filter(DiseaseKnowledge.crop.ilike(f"%{crop}%"))
    if pathogen and pathogen.lower() != "all":
        query = query.filter(DiseaseKnowledge.pathogen_type.ilike(f"%{pathogen}%"))
    
    return query.all()

@router.get("/diseases/{disease_id}")
def get_disease(disease_id: str, db: Session = Depends(get_db)):
    """Retrieves full botanical information for a specific disease identifier."""
    disease = db.query(DiseaseKnowledge).filter(DiseaseKnowledge.disease_id == disease_id).first()
    if not disease:
        raise HTTPException(status_code=404, detail=f"Disease record '{disease_id}' not found.")
    return disease
