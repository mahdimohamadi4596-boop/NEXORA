from pathlib import Path

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

app = FastAPI(title="NEXORA")


@app.get("/api/health")
def health():
    return {"status": "ok"}


# مسیر پوشه frontend نسبت به محل همین فایل محاسبه می‌شود.
FRONTEND_DIR = Path(__file__).resolve().parent.parent / "frontend"

# این خط باید آخر فایل باشد تا مسیرهای /api اول بررسی شوند.
app.mount("/", StaticFiles(directory=FRONTEND_DIR, html=True), name="frontend")