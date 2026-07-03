#!/bin/bash

echo "🚀 DeliverIQ Setup Script"
echo "========================"

echo "📦 Installing backend dependencies..."
cd backend
pip install -r requirements.txt
cd ..

echo "📦 Installing frontend dependencies..."
cd frontend
npm install
cd ..

echo "🗄️ Creating PostgreSQL database..."
psql -U postgres -c "CREATE DATABASE deliveryiq;" 2>/dev/null || echo "Database might already exist"

echo "📝 Creating PostgreSQL tables..."
python -c "
from backend.database import engine, Base
from backend import models
Base.metadata.create_all(bind=engine)
print('✅ Tables created successfully')
"

echo "🌱 Seeding initial data..."
python -c "
from backend.database import SessionLocal
from backend.models import Zone, Agent, Customer
from datetime import datetime

db = SessionLocal()

try:
    zones_data = [
        {'zone_name': 'Downtown', 'avg_delivery_minutes': 25},
        {'zone_name': 'Midtown', 'avg_delivery_minutes': 30},
        {'zone_name': 'Uptown', 'avg_delivery_minutes': 40},
        {'zone_name': 'Airport', 'avg_delivery_minutes': 50},
    ]

    for z in zones_data:
        if not db.query(Zone).filter(Zone.zone_name == z['zone_name']).first():
            zone = Zone(**z)
            db.add(zone)

    db.commit()
    print('✅ Zones created')

    agents_data = [
        {'name': 'John Smith', 'phone': '555-1001', 'zone_id': 1},
        {'name': 'Sarah Johnson', 'phone': '555-1002', 'zone_id': 1},
        {'name': 'Mike Brown', 'phone': '555-1003', 'zone_id': 2},
        {'name': 'Lisa Davis', 'phone': '555-1004', 'zone_id': 2},
        {'name': 'Robert Wilson', 'phone': '555-1005', 'zone_id': 3},
        {'name': 'Emma Martinez', 'phone': '555-1006', 'zone_id': 3},
    ]

    for a in agents_data:
        if not db.query(Agent).filter(Agent.name == a['name']).first():
            agent = Agent(**a)
            db.add(agent)

    db.commit()
    print('✅ Agents created')

    customer_data = [
        {'name': 'Test Customer', 'email': 'test@example.com', 'phone': '555-0000'},
    ]

    for c in customer_data:
        if not db.query(Customer).filter(Customer.email == c['email']).first():
            customer = Customer(**c)
            db.add(customer)

    db.commit()
    print('✅ Sample customer created')

finally:
    db.close()
"

echo ""
echo "✅ Setup Complete!"
echo ""
echo "📋 Next Steps:"
echo "1. Start Backend:  cd backend && python -m uvicorn main:app --reload --port 8000"
echo "2. Start Frontend: cd frontend && npm run dev"
echo ""
echo "🌐 Access the app at: http://localhost:3000"
echo ""
