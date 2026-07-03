from fastapi import FastAPI, Depends, HTTPException, WebSocket, WebSocketDisconnect, Query, status, Header
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import Optional
from sqlalchemy import func
from datetime import datetime, timedelta
from collections import defaultdict
import json

from database import get_db, get_mongodb, engine, SessionLocal, Base
from models import (
    User, Customer, Order, OrderItem, Agent, Zone, Assignment, Feedback,
    OrderStatus, AvailabilityStatus, UserRole
)
from schemas import (
    UserRegister, UserLogin, TokenResponse, CustomerCreate, OrderCreate, AgentCreate,
    AssignmentCreate, FeedbackCreate, StatusUpdate, AgentAvailabilityUpdate, ZoneCreate
)
from auth import hash_password, verify_password, create_access_token, verify_token
from utils import analyze_sentiment

app = FastAPI(title="DeliverIQ API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)
active_connections = defaultdict(list)

class ConnectionManager:
    def __init__(self):
        self.active_connections = defaultdict(list)

    async def connect(self, order_id: int, websocket: WebSocket):
        await websocket.accept()
        self.active_connections[order_id].append(websocket)

    def disconnect(self, order_id: int, websocket: WebSocket):
        if order_id in self.active_connections:
            self.active_connections[order_id].remove(websocket)

    async def broadcast(self, order_id: int, message: dict):
        if order_id in self.active_connections:
            disconnected = []
            for connection in self.active_connections[order_id]:
                try:
                    await connection.send_json(message)
                except Exception:
                    disconnected.append(connection)
            for connection in disconnected:
                self.disconnect(order_id, connection)

manager = ConnectionManager()

async def get_current_user(authorization: Optional[str] = Header(None), db: Session = Depends(get_db)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing or invalid token")
    token = authorization.replace("Bearer ", "")
    token_data = verify_token(token)
    if not token_data:
        raise HTTPException(status_code=401, detail="Invalid token")
    user = db.query(User).filter(User.user_id == token_data.user_id).first()
    if not user or not user.is_active:
        raise HTTPException(status_code=401, detail="User not found or inactive")
    return user

async def require_role(*roles):
    async def check_role(current_user: User = Depends(get_current_user)):
        if current_user.role not in roles:
            raise HTTPException(status_code=403, detail="Not authorized for this action")
        return current_user
    return check_role

@app.get("/")
async def root():
    return {"message": "DeliverIQ API Running", "version": "1.0.0"}

@app.post("/auth/register")
async def register(user_data: UserRegister, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == user_data.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    db_user = User(
        email=user_data.email,
        password_hash=hash_password(user_data.password),
        full_name=user_data.full_name,
        phone=user_data.phone,
        role=user_data.role
    )
    db.add(db_user)
    db.flush()

    if user_data.role == "customer":
        customer = Customer(
            user_id=db_user.user_id,
            name=user_data.full_name,
            email=user_data.email,
            phone=user_data.phone
        )
        db.add(customer)

    db.commit()
    db.refresh(db_user)

    access_token = create_access_token({
        "user_id": db_user.user_id,
        "email": db_user.email,
        "role": db_user.role
    })

    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        user_id=db_user.user_id,
        role=db_user.role
    )

@app.post("/auth/login", response_model=TokenResponse)
async def login(request_body: dict, db: Session = Depends(get_db)):
    email = request_body.get("email")
    password = request_body.get("password")

    if not email or not password:
        raise HTTPException(status_code=400, detail="Email and password required")

    user = db.query(User).filter(User.email == email).first()
    if not user or not verify_password(password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    if not user.is_active:
        raise HTTPException(status_code=401, detail="User is inactive")

    access_token = create_access_token({
        "user_id": user.user_id,
        "email": user.email,
        "role": user.role
    })

    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        user_id=user.user_id,
        role=user.role
    )

@app.get("/users/me")
async def get_current_user_info(current_user: User = Depends(get_current_user)):
    return {
        "user_id": current_user.user_id,
        "email": current_user.email,
        "full_name": current_user.full_name,
        "role": current_user.role
    }

@app.post("/orders")
async def create_order(order: OrderCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != UserRole.customer:
        raise HTTPException(status_code=403, detail="Only customers can create orders")

    customer = db.query(Customer).filter(Customer.user_id == current_user.user_id).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")

    zone = db.query(Zone).filter(Zone.zone_id == order.zone_id).first()
    if not zone:
        raise HTTPException(status_code=404, detail="Zone not found")

    estimated_delivery = datetime.utcnow() + timedelta(minutes=zone.avg_delivery_minutes)
    db_order = Order(
        customer_id=customer.customer_id,
        zone_id=order.zone_id,
        delivery_address=order.delivery_address,
        estimated_delivery_at=estimated_delivery
    )
    db.add(db_order)
    db.flush()

    for item in order.items:
        db_item = OrderItem(order_id=db_order.order_id, **item.dict())
        db.add(db_item)

    db.commit()
    db.refresh(db_order)

    try:
        mongo_db = await get_mongodb()
        if mongo_db:
            event_doc = {
                "order_id": db_order.order_id,
                "event_type": "PLACED",
                "status": "placed",
                "note": "Order placed successfully",
                "location_hint": zone.zone_name,
                "timestamp": datetime.utcnow(),
                "updated_by": None
            }
            await mongo_db["delivery_events"].insert_one(event_doc)
    except Exception as e:
        print(f"MongoDB insert failed: {e}")

    return db_order

@app.get("/orders")
async def list_orders(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role == UserRole.customer:
        customer = db.query(Customer).filter(Customer.user_id == current_user.user_id).first()
        if not customer:
            return []
        orders = db.query(Order).filter(Order.customer_id == customer.customer_id).all()
    elif current_user.role == UserRole.admin:
        orders = db.query(Order).all()
    elif current_user.role == UserRole.agent:
        assignments = db.query(Assignment).all()
        order_ids = [a.order_id for a in assignments]
        orders = db.query(Order).filter(Order.order_id.in_(order_ids)).all() if order_ids else []
    else:
        orders = []

    return orders

@app.get("/orders/{order_id}")
async def get_order(order_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    order = db.query(Order).filter(Order.order_id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    customer = db.query(Customer).filter(Customer.customer_id == order.customer_id).first()
    if current_user.role == UserRole.customer and customer.user_id != current_user.user_id:
        raise HTTPException(status_code=403, detail="Not authorized to view this order")

    items = db.query(OrderItem).filter(OrderItem.order_id == order_id).all()

    timeline = []
    try:
        mongo_db = await get_mongodb()
        if mongo_db:
            events = await mongo_db["delivery_events"].find({"order_id": order_id}).to_list(None)
            timeline = events if events else []
    except Exception as e:
        print(f"MongoDB fetch failed: {e}")
        timeline = []

    order_dict = {
        "order_id": order.order_id,
        "customer_id": order.customer_id,
        "zone_id": order.zone_id,
        "status": order.status,
        "delivery_address": order.delivery_address,
        "created_at": order.created_at.isoformat() if order.created_at else None,
        "estimated_delivery_at": order.estimated_delivery_at.isoformat() if order.estimated_delivery_at else None,
        "items": [{"item_id": i.item_id, "item_name": i.item_name, "quantity": i.quantity, "order_id": i.order_id} for i in items]
    }

    return {"order": order_dict, "timeline": timeline}

@app.get("/zones")
async def list_zones(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    zones = db.query(Zone).all()
    result = []
    for zone in zones:
        agent_count = db.query(Agent).filter(Agent.zone_id == zone.zone_id).count()
        result.append({
            "zone_id": zone.zone_id,
            "zone_name": zone.zone_name,
            "avg_delivery_minutes": zone.avg_delivery_minutes,
            "agent_count": agent_count
        })
    return result

@app.post("/agents/register")
async def register_agent(agent_data: AgentCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != UserRole.admin:
        raise HTTPException(status_code=403, detail="Only admins can register agents")

    db_agent = Agent(user_id=current_user.user_id, **agent_data.dict())
    db.add(db_agent)
    db.commit()
    db.refresh(db_agent)
    return db_agent

@app.get("/agents")
async def list_agents(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    agents = db.query(Agent).all()
    result = []
    for agent in agents:
        active_count = db.query(Assignment).filter(
            Assignment.agent_id == agent.agent_id
        ).count()
        result.append({
            "agent_id": agent.agent_id,
            "name": agent.name,
            "phone": agent.phone,
            "zone_id": agent.zone_id,
            "availability_status": agent.availability_status,
            "active_assignments": active_count
        })
    return result

@app.get("/agents/{agent_id}/orders")
async def get_agent_orders(agent_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    agent = db.query(Agent).filter(Agent.agent_id == agent_id).first()
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")

    if current_user.role == UserRole.agent and agent.user_id != current_user.user_id:
        raise HTTPException(status_code=403, detail="Not authorized")

    assignments = db.query(Assignment).filter(Assignment.agent_id == agent_id).all()
    orders = []
    for assignment in assignments:
        order = db.query(Order).filter(Order.order_id == assignment.order_id).first()
        if order:
            orders.append(order)
    return orders

@app.patch("/agents/{agent_id}/availability")
async def update_agent_availability(agent_id: int, update: AgentAvailabilityUpdate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    agent = db.query(Agent).filter(Agent.agent_id == agent_id).first()
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")

    if current_user.role == UserRole.agent:
        my_agent = db.query(Agent).filter(Agent.user_id == current_user.user_id).first()
        if not my_agent or my_agent.agent_id != agent_id:
            raise HTTPException(status_code=403, detail="Not authorized")

    agent.availability_status = update.availability_status
    db.commit()
    db.refresh(agent)
    return agent

@app.get("/orders/{order_id}/suggest-agent")
async def suggest_agent(order_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != UserRole.admin:
        raise HTTPException(status_code=403, detail="Only admins can suggest agents")

    order = db.query(Order).filter(Order.order_id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    available_agents = db.query(Agent).filter(
        Agent.zone_id == order.zone_id,
        Agent.availability_status == AvailabilityStatus.available
    ).all()

    if not available_agents:
        raise HTTPException(status_code=404, detail="No available agents in zone")

    agent_loads = []
    for agent in available_agents:
        active_count = db.query(Assignment).filter(
            Assignment.agent_id == agent.agent_id
        ).count()
        agent_loads.append((agent, active_count))

    best_agent = min(agent_loads, key=lambda x: x[1])[0]
    return best_agent

@app.post("/orders/{order_id}/assign")
async def assign_order(order_id: int, assignment: AssignmentCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != UserRole.admin:
        raise HTTPException(status_code=403, detail="Only admins can assign orders")

    order = db.query(Order).filter(Order.order_id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    agent = db.query(Agent).filter(Agent.agent_id == assignment.agent_id).first()
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")

    if agent.zone_id != order.zone_id:
        raise HTTPException(status_code=400, detail="Agent is not in the order's zone")

    existing = db.query(Assignment).filter(Assignment.order_id == order_id).first()
    if existing:
        raise HTTPException(status_code=400, detail="Order already assigned")

    db_assignment = Assignment(order_id=order_id, agent_id=assignment.agent_id)
    db.add(db_assignment)
    agent.availability_status = AvailabilityStatus.busy
    db.commit()
    db.refresh(db_assignment)

    try:
        mongo_db = await get_mongodb()
        if mongo_db:
            event_doc = {
                "order_id": order_id,
                "event_type": "ASSIGNMENT",
                "status": "assigned",
                "note": f"Assigned to {agent.name}",
                "location_hint": agent.zone.zone_name if agent.zone else "",
                "timestamp": datetime.utcnow(),
                "updated_by": agent.agent_id
            }
            await mongo_db["delivery_events"].insert_one(event_doc)
    except Exception as e:
        print(f"MongoDB insert failed: {e}")

    await manager.broadcast(order_id, {
        "type": "assignment",
        "agent_id": agent.agent_id,
        "agent_name": agent.name
    })

    return db_assignment

@app.patch("/orders/{order_id}/status")
async def update_order_status(order_id: int, status_update: StatusUpdate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != UserRole.agent:
        raise HTTPException(status_code=403, detail="Only agents can update order status")

    order = db.query(Order).filter(Order.order_id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    order.status = status_update.status

    if status_update.status == OrderStatus.delivered:
        assignment = db.query(Assignment).filter(Assignment.order_id == order_id).first()
        if assignment:
            agent = db.query(Agent).filter(Agent.agent_id == assignment.agent_id).first()
            if agent:
                agent.availability_status = AvailabilityStatus.available

    db.commit()

    try:
        mongo_db = await get_mongodb()
        if mongo_db:
            event_doc = {
                "order_id": order_id,
                "event_type": "STATUS_UPDATE",
                "status": status_update.status,
                "note": status_update.note,
                "location_hint": order.zone.zone_name if order.zone else "",
                "timestamp": datetime.utcnow(),
                "updated_by": current_user.user_id
            }
            await mongo_db["delivery_events"].insert_one(event_doc)
    except Exception as e:
        print(f"MongoDB insert failed: {e}")

    await manager.broadcast(order_id, {
        "type": "status_update",
        "status": status_update.status,
        "note": status_update.note
    })

    return order

@app.post("/feedback")
async def submit_feedback(feedback: FeedbackCreate, order_id: int = Query(...), current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != UserRole.customer:
        raise HTTPException(status_code=403, detail="Only customers can submit feedback")

    order = db.query(Order).filter(Order.order_id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    if order.status != OrderStatus.delivered:
        raise HTTPException(status_code=400, detail="Feedback can only be submitted for delivered orders")

    existing = db.query(Feedback).filter(Feedback.order_id == order_id).first()
    if existing:
        raise HTTPException(status_code=400, detail="Feedback already submitted for this order")

    sentiment = analyze_sentiment(feedback.comments)

    assignment = db.query(Assignment).filter(Assignment.order_id == order_id).first()
    agent_id = assignment.agent_id if assignment else None

    db_feedback = Feedback(
        order_id=order_id,
        agent_id=agent_id,
        user_id=current_user.user_id,
        rating=feedback.rating,
        comments=feedback.comments,
        sentiment=sentiment
    )
    db.add(db_feedback)
    db.commit()
    db.refresh(db_feedback)
    return db_feedback

@app.get("/orders/{order_id}/feedback")
async def get_feedback(order_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    feedback = db.query(Feedback).filter(Feedback.order_id == order_id).first()
    if not feedback:
        raise HTTPException(status_code=404, detail="Feedback not found")
    return feedback

@app.get("/customers/{customer_id}/orders")
async def get_customer_orders(customer_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    customer = db.query(Customer).filter(Customer.customer_id == customer_id).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")

    if current_user.role == UserRole.customer and customer.user_id != current_user.user_id:
        raise HTTPException(status_code=403, detail="Not authorized")

    return db.query(Order).filter(Order.customer_id == customer_id).all()

@app.get("/analytics/summary")
async def analytics_summary(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    statuses = [OrderStatus.placed, OrderStatus.picked_up, OrderStatus.in_transit, OrderStatus.delivered]
    result = {}
    for status in statuses:
        count = db.query(Order).filter(Order.status == status).count()
        result[status.value] = count
    result['total'] = sum(result.values())
    return result

@app.get("/analytics/zone-heatmap")
async def zone_heatmap(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    zones = db.query(Zone).all()
    result = []
    for zone in zones:
        orders = db.query(Order).filter(Order.zone_id == zone.zone_id).all()
        delivered_orders = [o for o in orders if o.status == OrderStatus.delivered]
        delivery_count = len(delivered_orders)
        avg_time = 0
        if delivered_orders:
            total_time = sum((o.estimated_delivery_at - o.created_at).total_seconds() / 60 for o in delivered_orders)
            avg_time = total_time / len(delivered_orders)
        result.append({
            "zone_name": zone.zone_name,
            "delivery_count": delivery_count,
            "avg_delivery_time": max(0, avg_time)
        })
    return result

@app.get("/analytics/agent-leaderboard")
async def agent_leaderboard(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    agents = db.query(Agent).all()
    result = []
    for agent in agents:
        assignments = db.query(Assignment).filter(Assignment.agent_id == agent.agent_id).all()
        completed = sum(1 for a in assignments if db.query(Order).filter(Order.order_id == a.order_id).first().status == OrderStatus.delivered)
        ratings = db.query(Feedback).filter(Feedback.agent_id == agent.agent_id).all()
        avg_rating = sum(r.rating for r in ratings) / len(ratings) if ratings else 0
        result.append({
            "agent_id": agent.agent_id,
            "agent_name": agent.name,
            "completed_deliveries": completed,
            "avg_rating": avg_rating
        })
    return sorted(result, key=lambda x: (-x['completed_deliveries'], -x['avg_rating']))

@app.get("/analytics/peak-hours")
async def peak_hours(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    seven_days_ago = datetime.utcnow() - timedelta(days=7)
    orders = db.query(Order).filter(Order.created_at >= seven_days_ago).all()
    hourly_count = defaultdict(int)
    for order in orders:
        hour = order.created_at.hour
        hourly_count[hour] += 1
    result = [{"hour": h, "order_count": hourly_count[h]} for h in range(24)]
    return result

@app.websocket("/ws/orders/{order_id}")
async def websocket_endpoint(websocket: WebSocket, order_id: int):
    await manager.connect(order_id, websocket)
    try:
        while True:
            data = await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(order_id, websocket)
