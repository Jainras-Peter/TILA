from app.core.exceptions import NotebookNotFound
from app.repositories import document_repository, notebook_repository


async def require_owned(user_id: str, notebook_id: str) -> dict:
    notebook = await notebook_repository.find_owned(user_id, notebook_id)
    if notebook is None:
        raise NotebookNotFound()
    return notebook


async def create(user_id: str, title: str) -> dict:
    return {**await notebook_repository.create(user_id, title), "documentCount": 0}


async def list_owned(user_id: str) -> list[dict]:
    notebooks = await notebook_repository.list_owned(user_id)
    counts = await document_repository.counts_by_notebook(user_id)
    return [{**item, "documentCount": counts.get(item["_id"], 0)} for item in notebooks]


async def detail(user_id: str, notebook_id: str) -> dict:
    notebook = await require_owned(user_id, notebook_id)
    documents = await document_repository.list_owned(user_id, notebook_id)
    return {**notebook, "documents": documents, "documentCount": len(documents)}
