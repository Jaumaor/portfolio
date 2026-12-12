from collections.abc import Iterator

import pytest
from fastapi.testclient import TestClient

from app.core.config import Settings, get_settings
from app.main import app
from app.routers import contact as contact_router
from app.schemas.contact import ContactRequest

VALID = {
    "name": "Maria Recrutadora",
    "email": "maria@empresa.com",
    "message": "Olá! Gostaria de conversar sobre uma vaga de IA.",
}


@pytest.fixture
def client() -> Iterator[TestClient]:
    contact_router.contact_limiter.reset()
    yield TestClient(app)
    app.dependency_overrides.clear()


@pytest.fixture
def sent(monkeypatch: pytest.MonkeyPatch, client: TestClient) -> list[ContactRequest]:
    """Substitui o SMTP por uma lista em memória."""
    outbox: list[ContactRequest] = []
    monkeypatch.setattr(contact_router, "send_contact_email", lambda _s, data: outbox.append(data))
    return outbox


def test_health(client: TestClient) -> None:
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_contact_success(client: TestClient, sent: list[ContactRequest]) -> None:
    response = client.post("/api/contact", json=VALID)
    assert response.status_code == 200
    assert response.json()["ok"] is True
    assert len(sent) == 1
    assert sent[0].email == "maria@empresa.com"


def test_contact_validation_message_in_portuguese(client: TestClient, sent: list[ContactRequest]) -> None:
    response = client.post("/api/contact", json={**VALID, "email": "invalido", "message": "curta"})
    assert response.status_code == 422
    assert response.json()["detail"] == "Verifique os campos: e-mail, mensagem."
    assert sent == []


def test_contact_rejects_newline_in_name(client: TestClient, sent: list[ContactRequest]) -> None:
    response = client.post("/api/contact", json={**VALID, "name": "Maria\nBcc: x@y.com"})
    assert response.status_code == 422
    assert sent == []


def test_contact_honeypot_is_silently_dropped(client: TestClient, sent: list[ContactRequest]) -> None:
    response = client.post("/api/contact", json={**VALID, "website": "http://spam"})
    assert response.status_code == 200
    assert sent == []


def test_contact_rate_limit(client: TestClient, sent: list[ContactRequest]) -> None:
    limit = contact_router.contact_limiter.limit
    for _ in range(limit):
        assert client.post("/api/contact", json=VALID).status_code == 200
    blocked = client.post("/api/contact", json=VALID)
    assert blocked.status_code == 429
    assert "Retry-After" in blocked.headers
    assert len(sent) == limit


def test_contact_without_smtp_returns_503(client: TestClient) -> None:
    app.dependency_overrides[get_settings] = lambda: Settings(smtp_user="", smtp_password="")
    response = client.post("/api/contact", json=VALID)
    assert response.status_code == 503
    assert "joaohenriquejao21@gmail.com" in response.json()["detail"]


def test_unknown_route_404_in_portuguese(client: TestClient) -> None:
    response = client.get("/api/nao-existe")
    assert response.status_code == 404
    assert response.json()["detail"] == "Rota não encontrada."


def test_cors_allows_only_configured_origin(client: TestClient) -> None:
    allowed = client.options(
        "/api/contact",
        headers={"Origin": "http://localhost:5173", "Access-Control-Request-Method": "POST"},
    )
    assert allowed.headers.get("access-control-allow-origin") == "http://localhost:5173"
    blocked = client.options(
        "/api/contact",
        headers={"Origin": "https://malicioso.example", "Access-Control-Request-Method": "POST"},
    )
    assert "access-control-allow-origin" not in blocked.headers
