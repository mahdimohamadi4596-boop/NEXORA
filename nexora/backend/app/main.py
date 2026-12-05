from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app import models  # noqa: F401  (ثبت جدول‌ها قبل از ساخت)
from app.database import Base, engine
from app.products import router as products_router
from app.content import router as content_router
from app.auth import router as auth_router
from app.cart import router as cart_router

Base.metadata.create_all(bind=engine)

app = FastAPI(title="NEXORA API")

# فرانت‌اند روی پورت ۸۰۰۰ اجرا می‌شود و API روی ۸۰۰۱
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8000", "http://127.0.0.1:8000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(products_router)
app.include_router(content_router)
app.include_router(auth_router)
app.include_router(cart_router)

@app.get("/api/health")
def health():
    return {"status": "ok"}

