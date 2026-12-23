from typing import Annotated

from fastapi import APIRouter, Depends, File, UploadFile

from app.controllers import document_controller
from app.dependencies.auth import current_active_user
from app.models.user import User
from app.schemas.document import DocumentSummary

router = APIRouter()
ActiveUser = Annotated[User, Depends(current_active_user)]


@router.post("", response_model=DocumentSummary, status_code=201)
async def upload_document(notebook_id: str, file: Annotated[UploadFile, File()], user: ActiveUser):
    return await document_controller.upload_document(str(user.id), notebook_id, file)


@router.get("/{document_id}/original")
async def download_document(notebook_id: str, document_id: str, user: ActiveUser):
    return await document_controller.download_document(str(user.id), notebook_id, document_id)


@router.post("/{document_id}/retry", response_model=DocumentSummary)
async def retry_document(notebook_id: str, document_id: str, user: ActiveUser):
    return await document_controller.retry_document(str(user.id), notebook_id, document_id)


@router.delete("/{document_id}", status_code=204)
async def delete_document(notebook_id: str, document_id: str, user: ActiveUser):
    await document_controller.delete_document(str(user.id), notebook_id, document_id)
