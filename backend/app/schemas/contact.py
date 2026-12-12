from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


class ContactRequest(BaseModel):
    """Payload do formulário de contato. Regras espelhadas no front-end."""

    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")

    name: str = Field(min_length=2, max_length=80)
    email: EmailStr
    message: str = Field(min_length=10, max_length=2000)
    # Honeypot: campo invisível para pessoas. Preenchido = bot.
    website: str = Field(default="", max_length=200)

    @field_validator("name")
    @classmethod
    def name_single_line(cls, value: str) -> str:
        # Bloqueia quebras de linha (injeção de cabeçalho no e-mail).
        if any(ch in value for ch in "\r\n\t"):
            raise ValueError("o nome deve ter uma única linha")
        return value


class ContactResponse(BaseModel):
    ok: bool
    message: str
