import re

from pydantic import BaseModel, EmailStr, Field, field_validator

PHONE_RE = re.compile(r"^09\d{9}$")

class CategoryOut(BaseModel):
    slug: str
    label: str

    model_config = {"from_attributes": True}


class ProductOut(BaseModel):
    id: int
    name: str
    category: str
    brand: str
    price: int
    stock: int
    description: str
    specifications: dict
    image: str | None
    sold: int
    is_new: bool
    is_featured: bool
    discount_percent: int

    model_config = {"from_attributes": True}

class BannerOut(BaseModel):
    id: int
    title: str
    subtitle: str
    cta_label: str
    cta_href: str
    image: str | None
    image_mobile: str | None

    model_config = {"from_attributes": True}


class PromotionOut(BaseModel):
    id: int
    tag: str
    title: str
    subtitle: str
    href: str
    image: str | None

    model_config = {"from_attributes": True}


class ReviewOut(BaseModel):
    id: int
    name: str
    rating: int
    buyer: bool
    date: str
    text: str

    model_config = {"from_attributes": True}


class ReviewsResponse(BaseModel):
    average: float
    count: int
    items: list[ReviewOut]


from pydantic import EmailStr, Field, field_validator
import re

PHONE_RE = re.compile(r"^09\d{9}$")


class RegisterIn(BaseModel):
    first_name: str = Field(min_length=1, max_length=50)
    last_name: str = Field(min_length=1, max_length=50)
    phone: str
    email: EmailStr | None = None
    password: str = Field(min_length=6, max_length=128)

    @field_validator("phone")
    @classmethod
    def check_phone(cls, value: str) -> str:
        if not PHONE_RE.match(value):
            raise ValueError("شماره موبایل معتبر نیست")
        return value


class LoginIn(BaseModel):
    # ورود با موبایل یا ایمیل
    contact: str = Field(min_length=3, max_length=120)
    password: str = Field(min_length=6, max_length=128)


class UserOut(BaseModel):
    id: int
    first_name: str
    last_name: str
    phone: str
    email: str | None

    model_config = {"from_attributes": True}


class AuthOut(BaseModel):
    token: str
    user: UserOut

class CartLineOut(BaseModel):
    product_id: int
    name: str
    brand: str
    image: str | None
    price: int
    stock: int
    qty: int
    line_total: int
    available: bool


class CartOut(BaseModel):
    items: list[CartLineOut]
    subtotal: int
    discount: int
    shipping: int
    total: int
    promo_code: str | None
    promo_percent: int


class CartAddIn(BaseModel):
    product_id: int
    qty: int = Field(default=1, ge=1, le=99)


class CartUpdateIn(BaseModel):
    qty: int = Field(ge=1, le=99)


class PromoIn(BaseModel):
    code: str = Field(min_length=1, max_length=30)

class CheckoutIn(BaseModel):
    full_name: str = Field(min_length=3, max_length=100)
    phone: str
    province: str = Field(min_length=2, max_length=50)
    city: str = Field(min_length=2, max_length=50)
    address: str = Field(min_length=5, max_length=500)
    postal: str
    note: str = Field(default="", max_length=300)
    payment: str

    @field_validator("phone")
    @classmethod
    def check_phone(cls, value: str) -> str:
        if not PHONE_RE.match(value):
            raise ValueError("شماره موبایل معتبر نیست")
        return value

    @field_validator("postal")
    @classmethod
    def check_postal(cls, value: str) -> str:
        if not re.match(r"^\d{10}$", value):
            raise ValueError("کد پستی باید ۱۰ رقم باشد")
        return value

    @field_validator("payment")
    @classmethod
    def check_payment(cls, value: str) -> str:
        if value not in ("online", "door", "installment"):
            raise ValueError("روش پرداخت معتبر نیست")
        return value


class OrderItemOut(BaseModel):
    product_id: int
    name: str
    image: str | None
    label: str
    price: int
    qty: int


class OrderOut(BaseModel):
    code: str
    created_at: str
    payment: str
    status_index: int
    status_label: str
    cancelled: bool
    buyer_name: str
    buyer_phone: str
    province: str
    city: str
    address: str
    postal: str
    note: str
    subtotal: int
    discount: int
    promo_code: str | None
    shipping_cost: int
    total: int
    items: list[OrderItemOut]


class OrderSummaryOut(BaseModel):
    code: str
    created_at: str
    payment: str
    status_index: int
    status_label: str
    cancelled: bool
    total: int
    items: list[OrderItemOut]


class AddressIn(BaseModel):
    province: str = Field(min_length=2, max_length=50)
    city: str = Field(min_length=2, max_length=50)
    address: str = Field(min_length=5, max_length=500)
    postal: str

    @field_validator("postal")
    @classmethod
    def check_postal(cls, value: str) -> str:
        if not re.match(r"^\d{10}$", value):
            raise ValueError("کد پستی باید ۱۰ رقم باشد")
        return value


class AddressOut(BaseModel):
    id: int
    province: str
    city: str
    address: str
    postal: str

    model_config = {"from_attributes": True}


class ProfileIn(BaseModel):
    first_name: str = Field(min_length=1, max_length=50)
    last_name: str = Field(min_length=1, max_length=50)
    phone: str
    email: EmailStr | None = None

    @field_validator("phone")
    @classmethod
    def check_phone(cls, value: str) -> str:
        if not PHONE_RE.match(value):
            raise ValueError("شماره موبایل معتبر نیست")
        return value


class AccessibilityIn(BaseModel):
    hearing: bool = False
    vision: bool = False
    mobility: bool = False
    speech: bool = False


class FavoriteOut(BaseModel):
    product_id: int
    name: str
    brand: str
    image: str | None
    price: int
    stock: int
    category: str