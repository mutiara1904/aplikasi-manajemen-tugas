#!/usr/bin/env bash
# Jalankan dari direktori root project pada Ubuntu EC2.
set -euo pipefail

if [[ "${EUID}" -eq 0 ]]; then
  echo "Jalankan sebagai user biasa yang memiliki sudo, bukan sebagai root."
  exit 1
fi

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
APP_USER="${USER}"
SERVICE_NAME="manajemen-tugas"
PYTHON_BIN="$(command -v python3 || true)"

sudo apt-get update
sudo apt-get install -y python3 python3-venv python3-pip
PYTHON_BIN="$(command -v python3)"

if [[ ! -f "$PROJECT_DIR/backend/requirements.txt" ]]; then
  echo "Tidak menemukan backend/requirements.txt. Pastikan script dijalankan dari project yang benar."
  exit 1
fi

python3 -m venv "$PROJECT_DIR/backend/.venv"
"$PROJECT_DIR/backend/.venv/bin/pip" install --upgrade pip
"$PROJECT_DIR/backend/.venv/bin/pip" install -r "$PROJECT_DIR/backend/requirements.txt"

# Konfigurasi disimpan di file .env (di luar kode). Buat dari contoh bila belum ada.
if [[ ! -f "$PROJECT_DIR/.env" ]]; then
  cp "$PROJECT_DIR/.env.example" "$PROJECT_DIR/.env"
  chmod 600 "$PROJECT_DIR/.env"
  echo "File .env dibuat dari .env.example. Ganti SECRET_KEY di $PROJECT_DIR/.env sebelum production."
fi

sudo tee "/etc/systemd/system/${SERVICE_NAME}.service" >/dev/null <<UNIT
[Unit]
Description=Aplikasi Manajemen Tugas Mahasiswa (FastAPI)
After=network.target

[Service]
User=${APP_USER}
WorkingDirectory=${PROJECT_DIR}/backend
EnvironmentFile=${PROJECT_DIR}/.env
ExecStart=${PROJECT_DIR}/backend/.venv/bin/uvicorn app:app --host 0.0.0.0 --port 8000
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
UNIT

sudo systemctl daemon-reload
sudo systemctl enable --now "${SERVICE_NAME}"
echo "Service aktif. Periksa: sudo systemctl status ${SERVICE_NAME}"
echo "Uji dari instance: curl http://127.0.0.1:8000/api/health"
echo "Pastikan Security Group mengizinkan port aplikasi sesuai kebutuhan dan jangan membuka SSH ke seluruh internet."
