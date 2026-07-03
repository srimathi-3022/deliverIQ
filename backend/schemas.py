from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional, List

class UserRegister(BaseModel):
    email: str
    password: str
    full_name: str
    phone: str
    role: str = "customer"

class UserLogin(BaseModel):
    email: str
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    user_id: int
    role: str

class UserBase(BaseModel):
    email: str
    full_name: str
    phone: str

class User(UserBase):
    user_id: int
    role: str
    is_active: bool

    class Config:
        from_attributes = True

class CustomerBase(BaseModel):
    name: str
    email: str
    phone: str

class CustomerCreate(CustomerBase):
    pass

class Customer(CustomerBase):
    customer_id: int
    user_id: int

    class Config:
        from_attributes = True

class ZoneBase(BaseModel):
    zone_name: str
    avg_delivery_minutes: int = 30

class ZoneCreate(ZoneBase):
    pass

class Zone(ZoneBase):
    zone_id: int

    class Config:
        from_attributes = True

class AgentBase(BaseModel):
    name: str
    phone: str
    zone_id: int

class AgentCreate(AgentBase):
    pass

class Agent(AgentBase):
    agent_id: int
    availability_status: str

    class Config:
        from_attributes = True

class OrderItemBase(BaseModel):
    item_name: str
    quantity: int

class OrderItemCreate(OrderItemBase):
    pass

class OrderItem(OrderItemBase):
    item_id: int
    order_id: int

    class Config:
        from_attributes = True

class OrderBase(BaseModel):
    zone_id: int
    delivery_address: str

class OrderCreate(OrderBase):
    items: List[OrderItemCreate]

class Order(OrderBase):
    order_id: int
    customer_id: int
    status: str
    created_at: datetime
    estimated_delivery_at: datetime
    items: List[OrderItem] = []

    class Config:
        from_attributes = True

class AssignmentBase(BaseModel):
    agent_id: int

class AssignmentCreate(AssignmentBase):
    pass

class Assignment(AssignmentBase):
    assignment_id: int
    order_id: int
    assigned_at: datetime

    class Config:
        from_attributes = True

class FeedbackBase(BaseModel):
    rating: int
    comments: str

class FeedbackCreate(FeedbackBase):
    pass

class Feedback(FeedbackBase):
    feedback_id: int
    order_id: int
    sentiment: str
    created_at: datetime

    class Config:
        from_attributes = True

class StatusUpdate(BaseModel):
    status: str
    note: str = ""

class AgentAvailabilityUpdate(BaseModel):
    availability_status: str

class ZoneHeatmapData(BaseModel):
    zone_name: str
    delivery_count: int
    avg_delivery_time: float

class AgentLeaderboardData(BaseModel):
    agent_id: int
    agent_name: str
    completed_deliveries: int
    avg_rating: float

class PeakHourData(BaseModel):
    hour: int
    order_count: int
