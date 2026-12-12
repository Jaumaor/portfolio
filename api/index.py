"""Entrada da Vercel Python Function.

A Vercel expõe este arquivo em /api/index; o vercel.json reescreve /api/* para
cá e o FastAPI recebe o caminho original (/api/health, /api/contact…).
O código do app continua em backend/app — aqui só o importamos.
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "backend"))

from app.main import app  # noqa: E402

__all__ = ["app"]
