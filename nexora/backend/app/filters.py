from sqlalchemy import or_
from sqlalchemy.orm import Query

from app.models import Category, Product

# بازه‌های قیمت مطابق صفحه محصولات فرانت‌اند (به تومان)
PRICE_RANGES = {
    "low": (0, 500_000),
    "mid": (500_000, 1_500_000),
    "high": (1_500_000, 3_000_000),
    "premium": (3_000_000, None),
}

WIRELESS_HINTS = ["2.4GHz", "Bluetooth"]
WIRED_HINTS = ["سیمی", "USB", "AUX", "3.5mm"]

SORTS = {
    "popular": Product.sold.desc(),
    "newest": (Product.is_new.desc(), Product.id.desc()),
    "cheapest": Product.price.asc(),
    "expensive": Product.price.desc(),
}


def apply_filters(
    query: Query,
    *,
    q: str | None = None,
    categories: list[str] | None = None,
    brands: list[str] | None = None,
    price: str | None = None,
    connection: str | None = None,
    in_stock: bool = False,
    discount: bool = False,
    is_new: bool = False,
    rgb: bool = False,
    sort: str = "popular",
) -> Query:
    if q:
        term = f"%{q.strip()}%"
        category_slugs = [c.slug for c in query.session.query(Category).filter(Category.label.ilike(term)).all()]
        query = query.filter(
            or_(
                Product.name.ilike(term),
                Product.brand.ilike(term),
                Product.category.in_(category_slugs),
            )
        )

    if categories:
        query = query.filter(Product.category.in_(categories))

    if brands:
        query = query.filter(Product.brand.in_(brands))

    if price in PRICE_RANGES:
        low, high = PRICE_RANGES[price]
        query = query.filter(Product.price >= low)
        if high is not None:
            query = query.filter(Product.price < high)

    if connection == "wireless":
        query = query.filter(or_(*[Product.specifications["connection"].as_string().contains(h) for h in WIRELESS_HINTS]))
    elif connection == "wired":
        query = query.filter(or_(*[Product.specifications["connection"].as_string().contains(h) for h in WIRED_HINTS]))

    if in_stock:
        query = query.filter(Product.stock > 0)

    if discount:
        query = query.filter(Product.discount_percent > 0)

    if is_new:
        query = query.filter(Product.is_new.is_(True))

    if rgb:
        query = query.filter(Product.specifications["lighting"].as_string() == "RGB")

    order = SORTS.get(sort, SORTS["popular"])
    if isinstance(order, tuple):
        return query.order_by(*order)
    return query.order_by(order)