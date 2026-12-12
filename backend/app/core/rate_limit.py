"""Rate limit em memória por IP (janela deslizante).

Limitação conhecida: em ambiente serverless cada instância tem a própria
memória, então o limite vale por instância. Para um portfólio isso basta como
freio contra abuso; um limite global exigiria Redis/KV.
"""

import math
import threading
import time
from collections import deque
from collections.abc import Callable

from fastapi import HTTPException, Request, status


class RateLimiter:
    def __init__(self, limit: int, window_seconds: float) -> None:
        self.limit = limit
        self.window = window_seconds
        self._hits: dict[str, deque[float]] = {}
        self._lock = threading.Lock()

    def hit(self, key: str) -> float | None:
        """Registra um acesso. Retorna None se permitido, ou os segundos até liberar."""
        now = time.monotonic()
        with self._lock:
            bucket = self._hits.setdefault(key, deque())
            while bucket and now - bucket[0] >= self.window:
                bucket.popleft()
            if len(bucket) >= self.limit:
                return self.window - (now - bucket[0])
            bucket.append(now)
            self._prune(now)
            return None

    def reset(self) -> None:
        with self._lock:
            self._hits.clear()

    def _prune(self, now: float) -> None:
        # Evita crescimento indefinido do dicionário com IPs antigos.
        if len(self._hits) < 1024:
            return
        stale = [key for key, bucket in self._hits.items() if not bucket or now - bucket[-1] >= self.window]
        for key in stale:
            del self._hits[key]


def client_ip(request: Request) -> str:
    """IP real do cliente atrás do proxy da Vercel/Render."""
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return forwarded.split(",")[0].strip()
    real_ip = request.headers.get("x-real-ip")
    if real_ip:
        return real_ip.strip()
    return request.client.host if request.client else "desconhecido"


def rate_limit(limiter: RateLimiter, scope: str) -> Callable[[Request], None]:
    """Cria uma dependência FastAPI que aplica o limiter por IP."""

    def dependency(request: Request) -> None:
        retry_after = limiter.hit(f"{scope}:{client_ip(request)}")
        if retry_after is not None:
            seconds = max(1, math.ceil(retry_after))
            minutes = math.ceil(seconds / 60)
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail=f"Muitas tentativas em pouco tempo. Tente novamente em {minutes} min.",
                headers={"Retry-After": str(seconds)},
            )

    return dependency
