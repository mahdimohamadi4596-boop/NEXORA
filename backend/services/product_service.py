#توضیح: این فایل تنها جایی است که داده محصولات را می‌خواند. روت‌ها (routes) مستقیم فایل JSON را باز نمی‌کنند، بلکه از این سرویس استفاده می‌کنند. اگر روزی منبع داده عوض شود (مثلاً دیتابیس)، فقط این فایل تغییر می‌کند.

import json
from pathlib import Path

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
PRODUCTS_PATH = DATA_DIR / "products.json"
IMAGE_DIR = DATA_DIR / "image"

# پسوندهایی که برای عکس محصول مجاز هستند
IMAGE_EXTENSIONS = (".jpg", ".jpeg", ".png", ".webp")


def _load_products() -> list[dict]:
    with PRODUCTS_PATH.open(encoding="utf-8") as f:
        return json.load(f)


def _find_image_url(image_name: str) -> str | None:
    """فایل عکس را با هر پسوند مجاز پیدا می‌کند و آدرس عمومی آن را برمی‌گرداند."""
    if not image_name:
        return None
    for ext in IMAGE_EXTENSIONS:
        if (IMAGE_DIR / f"{image_name}{ext}").exists():
            return f"/images/{image_name}{ext}"
    return None


def _to_public(product: dict) -> dict:
    """فیلدهایی را که به فرانت‌اند می‌رسند آماده می‌کند."""
    result = {k: v for k, v in product.items() if k != "image"}
    result["image_url"] = _find_image_url(product.get("image", ""))
    return result


def get_all_products() -> list[dict]:
    return [_to_public(p) for p in _load_products()]


def get_product_by_id(product_id: str) -> dict | None:
    for product in _load_products():
        if product["id"] == product_id:
            return _to_public(product)
    return None