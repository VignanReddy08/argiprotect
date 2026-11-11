from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc, asc

from ...database import get_db
from ...models import ScanRecord
from ...schemas import ScanItem, ScanDetail

router = APIRouter(tags=["Scan History"])

@router.get("/scans", response_model=List[ScanItem])
def list_scans(
    crop: Optional[str] = Query(None, description="Filter by crop name"),
    status: Optional[str] = Query(None, description="Filter by Healthy, Diseased, Uncertain"),
    search: Optional[str] = Query(None, description="Search term for scan_id or disease"),
    sort: str = Query("desc", description="Sort order: desc or asc"),
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db)
):
    """Retrieves persistent leaf scan records with filters, search, and pagination."""
    query = db.query(ScanRecord)

    if crop and crop.lower() != "all":
        query = query.filter(ScanRecord.crop_type.ilike(f"%{crop}%"))
    if status and status.lower() != "all":
        query = query.filter(ScanRecord.health_status.ilike(f"%{status}%"))
    if search:
        search_filter = f"%{search}%"
        query = query.filter(
            (ScanRecord.scan_id.ilike(search_filter)) |
            (ScanRecord.predicted_class.ilike(search_filter)) |
            (ScanRecord.crop_type.ilike(search_filter)) |
            (ScanRecord.notes.ilike(search_filter))
        )

    order_col = desc(ScanRecord.created_at) if sort == "desc" else asc(ScanRecord.created_at)
    scans = query.order_by(order_col).offset(offset).limit(limit).all()
    return scans

@router.get("/scans/{scan_id}", response_model=ScanDetail)
def get_scan_details(scan_id: str, db: Session = Depends(get_db)):
    """Retrieves detailed diagnostic data for a specific leaf scan."""
    scan = db.query(ScanRecord).filter(ScanRecord.scan_id == scan_id).first()
    if not scan:
        raise HTTPException(status_code=404, detail=f"Scan record '{scan_id}' not found.")
    return scan

@router.delete("/scans/{scan_id}")
def delete_scan(scan_id: str, db: Session = Depends(get_db)):
    """Deletes a scan record from persistent storage."""
    scan = db.query(ScanRecord).filter(ScanRecord.scan_id == scan_id).first()
    if not scan:
        raise HTTPException(status_code=404, detail=f"Scan record '{scan_id}' not found.")
    
    db.delete(scan)
    db.commit()
    return {"message": f"Scan '{scan_id}' deleted successfully.", "scan_id": scan_id}
