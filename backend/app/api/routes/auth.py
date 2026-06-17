from fastapi import APIRouter, Depends, HTTPException, status

from app.core.config import Settings, get_settings
from app.core.security import create_access_token, get_current_employee
from app.schemas.auth import LoginRequest, LoginResponse

router = APIRouter()


def _is_allowed_employee(email: str, settings: Settings) -> bool:
    normalized = email.strip().lower()
    if not normalized.endswith("@georank.com"):
        return False
    allowlist_raw = settings.employee_email_allowlist.strip()
    if not allowlist_raw:
        return True
    allowlist = {item.strip().lower() for item in allowlist_raw.split(",") if item.strip()}
    return normalized in allowlist


@router.post("/login", response_model=LoginResponse)
def login(payload: LoginRequest, settings: Settings = Depends(get_settings)) -> LoginResponse:
    normalized = payload.email.strip().lower()
    if payload.password != settings.employee_password or not _is_allowed_employee(normalized, settings):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid employee credentials")
    token = create_access_token(subject=normalized, settings=settings)
    return LoginResponse(access_token=token, employee_email=normalized)


@router.get("/me")
def me(current_employee: str = Depends(get_current_employee)) -> dict[str, str]:
    return {"employee_email": current_employee}
