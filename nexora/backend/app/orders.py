import random
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session as DBSession

from app.auth import get_current_user
from app.cart import SHIPPING_COST, _build_cart, _promo_store
from app.database import get_db
from app.models import CartItem, Category, Order, OrderItem, Product, User
from app.schemas import CheckoutIn, OrderItemOut, OrderOut, OrderSummaryOut

router = APIRouter(prefix="/api/orders", tags=["orders"])

STEP_MINUTES = 2
STATUSES = [
    "ثبت شده",
    "در حال پردازش",
    "آماده ارسال",
    "ارسال شده",
    "تحویل داده شده",
]
ONLINE_SUCCESS_RATE = 0.8


def _now() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)


def _status_index(order: Order) -> int:
    # وضعیت زمان‌محور: هر STEP_MINUTES دقیقه یک مرحله جلو می‌رود
    minutes = (_now() - order.created_at).total_seconds() / 60
    return min(len(STATUSES) - 1, int(minutes // STEP_MINUTES))


def _new_code(db: DBSession) -> str:
    # کد یکتا: NX- و ۸ رقم تصادفی که قبلاً در دیتابیس نباشد
    while True:
        code = f"NX-{random.randint(10_000_000, 99_999_999)}"
        if not db.query(Order).filter(Order.code == code).first():
            return code


def _order_items(db: DBSession, order: Order) -> list[OrderItemOut]:
    rows = db.query(OrderItem).filter(OrderItem.order_id == order.id).order_by(OrderItem.id).all()
    return [
        OrderItemOut(
            product_id=row.product_id,
            name=row.name,
            image=row.image,
            label=row.label,
            price=row.price,
            qty=row.qty,
        )
        for row in rows
    ]


def _to_out(db: DBSession, order: Order) -> OrderOut:
    index = _status_index(order)
    return OrderOut(
        code=order.code,
        created_at=order.created_at.isoformat(),
        payment=order.payment,
        status_index=index,
        status_label=STATUSES[index],
        cancelled=order.cancelled,
        buyer_name=order.buyer_name,
        buyer_phone=order.buyer_phone,
        province=order.province,
        city=order.city,
        address=order.address,
        postal=order.postal,
        note=order.note,
        subtotal=order.subtotal,
        discount=order.discount,
        promo_code=order.promo_code,
        shipping_cost=order.shipping_cost,
        total=order.total,
        items=_order_items(db, order),
    )


def _summary(db: DBSession, order: Order) -> OrderSummaryOut:
    index = _status_index(order)
    return OrderSummaryOut(
        code=order.code,
        created_at=order.created_at.isoformat(),
        payment=order.payment,
        status_index=index,
        status_label=STATUSES[index],
        cancelled=order.cancelled,
        total=order.total,
        items=_order_items(db, order),
    )


@router.post("", response_model=OrderOut, status_code=201)
def create_order(
    payload: CheckoutIn,
    user: User = Depends(get_current_user),
    db: DBSession = Depends(get_db),
):
    if payload.payment == "installment":
        raise HTTPException(status_code=400, detail="برای پرداخت اقساطی ابتدا اکانت NEXORA Prime خریداری کنید")

    cart = _build_cart(db, user, _promo_store.get(user.id))
    available_lines = [line for line in cart.items if line.available]
    if not available_lines:
        raise HTTPException(status_code=400, detail="سبد خرید خالی است")

    # پرداخت اینترنتی نمایشی: به‌طور تصادفی موفق یا ناموفق
    if payload.payment == "online" and random.random() > ONLINE_SUCCESS_RATE:
        raise HTTPException(status_code=402, detail="پرداخت انجام نشد. دوباره تلاش کنید یا روش دیگری انتخاب کنید")

    categories = {c.slug: c.label for c in db.query(Category).all()}

    order = Order(
        code=_new_code(db),
        user_id=user.id,
        created_at=_now(),
        payment=payload.payment,
        buyer_name=payload.full_name.strip(),
        buyer_phone=payload.phone,
        province=payload.province.strip(),
        city=payload.city.strip(),
        address=payload.address.strip(),
        postal=payload.postal,
        note=payload.note.strip(),
        subtotal=cart.subtotal,
        discount=cart.discount,
        promo_code=cart.promo_code,
        shipping_cost=cart.shipping,
        total=cart.total,
    )
    db.add(order)
    db.flush()

    # قیمت و نام محصول در زمان ثبت سفارش ذخیره می‌شود
    for line in available_lines:
        product = db.query(Product).filter(Product.id == line.product_id).first()
        db.add(
            OrderItem(
                order_id=order.id,
                product_id=product.id,
                name=product.name,
                image=product.image,
                label=categories.get(product.category, ""),
                price=product.price,
                qty=line.qty,
            )
        )
        product.sold += line.qty
        product.stock = max(product.stock - line.qty, 0)

    db.query(CartItem).filter(CartItem.user_id == user.id).delete()
    _promo_store.pop(user.id, None)
    db.commit()
    db.refresh(order)

    return _to_out(db, order)


@router.get("", response_model=list[OrderSummaryOut])
def list_my_orders(user: User = Depends(get_current_user), db: DBSession = Depends(get_db)):
    orders = db.query(Order).filter(Order.user_id == user.id).order_by(Order.id.desc()).all()
    return [_summary(db, order) for order in orders]


@router.get("/{code}", response_model=OrderOut)
def track_order(
    code: str,
    user: User = Depends(get_current_user),
    db: DBSession = Depends(get_db),
):
    order = (
        db.query(Order)
        .filter(Order.code == code.strip().upper(), Order.user_id == user.id)
        .first()
    )
    if order is None:
        raise HTTPException(status_code=404, detail="سفارشی با این کد پیدا نشد")
    return _to_out(db, order)


@router.post("/{code}/cancel", response_model=OrderOut)
def cancel_order(
    code: str,
    user: User = Depends(get_current_user),
    db: DBSession = Depends(get_db),
):
    order = (
        db.query(Order)
        .filter(Order.code == code.strip().upper(), Order.user_id == user.id)
        .first()
    )
    if order is None:
        raise HTTPException(status_code=404, detail="سفارشی با این کد پیدا نشد")

    order.cancelled = True
    db.commit()
    return _to_out(db, order)