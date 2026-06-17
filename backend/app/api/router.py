from fastapi import APIRouter

from app.api.routes import auth, chat, dashboard, health, leads, results

api_router = APIRouter()
api_router.include_router(health.router, tags=["health"])
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(leads.router, prefix="/leads", tags=["leads"])
api_router.include_router(chat.router, prefix="/chat", tags=["chat"])
api_router.include_router(results.router, prefix="/results", tags=["results"])
api_router.include_router(dashboard.router, prefix="/dashboard", tags=["dashboard"])
