import json
from pathlib import Path

path = Path("backend/data/products.json")
PREFIX = "backend/data/image/"

products = json.loads(path.read_text(encoding="utf-8"))

changed = 0
for product in products:
    image = product.get("image", "")
    if image.startswith(PREFIX):
        product["image"] = image[len(PREFIX):]
        changed += 1

path.write_text(
    json.dumps(products, ensure_ascii=False, indent=2) + "\n",
    encoding="utf-8",
)
print(f"{changed} image fields updated")