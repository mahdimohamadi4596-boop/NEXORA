import json
from pathlib import Path

from app.database import Base, SessionLocal, engine
from app.models import (
    Banner,
    Category,
    Product,
    Promotion,
    Review,
)

# مسیر: nexora/backend/app/seed.py → nexora/data/
DATA_DIR = Path(__file__).resolve().parent.parent.parent / "data"


def load_json(name):
    with open(DATA_DIR / name, encoding="utf-8") as f:
        return json.load(f)


def seed():
    catalog = load_json("products.json")
    banners = load_json("banners.json")["banners"]
    promotions = load_json("promotions.json")["promotions"]
    reviews = load_json("reviews.json")["reviews"]

    # برای نمایش دمو، هر بار جدول‌ها از نو ساخته می‌شوند
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        for cat in catalog["categories"]:
            db.add(Category(slug=cat["slug"], label=cat["label"]))

        for item in catalog["products"]:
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

        for item in banners:
            db.add(
                Banner(
                    id=item["id"],
                    title=item["title"],
                    subtitle=item["subtitle"],
                    cta_label=item["cta_label"],
                    cta_href=item["cta_href"],
                    image=item.get("image"),
                    image_mobile=item.get("image_mobile"),
                )
            )

        for item in promotions:
            db.add(
                Promotion(
                    id=item["id"],
                    tag=item.get("tag", ""),
                    title=item["title"],
                    subtitle=item.get("subtitle", ""),
                    href=item["href"],
                    image=item.get("image"),
                )
            )

        for item in reviews:
            db.add(
                Review(
                    id=item["id"],
                    name=item["name"],
                    rating=item["rating"],
                    buyer=item.get("buyer", False),
                    date=item["date"],
                    text=item.get("text", ""),
                )
            )

        db.commit()
        print(
            f"{len(catalog['categories'])} دسته، {len(catalog['products'])} محصول، "
            f"{len(banners)} بنر، {len(promotions)} تخفیف و {len(reviews)} نظر وارد شد."
        )
    finally:
        db.close()


if __name__ == "__main__":
    seed()