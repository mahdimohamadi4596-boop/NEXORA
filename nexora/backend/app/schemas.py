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