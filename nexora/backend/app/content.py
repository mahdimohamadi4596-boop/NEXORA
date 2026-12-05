from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Banner, Promotion, Review
from app.schemas import BannerOut, PromotionOut, ReviewOut, ReviewsResponse

router = APIRouter(prefix="/api", tags=["content"])


@router.get("/banners", response_model=list[BannerOut])
def list_banners(db: Session = Depends(get_db)):
    return db.query(Banner).order_by(Banner.id).all()


@router.get("/promotions", response_model=list[PromotionOut])
def list_promotions(db: Session = Depends(get_db)):
    return db.query(Promotion).order_by(Promotion.id).all()


# فعلاً همه محصولات یک مجموعه نظر مشترک دارند؛ مسیر با product_id برای آینده باز است
@router.get("/products/{product_id}/reviews", response_model=ReviewsResponse)
def list_reviews(
    product_id: int,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=50),
    db: Session = Depends(get_db),
):
    base = db.query(Review).order_by(Review.id)
    total = base.count()

    all_ratings = [row[0] for row in db.query(Review.rating).all()]
    average = round(sum(all_ratings) / len(all_ratings), 1) if all_ratings else 0.0

    items = base.offset((page - 1) * page_size).limit(page_size).all()

    return {
        "average": average,
        "count": total,
        "items": [ReviewOut.model_validate(item).model_dump() for item in items],
    }