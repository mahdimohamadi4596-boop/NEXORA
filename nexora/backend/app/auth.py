from datetime import datetime, timezone

from fastapi import APIRouter, Depends, Header, HTTPException
from sqlalchemy.orm import Session as DBSession

from app.database import get_db
from app.models import Session, User
from app.schemas import AuthOut, LoginIn, RegisterIn, UserOut
from app.security import hash_password, new_token, session_expiry, verify_password

router = APIRouter(prefix="/api/auth", tags=["auth"])


def get_current_user(
    authorization: str | None = Header(default=None),
    db: DBSession = Depends(get_db),
) -> User:
    # انتظار می‌رود هدر به شکل "Bearer <token>" باشد
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="ابتدا وارد شوید")

    token = authorization.removeprefix("Bearer ").strip()
    session = db.query(Session).filter(Session.token == token).first()
    if session is None or _is_expired(session.expires_at):
        raise HTTPException(status_code=401, detail="نشست معتبر نیست")

    user = db.query(User).filter(User.id == session.user_id).first()
    if user is None:
        raise HTTPException(status_code=401, detail="کاربر پیدا نشد")
    return user


def _is_expired(expires_at: datetime) -> bool:
    # SQLite زمان را بدون منطقه ذخیره می‌کند؛ مقایسه با UTC بدون منطقه انجام می‌شود
    now = datetime.now(timezone.utc).replace(tzinfo=None)
    return expires_at < now


def _issue_session(db: DBSession, user: User) -> AuthOut:
    token = new_token()
    db.add(Session(token=token, user_id=user.id, expires_at=session_expiry().replace(tzinfo=None)))
    db.commit()
    return AuthOut(token=token, user=UserOut.model_validate(user))


@router.post("/register", response_model=AuthOut, status_code=201)
def register(payload: RegisterIn, db: DBSession = Depends(get_db)):
    if db.query(User).filter(User.phone == payload.phone).first():
        raise HTTPException(status_code=409, detail="این شماره قبلاً ثبت شده است")

    email = payload.email.lower() if payload.email else None
    if email and db.query(User).filter(User.email == email).first():
        raise HTTPException(status_code=409, detail="این ایمیل قبلاً ثبت شده است")

    user = User(
        first_name=payload.first_name.strip(),
        last_name=payload.last_name.strip(),
        phone=payload.phone,
        email=email,
        password_hash=hash_password(payload.password),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return _issue_session(db, user)


@router.post("/login", response_model=AuthOut)
def login(payload: LoginIn, db: DBSession = Depends(get_db)):
    contact = payload.contact.strip()
    query = db.query(User)
    user = query.filter(User.phone == contact).first()
    if user is None:
        user = query.filter(User.email == contact.lower()).first()

    # پیام یکسان برای نبودن کاربر و رمز اشتباه، تا اطلاعات کاربران لو نرود
    if user is None or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="موبایل/ایمیل یا رمز عبور اشتباه است")

    return _issue_session(db, user)


@router.post("/logout", status_code=204)
def logout(
    authorization: str | None = Header(default=None),
    db: DBSession = Depends(get_db),
):
    if authorization and authorization.startswith("Bearer "):
        token = authorization.removeprefix("Bearer ").strip()
        db.query(Session).filter(Session.token == token).delete()
        db.commit()


@router.get("/me", response_model=UserOut)
def me(user: User = Depends(get_current_user)):
    return UserOut.model_validate(user)