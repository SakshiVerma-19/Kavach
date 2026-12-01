# backend/security.py
"""Server-side authentication & authorization.

A signed (HMAC-SHA256) token is issued at login and must be presented as
`Authorization: Bearer <token>`.  The role is read from the *verified* token,
never from the request body, and enforced in FastAPI dependencies.

No third-party JWT library is required; the token is a JWT-compatible compact
HS256 token produced with the Python standard library.
"""
from __future__ import annotations

import base64
import hashlib
import hmac
import json
import os
import time
from typing import Iterable, Optional

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

# HMAC secret. Set KAVACH_SECRET_KEY in any real deployment; the default is
# development-only and intentionally not a production secret.
SECRET_KEY = os.getenv("KAVACH_SECRET_KEY", "kavach-dev-secret-change-me")
TOKEN_TTL_SECONDS = int(os.getenv("KAVACH_TOKEN_TTL_SECONDS", "3600"))
TOKEN_ALGORITHM = "HS256"

# Clearance tiers recognized by the API. Login only succeeds for these roles,
# and `require_role` re-checks membership server-side on every request.
VALID_ROLES = ("Investigator", "Analyst", "Supervisor", "Policymaker")

_bearer = HTTPBearer(auto_error=False, description="Bearer <signed token from /api/auth/login>")


def _b64url_encode(raw: bytes) -> str:
    return base64.urlsafe_b64encode(raw).rstrip(b"=").decode("ascii")


def _b64url_decode(data: str) -> bytes:
    pad = "=" * (-len(data) % 4)
    return base64.urlsafe_b64decode(data + pad)


def create_access_token(*, badge_id: str, role: str, name: str) -> str:
    """Create a signed (HS256) token carrying identity + role + expiry."""
    now = int(time.time())
    header = {"alg": TOKEN_ALGORITHM, "typ": "JWT"}
    payload = {
        "sub": badge_id,
        "name": name,
        "role": role,
        "iat": now,
        "exp": now + TOKEN_TTL_SECONDS,
    }
    signing_input = (
        _b64url_encode(json.dumps(header, separators=(",", ":")).encode("utf-8"))
        + "."
        + _b64url_encode(json.dumps(payload, separators=(",", ":")).encode("utf-8"))
    )
    signature = hmac.new(
        SECRET_KEY.encode("utf-8"),
        signing_input.encode("ascii"),
        hashlib.sha256,
    ).digest()
    return signing_input + "." + _b64url_encode(signature)


def decode_access_token(token: str) -> dict:
    """Verify signature + expiry; raise ValueError if invalid."""
    try:
        header_b64, payload_b64, signature_b64 = token.split(".")
    except ValueError:
        raise ValueError("malformed token")

    signing_input = f"{header_b64}.{payload_b64}"
    expected = hmac.new(
        SECRET_KEY.encode("utf-8"),
        signing_input.encode("ascii"),
        hashlib.sha256,
    ).digest()
    try:
        provided = _b64url_decode(signature_b64)
    except Exception:
        raise ValueError("malformed token signature")

    # Constant-time comparison to avoid timing attacks.
    if not hmac.compare_digest(expected, provided):
        raise ValueError("invalid token signature")

    try:
        payload = json.loads(_b64url_decode(payload_b64))
    except Exception:
        raise ValueError("malformed token payload")

    if payload.get("exp") is not None and time.time() >= float(payload["exp"]):
        raise ValueError("token expired")

    if payload.get("role") not in VALID_ROLES:
        raise ValueError("unknown role")

    return payload


class CurrentUser:
    def __init__(self, name: str, badge_id: str, role: str):
        self.name = name
        self.badge_id = badge_id
        self.role = role

    @property
    def is_analyst(self) -> bool:
        return self.role == "Analyst"


def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(_bearer),
) -> CurrentUser:
    """FastAPI dependency: require a valid signed Bearer token."""
    unauthorized = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="AUTHENTICATION REQUIRED: missing or invalid Bearer token",
        headers={"WWW-Authenticate": "Bearer"},
    )
    if credentials is None or not credentials.credentials:
        raise unauthorized
    if (credentials.scheme or "").lower() != "bearer":
        raise unauthorized
    try:
        payload = decode_access_token(credentials.credentials)
    except ValueError:
        raise unauthorized

    return CurrentUser(
        name=payload.get("name", ""),
        badge_id=payload.get("sub", ""),
        role=payload["role"],
    )


def require_role(*roles: str):
    """FastAPI dependency factory: enforce role server-side.

    Usage: `user=Depends(require_role("Analyst", "Investigator"))`.
    With no args, any valid known role is accepted. Role comes from the
    verified token, not client-supplied input.
    """
    allowed = set(roles) if roles else set(VALID_ROLES)
    unknown = allowed.difference(VALID_ROLES)
    if unknown:
        raise ValueError(f"unknown roles in require_role: {sorted(unknown)}")

    def _check(user: CurrentUser = Depends(get_current_user)) -> CurrentUser:
        if user.role not in allowed:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"FORBIDDEN: role '{user.role}' lacks required clearance",
            )
        return user

    return _check
