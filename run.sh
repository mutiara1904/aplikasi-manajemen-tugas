#!/usr/bin/env bash
# Menjalankan aplikasi untuk development memakai conda environment (environment.yml).
set -euo pipefail

cd "$(dirname "$0")"
ENV_NAME="manajemen-tugas"

if ! command -v conda >/dev/null 2>&1; then
  echo "conda tidak ditemukan. Pasang Miniconda/Miniforge terlebih dahulu." >&2
  exit 1
fi

# Buat environment dari environment.yml bila belum ada, atau perbarui bila sudah ada.
if conda env list | awk '{print $1}' | grep -qx "$ENV_NAME"; then
  conda env update --name "$ENV_NAME" --file environment.yml --prune
else
  conda env create --file environment.yml
fi

# Siapkan file konfigurasi dari contoh bila belum ada.
if [ ! -f .env ]; then
  cp .env.example .env
  echo "File .env dibuat dari .env.example. Sesuaikan nilainya bila perlu."
fi

# Muat .env agar HOST dan PORT terbaca (variabel lain dibaca oleh backend/config.py).
set -a
. ./.env
set +a

cd backend
exec conda run --no-capture-output -n "$ENV_NAME" \
  uvicorn app:app --host "${HOST:-0.0.0.0}" --port "${PORT:-8000}"
