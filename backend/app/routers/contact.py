import logging
import smtplib
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status

from app.core.config import Settings, get_settings
from app.core.rate_limit import RateLimiter, rate_limit
from app.schemas.contact import ContactRequest, ContactResponse
from app.services.email import EmailNotConfiguredError, send_contact_email

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api", tags=["contato"])

_settings = get_settings()
contact_limiter = RateLimiter(_settings.contact_rate_limit, _settings.contact_rate_window_seconds)

SUCCESS_MESSAGE = "Mensagem enviada! Retorno em breve."


@router.post(
    "/contact",
    response_model=ContactResponse,
    dependencies=[Depends(rate_limit(contact_limiter, scope="contact"))],
)
def submit_contact(
    payload: ContactRequest,
    settings: Annotated[Settings, Depends(get_settings)],
) -> ContactResponse:
    # Função síncrona: o FastAPI executa em threadpool, então o SMTP bloqueante
    # não trava o event loop.
    if payload.website:
        # Bot preencheu o honeypot: responde sucesso e descarta em silêncio.
        logger.info("contact.honeypot")
        return ContactResponse(ok=True, message=SUCCESS_MESSAGE)

    try:
        send_contact_email(settings, payload)
    except EmailNotConfiguredError:
        logger.error("contact.smtp_not_configured")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"O envio pelo site está indisponível no momento. Escreva para {settings.public_email}.",
        ) from None
    except (smtplib.SMTPException, OSError):
        logger.exception("contact.smtp_failed")
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Não foi possível enviar agora. Tente de novo em instantes ou escreva para {settings.public_email}.",
        ) from None

    logger.info("contact.sent", extra={"message_length": len(payload.message)})
    return ContactResponse(ok=True, message=SUCCESS_MESSAGE)
