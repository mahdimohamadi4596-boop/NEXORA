from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session as DBSession

from app.auth import get_current_user
from app.database import get_db
from app.models import CartItem, Product, User
from app.schemas import CartAddIn, CartLineOut, CartOut, CartUpdateIn, PromoIn

router = APIRouter(prefix="/api/cart", tags=["cart"])

SHIPPING_COST = 45_000
PROMO_CODE = "NEXORA10"
PROMO_PERCENT = 10


def _build_cart(db: DBSession, user: User, promo_code: str | None) -> CartOut:
    rows = (
        db.query(CartItem, Product)
        .join(Product, Product.id == CartItem.product_id)
        .filter(CartItem.user_id == user.id)
        .order_by(CartItem.id)
        .all()
    )

    lines = []
    for item, product in rows:
        available = product.stock > 0
        qty = min(item.qty, product.stock) if available else item.qty
        line_total = product.price * qty if available else 0
        lines.append(
            CartLineOut(
                product_id=product.id,
                name=product.name,
                brand=product.brand,
                image=product.image,
                price=product.price,
                stock=product.stock,
                qty=qty,
                line_total=line_total,
                available=available,
            )
        )

    subtotal = sum(line.line_total for line in lines)
    applied = promo_code == PROMO_CODE
    discount = round(subtotal * PROMO_PERCENT / 100) if applied else 0
    shipping = SHIPPING_COST if any(line.available for line in lines) else 0

    return CartOut(
        items=lines,
        subtotal=subtotal,
        discount=discount,
        shipping=shipping,
        total=subtotal - discount + shipping,
        promo_code=PROMO_CODE if applied else None,
        promo_percent=PROMO_PERCENT,
    )


def _get_promo(user: User, db: DBSession) -> str | None:
    # کد تخفیف فعال در سبد هر کاربر، همراه سبد ذخیره می‌شود
    return _promo_store.get(user.id)


# کد تخفیف فعال هر کاربر در حافظه نگه داشته می‌شود؛ با ری‌استارت سرور پاک می‌شود
_promo_store: dict[int, str] = {}


@router.get("", response_model=CartOut)
def get_cart(user: User = Depends(get_current_user), db: DBSession = Depends(get_db)):
    return _build_cart(db, user, _get_promo(user, db))


@router.post("/items", response_model=CartOut, status_code=201)
def add_item(
    payload: CartAddIn,
    user: User = Depends(get_current_user),
    db: DBSession = Depends(get_db),
):
    product = db.query(Product).filter(Product.id == payload.product_id).first()
    if product is None:
        raise HTTPException(status_code=404, detail="محصول پیدا نشد")

    item = (
        db.query(CartItem)
        .filter(CartItem.user_id == user.id, CartItem.product_id == product.id)
        .first()
    )
    if item is None:
        item = CartItem(user_id=user.id, product_id=product.id, qty=0)
        db.add(item)

    # تعداد از موجودی بیشتر نمی‌شود
    item.qty = min(item.qty + payload.qty, max(product.stock, 1))
    db.commit()
    return _build_cart(db, user, _get_promo(user, db))


@router.patch("/items/{product_id}", response_model=CartOut)
def update_item(
    product_id: int,
    payload: CartUpdateIn,
    user: User = Depends(get_current_user),
    db: DBSession = Depends(get_db),
):
    item = (
        db.query(CartItem)
        .filter(CartItem.user_id == user.id, CartItem.product_id == product_id)
        .first()
    )
    if item is None:
        raise HTTPException(status_code=404, detail="این محصول در سبد نیست")

    product = db.query(Product).filter(Product.id == product_id).first()
    item.qty = min(payload.qty, max(product.stock, 1))
    db.commit()
    return _build_cart(db, user, _get_promo(user, db))


@router.delete("/items/{product_id}", response_model=CartOut)
def remove_item(
    product_id: int,
    user: User = Depends(get_current_user),
    db: DBSession = Depends(get_db),
):
    db.query(CartItem).filter(
        CartItem.user_id == user.id, CartItem.product_id == product_id
    ).delete()
    db.commit()
    return _build_cart(db, user, _get_promo(user, db))


@router.put("/promo", response_model=CartOut)
def apply_promo(
    payload: PromoIn,
    user: User = Depends(get_current_user),
    db: DBSession = Depends(get_db),
):
    code = payload.code.strip().upper()
    if code != PROMO_CODE:
        raise HTTPException(status_code=400, detail="کد تخفیف معتبر نیست")

    _promo_store[user.id] = code
    return _build_cart(db, user, code)


@router.delete("/promo", response_model=CartOut)
def clear_promo(user: User = Depends(get_current_user), db: DBSession = Depends(get_db)):
    _promo_store.pop(user.id, None)
    return _build_cart(db, user, None)


@router.delete("", status_code=204)
def clear_cart(user: User = Depends(get_current_user), db: DBSession = Depends(get_db)):
    db.query(CartItem).filter(CartItem.user_id == user.id).delete()
    _promo_store.pop(user.id, None)
    db.commit()