from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.router import api_router
from app.core.config import get_settings
from app.core.database import Base, engine, ensure_runtime_migrations
import app.models  # noqa: F401


@asynccontextmanager
async def lifespan(_: FastAPI):
    # For MVP speed we create tables at startup.
    # In production, use Alembic migrations.
    Base.metadata.create_all(bind=engine)
    ensure_runtime_migrations()
    yield


settings = get_settings()
app = FastAPI(title=settings.app_name, version=settings.app_version, lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(api_router, prefix=settings.api_prefix)


@app.get("/")
def root() -> dict[str, str]:
    return {"message": "GEO Visibility Platform API is running"}
