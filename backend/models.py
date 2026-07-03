from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Enum, Text, Boolean
from sqlalchemy.orm import relationship
from database import Base
from datetime import datetime
import enum

class UserRole(str, enum.Enum):
    customer = "customer"
    agent = "agent"
    admin = "admin"

class AvailabilityStatus(str, enum.Enum):
    available = "available"
    busy = "busy"
    offline = "offline"

class OrderStatus(str, enum.Enum):
    placed = "placed"
    picked_up = "picked_up"
    in_transit = "in_transit"
    delivered = "delivered"

class SentimentType(str, enum.Enum):
    positive = "positive"
    neutral = "neutral"
    negative = "negative"

class User(Base):
    __tablename__ = "users"
    user_id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    password_hash = Column(String)
    full_name = Column(String)
    phone = Column(String)
    role = Column(Enum(UserRole), default=UserRole.customer)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    customer = relationship("Customer", back_populates="user", uselist=False)
    agent = relationship("Agent", back_populates="user", uselist=False)
    feedback = relationship("Feedback", back_populates="user")

class Customer(Base):
    __tablename__ = "customers"
    customer_id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.user_id"), unique=True)
    name = Column(String, index=True)
    email = Column(String, unique=True, index=True)
    phone = Column(String)
    user = relationship("User", back_populates="customer")
    orders = relationship("Order", back_populates="customer")

class Zone(Base):
    __tablename__ = "zones"
    zone_id = Column(Integer, primary_key=True, index=True)
    zone_name = Column(String, unique=True, index=True)
    avg_delivery_minutes = Column(Integer, default=30)
    agents = relationship("Agent", back_populates="zone")
    orders = relationship("Order", back_populates="zone")

class Agent(Base):
    __tablename__ = "agents"
    agent_id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.user_id"), unique=True)
    name = Column(String, index=True)
    phone = Column(String)
    zone_id = Column(Integer, ForeignKey("zones.zone_id"))
    availability_status = Column(Enum(AvailabilityStatus), default=AvailabilityStatus.available)
    user = relationship("User", back_populates="agent")
    zone = relationship("Zone", back_populates="agents")
    assignments = relationship("Assignment", back_populates="agent")

class Order(Base):
    __tablename__ = "orders"
    order_id = Column(Integer, primary_key=True, index=True)
    customer_id = Column(Integer, ForeignKey("customers.customer_id"))
    zone_id = Column(Integer, ForeignKey("zones.zone_id"))
    status = Column(Enum(OrderStatus), default=OrderStatus.placed)
    delivery_address = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
    estimated_delivery_at = Column(DateTime)
    customer = relationship("Customer", back_populates="orders")
    zone = relationship("Zone", back_populates="orders")
    items = relationship("OrderItem", back_populates="order")
    assignment = relationship("Assignment", back_populates="order", uselist=False)
    feedback = relationship("Feedback", back_populates="order", uselist=False)

class OrderItem(Base):
    __tablename__ = "order_items"
    item_id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.order_id"))
    item_name = Column(String)
    quantity = Column(Integer)
    order = relationship("Order", back_populates="items")

class Assignment(Base):
    __tablename__ = "assignments"
    assignment_id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.order_id"))
    agent_id = Column(Integer, ForeignKey("agents.agent_id"))
    assigned_at = Column(DateTime, default=datetime.utcnow)
    order = relationship("Order", back_populates="assignment")
    agent = relationship("Agent", back_populates="assignments")

class Feedback(Base):
    __tablename__ = "feedback"
    feedback_id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.order_id"))
    agent_id = Column(Integer, ForeignKey("agents.agent_id"))
    user_id = Column(Integer, ForeignKey("users.user_id"))
    rating = Column(Integer)
    comments = Column(Text)
    sentiment = Column(Enum(SentimentType), default=SentimentType.neutral)
    created_at = Column(DateTime, default=datetime.utcnow)
    order = relationship("Order", back_populates="feedback")
    agent = relationship("Agent")
    user = relationship("User", back_populates="feedback")
