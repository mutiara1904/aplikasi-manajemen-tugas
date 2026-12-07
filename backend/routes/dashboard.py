from fastapi import APIRouter, Request

from routes.tugas import _enrich
from services.security import require_login
from services.store import store

router = APIRouter(prefix="/api", tags=["dashboard"])


@router.get("/dashboard")
def dashboard(request: Request):
    user_id = require_login(request)
    user = store.mahasiswa[user_id]

    tugas_user = [t for t in store.tugas.values() if t["mahasiswa_id"] == user_id]
    counts = {
        "total": len(tugas_user),
        "belum_dikerjakan": sum(1 for t in tugas_user if t["status"] == "Belum Dikerjakan"),
        "sedang_dikerjakan": sum(1 for t in tugas_user if t["status"] == "Sedang Dikerjakan"),
        "selesai": sum(1 for t in tugas_user if t["status"] == "Selesai"),
    }
    daftar = [_enrich(t) for t in sorted(tugas_user, key=lambda t: (t["deadline"], t["id"]))]

    return {
        "data": {
            "mahasiswa": {k: v for k, v in user.items() if k != "password_hash"},
            "ringkasan": counts,
            "tugas": daftar,
        }
    }
