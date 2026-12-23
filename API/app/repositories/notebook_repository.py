from datetime import UTC, datetime
from uuid import uuid4

from app.core.database import get_db


async def ensure_indexes() -> None:
    await get_db().notebooks.create_index([("userId", 1), ("createdAt", -1), ("_id", -1)])


async def create(user_id: str, title: str) -> dict:
    notebook = {
        "_id": uuid4().hex,
        "userId": user_id,
        "title": title,
        "createdAt": datetime.now(UTC),
    }
    await get_db().notebooks.insert_one(notebook)
    return notebook


async def list_owned(user_id: str) -> list[dict]:
    cursor = get_db().notebooks.find({"userId": user_id}).sort([("createdAt", -1), ("_id", -1)])
    return await cursor.to_list(length=None)


async def find_owned(user_id: str, notebook_id: str) -> dict | None:
    return await get_db().notebooks.find_one({"_id": notebook_id, "userId": user_id})
