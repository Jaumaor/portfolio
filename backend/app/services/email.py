"""Envio do formulário de contato por SMTP (Gmail com senha de app)."""

import smtplib
import ssl
from email.message import EmailMessage
from email.utils import formataddr

from app.core.config import Settings
from app.schemas.contact import ContactRequest


class EmailNotConfiguredError(RuntimeError):
    """SMTP_USER/SMTP_PASSWORD ausentes."""


def build_message(settings: Settings, data: ContactRequest) -> EmailMessage:
    message = EmailMessage()
    message["Subject"] = f"[Portfólio] Nova mensagem de {data.name}"
    message["From"] = formataddr(("Portfólio — formulário", settings.smtp_user))
    message["To"] = settings.contact_recipient
    # Responder ao e-mail vai direto para quem escreveu.
    message["Reply-To"] = formataddr((data.name, str(data.email)))
    message.set_content(
        f"Nome: {data.name}\n"
        f"E-mail: {data.email}\n"
        f"\n{data.message}\n"
        f"\n— Enviado pelo formulário do portfólio."
    )
    return message


def send_contact_email(settings: Settings, data: ContactRequest) -> None:
    """Envia a mensagem. Chamada bloqueante — o router roda em threadpool."""
    if not settings.smtp_configured:
        raise EmailNotConfiguredError("SMTP não configurado")

    message = build_message(settings, data)
    context = ssl.create_default_context()

    if settings.smtp_port == 465:
        with smtplib.SMTP_SSL(
            settings.smtp_host, settings.smtp_port, context=context, timeout=settings.smtp_timeout_seconds
        ) as server:
            server.login(settings.smtp_user, settings.smtp_password)
            server.send_message(message)
        return

    with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=settings.smtp_timeout_seconds) as server:
        server.starttls(context=context)
        server.login(settings.smtp_user, settings.smtp_password)
        server.send_message(message)
