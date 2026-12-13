from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field

CATEGORIES = ["Water & Plumbing", "Electrical", "Security", "Housekeeping", "Lift / Elevator", "Parking / Vehicle", "Medical / Emergency", "General Maintenance", "Other"]
PRIORITIES = ["Low", "Medium", "High", "Critical"]
STATUSES = ["Open", "In Progress", "Resolved"]

class IncidentOut(BaseModel):
    id: int
    title: str
    description: str
    image_path: str | None
    category: str
    priority: str
    status: str
    assigned_team: str
    agent_confidence: float
    agent_reply: str
    short_summary: str
    reported_by: int
    reporter_name: str | None = None
    reporter_email: str | None = None
    created_at: datetime
    updated_at: datetime
    resolved_at: datetime | None
    model_config = ConfigDict(from_attributes=True)

class StatusUpdate(BaseModel):
    status: str = Field(pattern="^(Open|In Progress|Resolved)$")
