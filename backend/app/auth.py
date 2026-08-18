from fastapi import Header, HTTPException

from .config import ADMIN_PASSWORD


def require_admin(x_admin_token: str | None = Header(default=None)):
    if not ADMIN_PASSWORD or x_admin_token != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="Unauthorized")
