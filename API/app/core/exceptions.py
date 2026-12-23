class DomainError(Exception):
    def __init__(self, code: str, message: str, status: int):
        super().__init__(message)
        self.code = code
        self.status = status


class NotebookNotFound(DomainError):
    def __init__(self):
        super().__init__("NOTEBOOK_NOT_FOUND", "Notebook not found.", 404)


class DocumentNotFound(DomainError):
    def __init__(self):
        super().__init__("DOCUMENT_NOT_FOUND", "File not found.", 404)


class InvalidUpload(DomainError):
    def __init__(self, message: str, status: int = 400):
        super().__init__("INVALID_UPLOAD", message, status)


class StorageUnavailable(DomainError):
    def __init__(self):
        super().__init__("STORAGE_UNAVAILABLE", "File storage is unavailable. Try again.", 503)


class UnprocessableDocument(Exception):
    """A file that can never be processed; the message is shown to the student."""


class DocumentNotRetryable(DomainError):
    def __init__(self):
        super().__init__("DOCUMENT_NOT_RETRYABLE", "Only failed files can be retried.", 409)


class OcrUnavailable(Exception):
    """No OCR engine can run; pages that need it stay unread."""
