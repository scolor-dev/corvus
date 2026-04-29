import httpx
from fastapi import HTTPException


async def send(webhook_url: str, content: str) -> str:
    """Webhookでメッセージ送信、message_idを返す"""
    async with httpx.AsyncClient() as client:
        response = await client.post(
            f"{webhook_url}?wait=true",
            json={"content": content}
        )
    if response.status_code != 200:
        raise HTTPException(status_code=502, detail="Discord send failed")

    return str(response.json()["id"])


async def edit(webhook_url: str, message_id: str, content: str):
    """Webhookメッセージ編集"""
    async with httpx.AsyncClient() as client:
        response = await client.patch(
            f"{webhook_url}/messages/{message_id}",
            json={"content": content}
        )
    if response.status_code != 200:
        raise HTTPException(status_code=502, detail="Discord edit failed")


async def delete(webhook_url: str, message_id: str):
    """Webhookメッセージ削除"""
    async with httpx.AsyncClient() as client:
        response = await client.delete(
            f"{webhook_url}/messages/{message_id}"
        )
    if response.status_code != 204:
        raise HTTPException(status_code=502, detail="Discord delete failed")