"""Configuração via variáveis de ambiente (com fallback para backend/.env)."""

from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

ENV_FILE = Path(__file__).resolve().parents[2] / ".env"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=ENV_FILE, env_file_encoding="utf-8", extra="ignore")

    environment: str = "development"
    log_level: str = "INFO"

    # Origens liberadas no CORS, separadas por vírgula.
    allowed_origins: str = "http://localhost:5173,http://localhost:4173"

    # SMTP (Gmail: smtp.gmail.com, porta 465 + senha de app).
    smtp_host: str = "smtp.gmail.com"
    smtp_port: int = 465
    smtp_user: str = ""
    smtp_password: str = ""
    smtp_timeout_seconds: float = 15.0

    # Caixa que recebe as mensagens; se vazio, usa smtp_user.
    contact_to: str = ""
    # E-mail exibido nas mensagens de erro para contato direto.
    public_email: str = "joaohenriquejao21@gmail.com"

    # Rate limit do formulário: N envios por janela, por IP.
    contact_rate_limit: int = 5
    contact_rate_window_seconds: int = 600

    @property
    def cors_origins(self) -> list[str]:
        return [origin.strip() for origin in self.allowed_origins.split(",") if origin.strip()]

    @property
    def is_production(self) -> bool:
        return self.environment.lower() == "production"

    @property
    def smtp_configured(self) -> bool:
        return bool(self.smtp_user and self.smtp_password)

    @property
    def contact_recipient(self) -> str:
        return self.contact_to or self.smtp_user


@lru_cache
def get_settings() -> Settings:
    return Settings()
