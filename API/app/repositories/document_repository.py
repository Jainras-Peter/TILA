from datetime import UTC, datetime, timedelta
from uuid import uuid4

from pymongo import ReturnDocument

from app.core.database import get_db

LEASE = timedelta(minutes=5)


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


async def claim_next() -> dict | None:
    now = datetime.now(UTC)
    return await get_db().documents.find_one_and_update(
        {"$or": [
            {"status": "UPLOADED"},
            {"status": "PROCESSING", "leaseUntil": {"$lt": now}},
        ]},
        {
            "$set": {"status": "PROCESSING", "claimId": uuid4().hex, "leaseUntil": now + LEASE},
            "$inc": {"attempts": 1},
        },
        sort=[("createdAt", 1)],
        return_document=ReturnDocument.AFTER,
    )


async def renew(document_id: str, claim_id: str) -> bool:
    result = await get_db().documents.update_one(
        {"_id": document_id, "claimId": claim_id},
        {"$set": {"leaseUntil": datetime.now(UTC) + LEASE}},
    )
    return result.matched_count == 1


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
            "$unset": {"claimId": "", "leaseUntil": ""},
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
