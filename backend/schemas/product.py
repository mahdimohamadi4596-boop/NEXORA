#این فایل شکل داده‌ای را که API برمی‌گرداند تعریف می‌کند. FastAPI با استفاده از آن خروجی را بررسی و در مستندات خودکار نشان می‌دهد.

from pydantic import BaseModel


class ProductOut(BaseModel):
    id: str
    name: str
    category: str
    price: int
    stock: int
    description: str
    image_url: str | None