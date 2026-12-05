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