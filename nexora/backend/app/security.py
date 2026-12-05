import secrets
from datetime import datetime, timedelta, timezone

from passlib.context import CryptContext

SESSION_DAYS = 30

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(password: str, password_hash: str) -> bool:
    return pwd_context.verify(password, password_hash)


def new_token() -> str:
    # توکن تصادفی و غیرقابل حدس؛ در جدول sessions ذخیره می‌شود
    return secrets.token_urlsafe(32)


def session_expiry() -> datetime:
    return datetime.now(timezone.utc) + timedelta(days=SESSION_DAYS)