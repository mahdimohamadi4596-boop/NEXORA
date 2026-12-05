from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session as DBSession

from app.auth import get_current_user
from app.database import get_db
from app.models import AccessibilitySetting, Address, Favorite, Product, User
from app.schemas import (
    AccessibilityIn,
    AddressIn,
    AddressOut,
    FavoriteOut,
    ProfileIn,
    UserOut,
)

router = APIRouter(prefix="/api/account", tags=["account"])


# ---------- پروفایل ----------
@router.get("/profile", response_model=UserOut)
def get_profile(user: User = Depends(get_current_user)):
    return UserOut.model_validate(user)


@router.put("/profile", response_model=UserOut)
def update_profile(
    payload: ProfileIn,
    user: User = Depends(get_current_user),
    db: DBSession = Depends(get_db),
):
    if payload.phone != user.phone and db.query(User).filter(User.phone == payload.phone).first():
        raise HTTPException(status_code=409, detail="این شماره قبلاً ثبت شده است")

    email = payload.email.lower() if payload.email else None
    if email and email != user.email and db.query(User).filter(User.email == email).first():
        raise HTTPException(status_code=409, detail="این ایمیل قبلاً ثبت شده است")

    user.first_name = payload.first_name.strip()
    user.last_name = payload.last_name.strip()
    user.phone = payload.phone
    user.email = email
    db.commit()
    db.refresh(user)
    return UserOut.model_validate(user)


# ---------- آدرس‌ها ----------
@router.get("/addresses", response_model=list[AddressOut])
def list_addresses(user: User = Depends(get_current_user), db: DBSession = Depends(get_db)):
    return db.query(Address).filter(Address.user_id == user.id).order_by(Address.id.desc()).all()


@router.post("/addresses", response_model=AddressOut, status_code=201)
def add_address(
    payload: AddressIn,
    user: User = Depends(get_current_user),
    db: DBSession = Depends(get_db),
):
    address = Address(
        user_id=user.id,
        province=payload.province.strip(),
        city=payload.city.strip(),
        address=payload.address.strip(),
        postal=payload.postal,
    )
    db.add(address)
    db.commit()
    db.refresh(address)
    return address


@router.delete("/addresses/{address_id}", status_code=204)
def delete_address(
    address_id: int,
    user: User = Depends(get_current_user),
    db: DBSession = Depends(get_db),
):
    address = (
        db.query(Address)
        .filter(Address.id == address_id, Address.user_id == user.id)
        .first()
    )
    if address is None:
        raise HTTPException(status_code=404, detail="آدرس پیدا نشد")
    db.delete(address)
    db.commit()


# ---------- دسترس‌پذیری ----------
@router.get("/accessibility", response_model=AccessibilityIn)
def get_accessibility(user: User = Depends(get_current_user), db: DBSession = Depends(get_db)):
    setting = db.query(AccessibilitySetting).filter(AccessibilitySetting.user_id == user.id).first()
    if setting is None:
        return AccessibilityIn()
    return AccessibilityIn(
        hearing=setting.hearing,
        vision=setting.vision,
        mobility=setting.mobility,
        speech=setting.speech,
    )


@router.put("/accessibility", response_model=AccessibilityIn)
def save_accessibility(
    payload: AccessibilityIn,
    user: User = Depends(get_current_user),
    db: DBSession = Depends(get_db),
):
    setting = db.query(AccessibilitySetting).filter(AccessibilitySetting.user_id == user.id).first()
    if setting is None:
        setting = AccessibilitySetting(user_id=user.id)
        db.add(setting)

    setting.hearing = payload.hearing
    setting.vision = payload.vision
    setting.mobility = payload.mobility
    setting.speech = payload.speech
    db.commit()
    return payload


# ---------- علاقه‌مندی‌ها ----------
def _favorite_out(product: Product) -> FavoriteOut:
    return FavoriteOut(
        product_id=product.id,
        name=product.name,
        brand=product.brand,
        image=product.image,
        price=product.price,
        stock=product.stock,
        category=product.category,
    )


@router.get("/favorites", response_model=list[FavoriteOut])
def list_favorites(user: User = Depends(get_current_user), db: DBSession = Depends(get_db)):
    rows = (
        db.query(Product)
        .join(Favorite, Favorite.product_id == Product.id)
        .filter(Favorite.user_id == user.id)
        .order_by(Favorite.id)
        .all()
    )
    return [_favorite_out(p) for p in rows]


@router.put("/favorites/{product_id}", status_code=204)
def add_favorite(
    product_id: int,
    user: User = Depends(get_current_user),
    db: DBSession = Depends(get_db),
):
    if db.query(Product).filter(Product.id == product_id).first() is None:
        raise HTTPException(status_code=404, detail="محصول پیدا نشد")

    exists = (
        db.query(Favorite)
        .filter(Favorite.user_id == user.id, Favorite.product_id == product_id)
        .first()
    )
    if exists is None:
        db.add(Favorite(user_id=user.id, product_id=product_id))
        db.commit()


@router.delete("/favorites/{product_id}", status_code=204)
def remove_favorite(
    product_id: int,
    user: User = Depends(get_current_user),
    db: DBSession = Depends(get_db),
):
    db.query(Favorite).filter(
        Favorite.user_id == user.id, Favorite.product_id == product_id
    ).delete()
    db.commit()