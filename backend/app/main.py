"""Aplicação FastAPI. Local: `uvicorn app.main:app --reload` (dentro de backend/)."""

import logging
import time
from collections.abc import Awaitable, Callable

from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, Response
from starlette.exceptions import HTTPException as StarletteHTTPException

from app import __version__
from app.core.config import get_settings
from app.core.logging import configure_logging
from app.routers import contact, health

logger = logging.getLogger("app")

# Nomes amigáveis dos campos para as mensagens de validação.
FIELD_LABELS = {"name": "nome", "email": "e-mail", "message": "mensagem"}


def create_app() -> FastAPI:
    settings = get_settings()
    configure_logging(settings.log_level)

    docs = not settings.is_production
    app = FastAPI(
        title="Portfólio — João Henrique Silva",
        version=__version__,
        docs_url="/api/docs" if docs else None,
        redoc_url=None,
        openapi_url="/api/openapi.json" if docs else None,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_methods=["GET", "POST"],
        allow_headers=["Content-Type"],
        max_age=600,
    )

    @app.middleware("http")
    async def log_requests(
        request: Request, call_next: Callable[[Request], Awaitable[Response]]
    ) -> Response:
        start = time.perf_counter()
        response = await call_next(request)
        logger.info(
            "request",
            extra={
                "method": request.method,
                "path": request.url.path,
                "status": response.status_code,
                "duration_ms": round((time.perf_counter() - start) * 1000, 1),
            },
        )
        return response

    @app.exception_handler(RequestValidationError)
    async def validation_handler(_: Request, exc: RequestValidationError) -> JSONResponse:
        fields = sorted(
            {
                FIELD_LABELS.get(str(error["loc"][-1]), str(error["loc"][-1]))
                for error in exc.errors()
                if error.get("loc")
            }
        )
        detail = (
            f"Verifique {'o campo' if len(fields) == 1 else 'os campos'}: {', '.join(fields)}."
            if fields
            else "Dados inválidos."
        )
        return JSONResponse(status_code=422, content={"detail": detail})

    @app.exception_handler(StarletteHTTPException)
    async def http_handler(_: Request, exc: StarletteHTTPException) -> JSONResponse:
        messages = {404: "Rota não encontrada.", 405: "Método não permitido."}
        detail = messages.get(exc.status_code, exc.detail)
        return JSONResponse(status_code=exc.status_code, content={"detail": detail}, headers=exc.headers)

    @app.exception_handler(Exception)
    async def unhandled_handler(_: Request, exc: Exception) -> JSONResponse:
        logger.exception("unhandled_error", exc_info=exc)
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={"detail": "Erro interno. Tente novamente em instantes."},
        )

    app.include_router(health.router)
    app.include_router(contact.router)
    return app


app = create_app()
