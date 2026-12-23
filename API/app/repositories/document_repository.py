from uuid import uuid4

from pymongo import ReturnDocument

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


async def claim(user_id: str, document_id: str) -> dict | None:
    """Marks a waiting or interrupted document as ours; a newer claim overtakes an older one."""
    return await get_db().documents.find_one_and_update(
        {"_id": document_id, "userId": user_id, "status": {"$in": ["UPLOADED", "PROCESSING"]}},
        {
            "$set": {"status": "PROCESSING", "claimId": uuid4().hex},
            "$inc": {"attempts": 1},
        },
        return_document=ReturnDocument.AFTER,
    )


async def still_claimed(document_id: str, claim_id: str) -> bool:
    query = {"_id": document_id, "claimId": claim_id}
    return await get_db().documents.find_one(query, {"_id": 1}) is not None


async def list_pending() -> list[dict]:
    """Every user's unfinished documents, for the worker's sweep only."""
    cursor = get_db().documents.find(
        {"status": {"$in": ["UPLOADED", "PROCESSING"]}}, {"userId": 1, "notebookId": 1}
    )
    return await cursor.to_list(length=None)


async def finish(
    document_id: str, claim_id: str, status: str,
    unreadable_pages: list[int], failure_reason: str | None,
) -> bool:
    result = await get_db().documents.update_one(
        {"_id": document_id, "claimId": claim_id},
        {
            "$set": {
                "status": status,
                "unreadablePages": unreadable_pages,
                "failureReason": failure_reason,
            },
            "$unset": {"claimId": ""},
        },
    )
    return result.matched_count == 1


async def reset_failed(user_id: str, notebook_id: str, document_id: str) -> bool:
    result = await get_db().documents.update_one(
        {"_id": document_id, "userId": user_id, "notebookId": notebook_id, "status": "FAILED"},
        {
            "$set": {"status": "UPLOADED", "attempts": 0},
            "$unset": {"failureReason": "", "unreadablePages": ""},
        },
    )
    return result.matched_count == 1


async def delete_owned(user_id: str, notebook_id: str, document_id: str) -> None:
    await get_db().documents.delete_one(
        {"_id": document_id, "userId": user_id, "notebookId": notebook_id}
    )
