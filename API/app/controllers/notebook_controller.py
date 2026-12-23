from app.schemas.notebook import NotebookCreate
from app.services import notebook_service


async def list_notebooks(user_id: str):
    return await notebook_service.list_owned(user_id)


async def create_notebook(user_id: str, payload: NotebookCreate):
    return await notebook_service.create(user_id, payload.title)


async def get_notebook(user_id: str, notebook_id: str):
    return await notebook_service.detail(user_id, notebook_id)
