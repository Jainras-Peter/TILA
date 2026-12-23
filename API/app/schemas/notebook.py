from datetime import datetime
from typing import Annotated

from pydantic import BaseModel, Field, StringConstraints

from app.schemas.document import DocumentSummary


class NotebookCreate(BaseModel):
    title: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=120)]


class NotebookSummary(BaseModel):
    id: str = Field(validation_alias="_id")
    title: str
    createdAt: datetime
    documentCount: int


class NotebookDetail(NotebookSummary):
    documents: list[DocumentSummary]
