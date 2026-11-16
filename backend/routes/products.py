from fastapi import APIRouter, HTTPException

from backend.schemas.product import ProductOut
from backend.services.product_service import get_all_products, get_product_by_id

router = APIRouter(prefix="/api/products", tags=["products"])


@router.get("", response_model=list[ProductOut])
def list_products():
    return get_all_products()


@router.get("/{product_id}", response_model=ProductOut)
def read_product(product_id: str):
    product = get_product_by_id(product_id)
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    return product