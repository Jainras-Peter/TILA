from app.core.database import get_db


async def ensure_indexes() -> None:
    await get_db().documents.create_index(
        [("userId", 1), ("notebookId", 1), ("createdAt", -1), ("_id", -1)]
    )


async def create(document: dict) -> None:
    await get_db().documents.insert_one(document)


async def counts_by_notebook(user_id: str) -> dict[str, int]:
    cursor = get_db().documents.aggregate([
        {"$match": {"userId": user_id}},
        {"$group": {"_id": "$notebookId", "count": {"$sum": 1}}},
    ])
    return {row["_id"]: row["count"] async for row in cursor}


async def list_owned(user_id: str, notebook_id: str) -> list[dict]:
    cursor = get_db().documents.find({"userId": user_id, "notebookId": notebook_id})
    return await cursor.sort([("createdAt", -1), ("_id", -1)]).to_list(length=None)


async def find_owned(user_id: str, notebook_id: str, document_id: str) -> dict | None:
    return await get_db().documents.find_one({
        "_id": document_id, "userId": user_id, "notebookId": notebook_id,
    })
