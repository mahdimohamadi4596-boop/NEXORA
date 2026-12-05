from pydantic import BaseModel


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