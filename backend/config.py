"""Konfigurasi aplikasi (Twelve-Factor: config disimpan di environment).

Nilai dibaca dari environment variable. Untuk development lokal, nilai
dimuat dari file .env di root project (lihat .env.example).
"""

import os
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent
ROOT_DIR = BASE_DIR.parent

# override=False: environment variable asli (mis. dari systemd) tetap diutamakan.
load_dotenv(ROOT_DIR / ".env", override=False)


def _split_csv(value: str) -> list[str]:
    return [item.strip() for item in value.split(",") if item.strip()]


SECRET_KEY: str = os.environ.get("SECRET_KEY", "dev-secret-key-ganti-di-produksi")
SEED_DATA: bool = os.environ.get("SEED_DATA", "0") == "1"
SEED_PASSWORD: str = os.environ.get("SEED_PASSWORD", "password123")
CORS_ALLOWED_ORIGINS: list[str] = _split_csv(
    os.environ.get("CORS_ALLOWED_ORIGINS", "http://localhost:8000,http://127.0.0.1:8000")
)
