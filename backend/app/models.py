# models.py
from pydantic import BaseModel, EmailStr, Field
from datetime import datetime
from typing import Optional, List, Literal
from enum import Enum

# ── ENUMs — match your PostgreSQL ENUMs exactly ────────────
class OrderStatus(str, Enum):
    placed     = "placed"
    assigned   = "assigned"
    accepted   = "accepted"
    picked_up  = "picked_up"
    in_transit = "in_transit"
    delivered  = "delivered"
    cancelled  = "cancelled"

class AgentAvailability(str, Enum):
    available = "available"
    busy      = "busy"
    offline   = "offline"

class FeedbackSentiment(str, Enum):
    positive = "positive"
    neutral  = "neutral"
    negative = "negative"

# ── MongoDB model ──────────────────────────────────────────
class DeliveryEvent(BaseModel):
    order_id:      str
    event_type:    Literal["STATUS_UPDATE", "ASSIGNMENT", "DELIVERY_COMPLETE"]
    status:        OrderStatus   # ← validated, not plain str
    note:          Optional[str] = ""
    location_hint: Optional[str] = ""
    updated_by:    Optional[str] = None
    # ✅ FIX: default_factory runs fresh every time, not once at startup
    timestamp:     datetime = Field(default_factory=datetime.utcnow)

# ── PostgreSQL models ──────────────────────────────────────
class OrderCreate(BaseModel):
    zone_id:          str
    delivery_address: str
    items:            List["OrderItemIn"]

class OrderItemIn(BaseModel):
    item_name:  str
    quantity:   int = Field(ge=1)
    unit_price: Optional[float] = None

class StatusUpdate(BaseModel):
    status:        OrderStatus
    note:          Optional[str] = ""
    location_hint: Optional[str] = ""

class AssignRequest(BaseModel):
    agent_id: str

class FeedbackCreate(BaseModel):
    rating:   int = Field(ge=1, le=5)
    comments: Optional[str] = ""

class AgentCreate(BaseModel):
    name:     str
    phone:    str
    zone_id:  str
    password: str = Field(min_length=6)

class AvailabilityUpdate(BaseModel):
    availability_status: AgentAvailability