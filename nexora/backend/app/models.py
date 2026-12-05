from sqlalchemy import JSON, Boolean, Column, ForeignKey, Integer, String, UniqueConstraint

from app.database import Base


class Category(Base):
    __tablename__ = "categories"

    slug = Column(String, primary_key=True)
    label = Column(String, nullable=False)


class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True)
    name = Column(String, nullable=False)
    category = Column(String, ForeignKey("categories.slug"), nullable=False)
    brand = Column(String, nullable=False)
    price = Column(Integer, nullable=False)
    stock = Column(Integer, nullable=False, default=0)
    description = Column(String, nullable=False, default="")
    # مشخصات فنی هر دسته فرق دارد، پس به‌صورت JSON ذخیره می‌شود
    specifications = Column(JSON, nullable=False, default=dict)
    image = Column(String, nullable=True)
    sold = Column(Integer, nullable=False, default=0)
    is_new = Column(Boolean, nullable=False, default=False)
    is_featured = Column(Boolean, nullable=False, default=False)
    discount_percent = Column(Integer, nullable=False, default=0)

class Banner(Base):
    __tablename__ = "banners"

    id = Column(Integer, primary_key=True)
    title = Column(String, nullable=False)
    subtitle = Column(String, nullable=False, default="")
    cta_label = Column(String, nullable=False, default="")
    cta_href = Column(String, nullable=False, default="")
    image = Column(String, nullable=True)
    image_mobile = Column(String, nullable=True)


class Promotion(Base):
    __tablename__ = "promotions"

    id = Column(Integer, primary_key=True)
    tag = Column(String, nullable=False, default="")
    title = Column(String, nullable=False)
    subtitle = Column(String, nullable=False, default="")
    href = Column(String, nullable=False, default="")
    image = Column(String, nullable=True)


class Review(Base):
    __tablename__ = "reviews"

    id = Column(Integer, primary_key=True)
    name = Column(String, nullable=False)
    rating = Column(Integer, nullable=False)
    buyer = Column(Boolean, nullable=False, default=False)
    date = Column(String, nullable=False)
    text = Column(String, nullable=False, default="")

from datetime import datetime

from sqlalchemy import DateTime


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True)
    first_name = Column(String, nullable=False, default="")
    last_name = Column(String, nullable=False, default="")
    phone = Column(String, unique=True, nullable=False)
    email = Column(String, unique=True, nullable=True)
    password_hash = Column(String, nullable=False)
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)


class Session(Base):
    __tablename__ = "sessions"

    token = Column(String, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    expires_at = Column(DateTime, nullable=False)

class CartItem(Base):
    __tablename__ = "cart_items"
    __table_args__ = (UniqueConstraint("user_id", "product_id", name="uq_cart_user_product"),)

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    qty = Column(Integer, nullable=False, default=1)