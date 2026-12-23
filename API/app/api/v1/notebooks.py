from typing import Annotated

from fastapi import APIRouter, Depends

from app.controllers import notebook_controller
from app.dependencies.auth import current_active_user
from app.models.user import User
from app.schemas.notebook import NotebookCreate, NotebookDetail, NotebookSummary

router = APIRouter()
ActiveUser = Annotated[User, Depends(current_active_user)]


@router.get("", response_model=list[NotebookSummary])
async def list_notebooks(user: ActiveUser):
    return await notebook_controller.list_notebooks(str(user.id))


@router.post("", response_model=NotebookSummary, status_code=201)
async def create_notebook(payload: NotebookCreate, user: ActiveUser):
    return await notebook_controller.create_notebook(str(user.id), payload)


@router.get("/{notebook_id}", response_model=NotebookDetail)
async def get_notebook(notebook_id: str, user: ActiveUser):
    return await notebook_controller.get_notebook(str(user.id), notebook_id)
