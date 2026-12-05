from fastapi import APIRouter, Depends, HTTPException, Query as QueryParam
from sqlalchemy.orm import Session

from app.database import get_db
from app.filters import apply_filters
from app.models import Category, Product
from app.schemas import CategoryOut, ProductOut

router = APIRouter(prefix="/api", tags=["catalog"])


@router.get("/categories", response_model=list[CategoryOut])
def list_categories(db: Session = Depends(get_db)):
    return db.query(Category).all()


@router.get("/brands", response_model=list[str])
def list_brands(db: Session = Depends(get_db)):
    rows = db.query(Product.brand).distinct().order_by(Product.brand).all()
    return [row[0] for row in rows]


@router.get("/products")
def list_products(
    db: Session = Depends(get_db),
    q: str | None = None,
    category: list[str] | None = QueryParam(default=None),
    brand: list[str] | None = QueryParam(default=None),
    price: str | None = None,
    connection: str | None = None,
    in_stock: bool = False,
    discount: bool = False,
    is_new: bool = False,
    rgb: bool = False,
    sort: str = "popular",
    page: int = 1,
    page_size: int = 20,
):
    # حداکثر اندازه صفحه برای جلوگیری از درخواست‌های سنگین
    page = max(page, 1)
    page_size = min(max(page_size, 1), 100)

    query = apply_filters(
        db.query(Product),
        q=q,
        categories=category,
        brands=brand,
        price=price,
        connection=connection,
        in_stock=in_stock,
        discount=discount,
        is_new=is_new,
        rgb=rgb,
        sort=sort,
    )

    total = query.count()
    items = query.offset((page - 1) * page_size).limit(page_size).all()

    return {
        "total": total,
        "page": page,
        "page_size": page_size,
        "items": [ProductOut.model_validate(item).model_dump() for item in items],
    }


@router.get("/products/{product_id}", response_model=ProductOut)
def get_product(product_id: int, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == product_id).first()
    if product is None:
        raise HTTPException(status_code=404, detail="محصول پیدا نشد")
    return product