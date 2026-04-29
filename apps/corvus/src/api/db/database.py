from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine
from sqlalchemy.orm import sessionmaker, DeclarativeBase

DATABASE_URL = "sqlite+aiosqlite:///./corvus.db"

engine = create_async_engine(DATABASE_URL, echo=True)

AsyncSessionLocal = sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False
)


class Base(DeclarativeBase):
    pass


async def init_db():
    """テーブル作成"""
    async with engine.begin() as conn:
        from db import models  # noqa
        await conn.run_sync(Base.metadata.create_all)


async def get_session():
    """セッション取得（DI用）"""
    async with AsyncSessionLocal() as session:
        yield session