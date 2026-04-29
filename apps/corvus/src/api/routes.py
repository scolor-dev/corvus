from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from db.database import get_session
from db import models
from sqlalchemy import select
from services import send, edit, delete

router = APIRouter()


class SendMessageRequest(BaseModel):
    content: str
    webhook_url: str


class EditMessageRequest(BaseModel):
    content: str


@router.post("/send")
async def send_message(
    req: SendMessageRequest,
    session: AsyncSession = Depends(get_session)
):
    """メッセージ送信 + DB保存"""
    message_id = await send(req.webhook_url, req.content)

    record = models.Message(
        discord_message_id=message_id,
        webhook_url=req.webhook_url,
        content=req.content,
    )
    session.add(record)
    await session.commit()
    await session.refresh(record)

    return {"id": record.id, "discord_message_id": message_id, "content": req.content}


@router.get("/")
async def get_messages(session: AsyncSession = Depends(get_session)):
    """メッセージ一覧取得"""
    result = await session.execute(
        select(models.Message).order_by(models.Message.created_at.desc())
    )
    messages = result.scalars().all()
    return messages


@router.patch("/{id}")
async def edit_message(
    id: int,
    req: EditMessageRequest,
    session: AsyncSession = Depends(get_session)
):
    """メッセージ編集"""
    record = await session.get(models.Message, id)
    if not record:
        raise HTTPException(status_code=404, detail="Message not found")

    await edit(record.webhook_url, record.discord_message_id, req.content)

    record.content = req.content
    await session.commit()
    await session.refresh(record)

    return {"id": record.id, "content": record.content}


@router.delete("/{id}")
async def delete_message(
    id: int,
    session: AsyncSession = Depends(get_session)
):
    """メッセージ削除"""
    record = await session.get(models.Message, id)
    if not record:
        raise HTTPException(status_code=404, detail="Message not found")

    await delete(record.webhook_url, record.discord_message_id)

    await session.delete(record)
    await session.commit()

    return {"status": "deleted", "id": id}