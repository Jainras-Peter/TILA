from fastapi import Request
from fastapi.responses import JSONResponse

from app.core.exceptions import DomainError


async def domain_error_handler(_request: Request, error: DomainError) -> JSONResponse:
    return JSONResponse(
        status_code=error.status,
        content={"success": False, "error": {"code": error.code, "message": str(error)}},
    )
