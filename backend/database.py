from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from config import settings
import os

database_url = os.getenv("DATABASE_URL", "sqlite:///./deliveryiq.db")

if "postgresql" in database_url:
    engine = create_engine(database_url, echo=False)
else:
    engine = create_engine(database_url, echo=False, connect_args={"check_same_thread": False})

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

mongodb_client = None
mongodb = None

async def init_mongodb():
    global mongodb_client, mongodb
    try:
        from motor.motor_asyncio import AsyncClient
        mongodb_client = AsyncClient(settings.MONGODB_URL)
        mongodb = mongodb_client[settings.MONGODB_DB_NAME]
        print("[OK] MongoDB connected successfully")
        return mongodb
    except Exception as e:
        print(f"Warning: MongoDB connection failed: {e}")
        return None

async def get_mongodb():
    global mongodb
    if mongodb is None:
        mongodb = await init_mongodb()
    return mongodb

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
