# Aplikasi Manajemen Tugas Mahasiswa

Frontend (HTML/CSS/JS) dan backend (FastAPI) dalam satu repository.
Dibuat untuk mata kuliah Komputasi Awan dan Terdistribusi.

## Penerapan Twelve-Factor App

| Faktor | Penerapan |
|---|---|
| **I. Codebase** | Satu codebase di Git (`frontend/` + `backend/`), dari repo yang sama di-deploy ke banyak lingkungan (lokal dan EC2). File yang tidak perlu (`.venv`, `__pycache__`, `.env`, `.DS_Store`) di-ignore lewat `.gitignore`. |
| **II. Dependencies** | Dependensi Python dideklarasikan eksplisit di `environment.yml` (conda) dengan versi yang dikunci. `requirements.txt` disediakan untuk deploy EC2 berbasis `pip` + `venv`. |
| **III. Config** | Konfigurasi dibaca dari environment variable lewat `backend/config.py` (`SECRET_KEY`, `SEED_DATA`, `SEED_PASSWORD`, `CORS_ALLOWED_ORIGINS`, `HOST`, `PORT`). Contohnya ada di `.env.example`. URL API frontend diatur di `frontend/js/config.js`. |

## Menjalankan (development)

Prasyarat: [conda](https://docs.conda.io/) (Miniconda/Miniforge).

```bash
# 1. Buat conda environment dari file yml
conda env create -f environment.yml
conda activate manajemen-tugas

# 2. Siapkan konfigurasi
cp .env.example .env        # lalu sesuaikan nilainya

# 3. Jalankan backend (juga menyajikan frontend)
cd backend
uvicorn app:app --reload --port 8000
```

Atau cukup jalankan `./run.sh` yang melakukan langkah di atas secara otomatis.
Buka http://localhost:8000.

Perbarui environment setelah `environment.yml` berubah:

```bash
conda env update -f environment.yml --prune
```

## Menjalankan tes

```bash
conda activate manajemen-tugas
cd backend
pytest
```

## Deploy ke AWS EC2

```bash
bash deploy/setup_ec2.sh
```

Script membuat `.env` dari `.env.example` (ganti `SECRET_KEY`) dan menjalankan
aplikasi sebagai service systemd yang membaca `.env` lewat `EnvironmentFile`.

## Struktur

```
.
├── backend/            # FastAPI (routes, services, schemas, config.py)
├── frontend/           # HTML, CSS, JS (konfigurasi API di js/config.js)
├── deploy/             # script setup EC2
├── docs/
├── environment.yml     # dependensi (conda)
├── requirements.txt    # dependensi (pip, untuk EC2)
└── .env.example        # contoh konfigurasi
```
