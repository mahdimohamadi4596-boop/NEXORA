import json
from pathlib import Path

from app.database import Base, SessionLocal, engine
from app.models import Category, Product

# مسیر: nexora/backend/app/seed.py → nexora/data/products.json
DATA_FILE = Path(__file__).resolve().parent.parent.parent / "data" / "products.json"


def seed():
    with open(DATA_FILE, encoding="utf-8") as f:
        data = json.load(f)

    # برای نمایش دمو، هر بار جدول‌ها از نو ساخته می‌شوند
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        for cat in data["categories"]:
            db.add(Category(slug=cat["slug"], label=cat["label"]))

        for item in data["products"]:
            db.add(
                Product(
                    id=item["id"],
                    name=item["name"],
                    category=item["category"],
                    brand=item["brand"],
                    price=item["price"],
                    stock=item["stock"],
                    description=item["description"],
                    specifications=item["specifications"],
                    image=item["image"],
                    sold=item.get("sold", 0),
                    is_new=item.get("is_new", False),
                    is_featured=item.get("is_featured", False),
                    discount_percent=item.get("discount_percent", 0),
                )
            )

        db.commit()
        print(f"{len(data['categories'])} دسته و {len(data['products'])} محصول وارد شد.")
    finally:
        db.close()


if __name__ == "__main__":
    seed()