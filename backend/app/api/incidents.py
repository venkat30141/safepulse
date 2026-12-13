from datetime import datetime, timezone
from pathlib import Path
from uuid import uuid4
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import desc
from PIL import Image, UnidentifiedImageError
from app.core.config import settings
from app.core.database import get_db
from app.core.security import get_current_user, require_roles
from app.models.user import User
from app.models.incident import Incident
from app.schemas.incident import IncidentOut, StatusUpdate
from app.services.agent_service import analyze_incident

router = APIRouter(prefix="/incidents", tags=["Incidents"])
UPLOAD_DIR = Path("uploads")
ALLOWED_TYPES = {"image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp"}

def serialize(incident: Incident) -> dict:
    data = {c.name: getattr(incident, c.name) for c in incident.__table__.columns}
    data["reporter_name"] = incident.reporter.name if incident.reporter else None
    data["reporter_email"] = incident.reporter.email if incident.reporter else None
    return data

@router.post("", response_model=IncidentOut, status_code=201)
async def create_incident(
    title: str = Form(..., min_length=4, max_length=180),
    description: str = Form(..., min_length=10, max_length=5000),
    photo: UploadFile | None = File(default=None),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    image_path = None
    if photo and photo.filename:
        if photo.content_type not in ALLOWED_TYPES:
            raise HTTPException(415, "Upload a JPG, PNG, or WEBP image")
        content = await photo.read()
        if len(content) > settings.max_upload_mb * 1024 * 1024:
            raise HTTPException(413, f"Image must be no larger than {settings.max_upload_mb} MB")
        UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
        filename = f"{uuid4().hex}{ALLOWED_TYPES[photo.content_type]}"
        destination = UPLOAD_DIR / filename
        try:
            from io import BytesIO
            with Image.open(BytesIO(content)) as img:
                img.verify()
            destination.write_bytes(content)
            image_path = f"/uploads/{filename}"
        except (UnidentifiedImageError, OSError):
            raise HTTPException(400, "The uploaded file is not a valid image")
    triage = analyze_incident(description, str(UPLOAD_DIR / Path(image_path).name) if image_path else None)
    incident = Incident(title=title.strip(), description=description.strip(), image_path=image_path,
        category=triage["category"], priority=triage["priority"], assigned_team=triage["assigned_team"],
        agent_confidence=triage["confidence"], agent_reply=triage["acknowledgment_message"],
        short_summary=triage["short_summary"], reported_by=user.id, status="Open")
    db.add(incident)
    db.commit()
    db.refresh(incident)
    db.refresh(user)
    return serialize(incident)

@router.get("", response_model=list[IncidentOut])
def list_incidents(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    query = db.query(Incident).options(joinedload(Incident.reporter))
    if user.role == "resident":
        query = query.filter(Incident.reported_by == user.id)
    return [serialize(i) for i in query.order_by(desc(Incident.created_at)).all()]

@router.get("/{incident_id}", response_model=IncidentOut)
def get_incident(incident_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    incident = db.query(Incident).options(joinedload(Incident.reporter)).filter(Incident.id == incident_id).first()
    if not incident:
        raise HTTPException(404, "Incident not found")
    if user.role == "resident" and incident.reported_by != user.id:
        raise HTTPException(403, "You cannot view this incident")
    return serialize(incident)

@router.patch("/{incident_id}/status", response_model=IncidentOut)
def update_status(incident_id: int, payload: StatusUpdate,
                  db: Session = Depends(get_db), user: User = Depends(require_roles("admin"))):
    incident = db.query(Incident).options(joinedload(Incident.reporter)).filter(Incident.id == incident_id).first()
    if not incident:
        raise HTTPException(404, "Incident not found")
    incident.status = payload.status
    incident.updated_at = datetime.now(timezone.utc)
    incident.resolved_at = datetime.now(timezone.utc) if payload.status == "Resolved" else None
    db.commit()
    db.refresh(incident)
    return serialize(incident)
