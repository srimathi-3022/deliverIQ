# database.py
# Connects to BOTH PostgreSQL and MongoDB.
# Import pg_pool and events_collection from here in your routes.

import asyncpg
import motor.motor_asyncio
from dotenv import load_dotenv
import os

load_dotenv()  # reads your .env file

# ── PostgreSQL ─────────────────────────────────────────────
pg_pool = None  # filled when app starts

async def startup():
    global pg_pool
    pg_pool = await asyncpg.create_pool(
        host=os.getenv("PG_HOST", "localhost"),
        port=int(os.getenv("PG_PORT", 5432)),
        user=os.getenv("PG_USER", "deliveriq_user"),
        password=os.getenv("PG_PASSWORD", "deliveriq_pass"),
        database=os.getenv("PG_DB", "deliveriq"),
        min_size=2,
        max_size=10,
    )
    print("✅ PostgreSQL connected")

async def shutdown():
    if pg_pool:
        await pg_pool.close()

async def get_pg():
    # Use this as:  db = Depends(get_pg)  in your routes
    async with pg_pool.acquire() as conn:
        yield conn

# ── MongoDB ────────────────────────────────────────────────
# motor = async version of pymongo (works with FastAPI)
mongo_client = motor.motor_asyncio.AsyncIOMotorClient(
    os.getenv("MONGO_URI", "mongodb://localhost:27017")
)
mongo_db = mongo_client[os.getenv("MONGO_DB", "deliveriq")]

# The only collection you use — delivery timeline events
events_collection = mongo_db["delivery_events"]  # ← was wrong name before