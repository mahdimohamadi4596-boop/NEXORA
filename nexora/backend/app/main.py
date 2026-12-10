from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app import models  # noqa: F401  (ثبت جدول‌ها قبل از ساخت)
from app.database import Base, engine
from app.products import router as products_router
from app.content import router as content_router
from app.auth import router as auth_router
from app.cart import router as cart_router
from app.orders import router as orders_router
from app.account import router as account_router

Base.metadata.create_all(bind=engine)

# اگر دیتابیس خالی است (مثلاً بعد از ری‌استارت در Free)، داده‌های دمو را وارد می‌کند
from app.database import SessionLocal
from app.models import Product
from app.seed import seed

_db = SessionLocal()
try:
    if _db.query(Product).count() == 0:
        seed()
finally:
    _db.close()

app = FastAPI(title="NEXORA API")

# فرانت‌اند روی پورت ۸۰۰۰ اجرا می‌شود و API روی ۸۰۰۱
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:8000",
        "http://127.0.0.1:8000",
        "https://mahdimohamadi4596-boop.github.io",
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(products_router)
app.include_router(content_router)
app.include_router(auth_router)
app.include_router(cart_router)
app.include_router(orders_router)
app.include_router(account_router)

@app.get("/api/health")
def health():
    return {"status": "ok"}

