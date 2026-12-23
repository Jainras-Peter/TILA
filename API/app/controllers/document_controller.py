from fastapi import UploadFile
from fastapi.responses import FileResponse

from app.services import document_service


async def upload_document(user_id: str, notebook_id: str, file: UploadFile):
    return await document_service.upload(user_id, notebook_id, file.filename or "", file.file)


async def download_document(user_id: str, notebook_id: str, document_id: str) -> FileResponse:
    path, document = await document_service.locate_original(user_id, notebook_id, document_id)
    return FileResponse(
        path,
        filename=document["name"],
        media_type=document["mediaType"],
        headers={"Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff"},
    )


async def retry_document(user_id: str, notebook_id: str, document_id: str):
    return await document_service.retry(user_id, notebook_id, document_id)


async def delete_document(user_id: str, notebook_id: str, document_id: str) -> None:
    await document_service.delete(user_id, notebook_id, document_id)
