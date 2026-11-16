from pathlib import Path

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

from backend.routes.products import router as products_router

app = FastAPI(title="NEXORA")

BASE_DIR = Path(__file__).resolve().parent
FRONTEND_DIR = BASE_DIR.parent / "frontend"
IMAGE_DIR = BASE_DIR / "data" / "image"


@app.get("/api/health")
def health():
    return {"status": "ok"}


app.include_router(products_router)

# مسیر عکس‌ها: فایل mouse-001.jpg در IMAGE_DIR به آدرس /images/mouse-001.jpg می‌رسد
app.mount("/images", StaticFiles(directory=IMAGE_DIR), name="images")

# این باید همیشه آخر بماند، چون "/" همه آدرس‌ها را می‌گیرد
app.mount("/", StaticFiles(directory=FRONTEND_DIR, html=True), name="frontend")