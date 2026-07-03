import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./deliveryiq.db")
    MONGODB_URL: str = os.getenv("MONGODB_URL", "mongodb+srv://loolaneshailesh:HYnxuLtjx6xcScrL@cluster0.kj1dfgj.mongodb.net/?appName=Cluster0")
    MONGODB_DB_NAME: str = "deliveryiq"
    SECRET_KEY: str = os.getenv("SECRET_KEY", "your-super-secret-key-change-in-production-12345")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440

    class Config:
        env_file = ".env"
        case_sensitive = True

settings = Settings()
