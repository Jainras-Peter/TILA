from fastapi import APIRouter

from app.api.v1 import auth, documents, notebooks, users

api_router = APIRouter()
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(users.router, prefix="/users", tags=["users"])
api_router.include_router(notebooks.router, prefix="/notebooks", tags=["notebooks"])
api_router.include_router(
    documents.router, prefix="/notebooks/{notebook_id}/documents", tags=["documents"],
)
