from pathlib import Path

from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

# فایل دیتابیس کنار پوشه backend ساخته می‌شود
DB_PATH = Path(__file__).resolve().parent.parent / "nexora.db"
DATABASE_URL = f"sqlite:///{DB_PATH}"

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(bind=engine, autoflush=False)
Base = declarative_base()


# هر درخواست یک نشست جدید می‌گیرد و بعد از پایان آن را می‌بندد
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()