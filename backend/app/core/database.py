from collections.abc import Generator

from sqlalchemy import create_engine, text
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.core.config import get_settings


class Base(DeclarativeBase):
    pass


settings = get_settings()
connect_args = {"check_same_thread": False} if settings.database_url.startswith("sqlite") else {}
engine = create_engine(settings.database_url, future=True, pool_pre_ping=True, connect_args=connect_args)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False, future=True, class_=Session)


def ensure_runtime_migrations() -> None:
    # Lightweight non-destructive migration helper for local/dev setups.
    if engine.dialect.name == "sqlite":
        with engine.begin() as conn:
            columns = conn.execute(text("PRAGMA table_info(qualifications)")).fetchall()
            names = {row[1] for row in columns}
            if "entity_clarity" not in names:
                conn.execute(text("ALTER TABLE qualifications ADD COLUMN entity_clarity VARCHAR(50) NOT NULL DEFAULT 'medium'"))
            if "ai_readiness" not in names:
                conn.execute(text("ALTER TABLE qualifications ADD COLUMN ai_readiness VARCHAR(50) NOT NULL DEFAULT 'medium'"))

            lead_columns = conn.execute(text("PRAGMA table_info(leads)")).fetchall()
            lead_names = {row[1] for row in lead_columns}
            lead_additions = {
                "first_name": "ALTER TABLE leads ADD COLUMN first_name VARCHAR(120)",
                "last_name": "ALTER TABLE leads ADD COLUMN last_name VARCHAR(120)",
                "work_email": "ALTER TABLE leads ADD COLUMN work_email VARCHAR(255)",
                "budget": "ALTER TABLE leads ADD COLUMN budget VARCHAR(100)",
                "pipeline_status": "ALTER TABLE leads ADD COLUMN pipeline_status VARCHAR(20) NOT NULL DEFAULT 'NEW'",
                "converted_at": "ALTER TABLE leads ADD COLUMN converted_at DATETIME",
            }
            for column_name, statement in lead_additions.items():
                if column_name not in lead_names:
                    conn.execute(text(statement))
    elif engine.dialect.name == "postgresql":
        with engine.begin() as conn:
            conn.execute(
                text(
                    """
                    ALTER TABLE qualifications
                    ADD COLUMN IF NOT EXISTS entity_clarity VARCHAR(50) NOT NULL DEFAULT 'medium'
                    """
                )
            )
            conn.execute(
                text(
                    """
                    ALTER TABLE qualifications
                    ADD COLUMN IF NOT EXISTS ai_readiness VARCHAR(50) NOT NULL DEFAULT 'medium'
                    """
                )
            )
            for statement in (
                "ALTER TABLE leads ADD COLUMN IF NOT EXISTS first_name VARCHAR(120)",
                "ALTER TABLE leads ADD COLUMN IF NOT EXISTS last_name VARCHAR(120)",
                "ALTER TABLE leads ADD COLUMN IF NOT EXISTS work_email VARCHAR(255)",
                "ALTER TABLE leads ADD COLUMN IF NOT EXISTS budget VARCHAR(100)",
                "ALTER TABLE leads ADD COLUMN IF NOT EXISTS pipeline_status VARCHAR(20) NOT NULL DEFAULT 'NEW'",
                "ALTER TABLE leads ADD COLUMN IF NOT EXISTS converted_at TIMESTAMP",
            ):
                conn.execute(text(statement))


def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
