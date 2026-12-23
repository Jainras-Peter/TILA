from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


class DocumentSummary(BaseModel):
    id: str = Field(validation_alias="_id")
    name: str
    sizeBytes: int
    createdAt: datetime
    status: Literal["UPLOADED", "PROCESSING", "READY", "FAILED"]
    failureReason: str | None = None
    unreadablePages: list[int] = []
