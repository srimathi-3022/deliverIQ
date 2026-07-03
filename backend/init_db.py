import os
import sys
from datetime import datetime

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./deliveryiq.db")

os.environ["DATABASE_URL"] = DATABASE_URL

try:
    from database import engine, Base
    from models import User, Zone, Agent, Customer, UserRole
    from auth import hash_password
    from sqlalchemy.orm import sessionmaker

    print(f"Using database: {DATABASE_URL}")

    Base.metadata.create_all(bind=engine)
    print("[OK] Tables created successfully")

    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    db = SessionLocal()

    try:
        users_data = [
            {'email': 'admin@example.com', 'password': 'password', 'full_name': 'Admin User', 'phone': '555-0001', 'role': UserRole.admin},
            {'email': 'agent@example.com', 'password': 'password', 'full_name': 'John Agent', 'phone': '555-0002', 'role': UserRole.agent},
            {'email': 'test@example.com', 'password': 'password', 'full_name': 'Test Customer', 'phone': '555-0003', 'role': UserRole.customer},
        ]

        for u_data in users_data:
            if not db.query(User).filter(User.email == u_data['email']).first():
                user = User(
                    email=u_data['email'],
                    password_hash=hash_password(u_data['password']),
                    full_name=u_data['full_name'],
                    phone=u_data['phone'],
                    role=u_data['role']
                )
                db.add(user)
                db.flush()

                if u_data['role'] == UserRole.customer:
                    customer = Customer(
                        user_id=user.user_id,
                        name=u_data['full_name'],
                        email=u_data['email'],
                        phone=u_data['phone']
                    )
                    db.add(customer)

        db.commit()
        print("[OK] Users created (admin@, agent@, test@example.com all with password 'password')")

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
        print("[OK] Zones created")

        agent_users_data = [
            {'email': 'agent1@example.com', 'password': 'password', 'full_name': 'John Smith', 'phone': '555-1001', 'zone_id': 1},
            {'email': 'agent2@example.com', 'password': 'password', 'full_name': 'Sarah Johnson', 'phone': '555-1002', 'zone_id': 1},
            {'email': 'agent3@example.com', 'password': 'password', 'full_name': 'Mike Brown', 'phone': '555-1003', 'zone_id': 2},
            {'email': 'agent4@example.com', 'password': 'password', 'full_name': 'Lisa Davis', 'phone': '555-1004', 'zone_id': 2},
            {'email': 'agent5@example.com', 'password': 'password', 'full_name': 'Robert Wilson', 'phone': '555-1005', 'zone_id': 3},
            {'email': 'agent6@example.com', 'password': 'password', 'full_name': 'Emma Martinez', 'phone': '555-1006', 'zone_id': 3},
        ]

        for a_data in agent_users_data:
            if not db.query(User).filter(User.email == a_data['email']).first():
                agent_user = User(
                    email=a_data['email'],
                    password_hash=hash_password(a_data['password']),
                    full_name=a_data['full_name'],
                    phone=a_data['phone'],
                    role=UserRole.agent
                )
                db.add(agent_user)
                db.flush()

                agent = Agent(
                    user_id=agent_user.user_id,
                    name=a_data['full_name'],
                    phone=a_data['phone'],
                    zone_id=a_data['zone_id']
                )
                db.add(agent)

        db.commit()
        print("[OK] Delivery agents created")

    finally:
        db.close()

    print("\n[OK] Database initialization complete!")
    print("\nTest Accounts:")
    print("  Admin: admin@example.com / password")
    print("  Agent: agent@example.com / password")
    print("  Customer: test@example.com / password")

except Exception as e:
    print(f"ERROR: {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)
