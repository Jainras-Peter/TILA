import re
from pathlib import Path
from typing import BinaryIO
from uuid import uuid4

from app.core.exceptions import DocumentNotFound

BLOCK_BYTES = 64 * 1024


class LocalStorage:
    def __init__(self, root: Path):
        self.root = root

    def path(self, key: str) -> Path:
        if not re.fullmatch(r"[a-f0-9]{32}", key):
            raise DocumentNotFound()
        return self.root / key

    def save(self, key: str, source: BinaryIO) -> None:
        self.root.mkdir(mode=0o700, parents=True, exist_ok=True)
        target = self.path(key)
        temporary = self.root / f".{uuid4().hex}.upload"
        try:
            with temporary.open("xb") as output:
                while block := source.read(BLOCK_BYTES):
                    output.write(block)
            temporary.replace(target)
        finally:
            temporary.unlink(missing_ok=True)

    def delete(self, key: str) -> None:
        self.path(key).unlink(missing_ok=True)
