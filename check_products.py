import json
from pathlib import Path

BASE = Path(__file__).resolve().parent / "backend" / "data"
PRODUCTS_PATH = BASE / "products.json"
IMAGE_DIR = BASE / "image"

REQUIRED = {
    "id": str,
    "name": str,
    "category": str,
    "price": int,
    "stock": int,
    "description": str,
    "image": str,
}

products = json.loads(PRODUCTS_PATH.read_text(encoding="utf-8"))
errors = []
warnings = []
seen_ids = set()

for index, product in enumerate(products):
    label = product.get("id", f"index {index}")

    for field, expected_type in REQUIRED.items():
        if field not in product:
            errors.append(f"{label}: missing field '{field}'")
        elif not isinstance(product[field], expected_type):
            errors.append(f"{label}: '{field}' should be {expected_type.__name__}")

    product_id = product.get("id")
    if product_id in seen_ids:
        errors.append(f"duplicate id: {product_id}")
    seen_ids.add(product_id)

    if isinstance(product.get("stock"), int) and product["stock"] < 0:
        errors.append(f"{label}: stock is negative")

    image = product.get("image")
    if isinstance(image, str) and image and not (IMAGE_DIR / image).exists():
        warnings.append(f"{label}: image file not added yet: {image}")

print(f"{len(products)} products checked")
print("\n".join(errors) if errors else "OK: no errors found")
if warnings:
    print(f"{len(warnings)} warnings (images not added yet):")
    print("\n".join(warnings[:5]), "...")