from fastapi import APIRouter, HTTPException, Request, status

from schemas import MahasiswaCreate, MahasiswaUpdate
from services.security import hash_password, require_login
from services.store import store

router = APIRouter(prefix="/api/mahasiswa", tags=["mahasiswa"])


def _public(user: dict) -> dict:
    return {k: v for k, v in user.items() if k != "password_hash"}


def _nim_taken(nim: str, exclude_id: int | None = None) -> bool:
    for user in store.mahasiswa.values():
        if user["NIM"] == nim and user["id"] != exclude_id:
            return True
    return False


@router.get("")
def list_mahasiswa(request: Request):
    require_login(request)
    return {"data": [_public(u) for u in store.mahasiswa.values()]}


@router.get("/{mahasiswa_id}")
def get_mahasiswa(mahasiswa_id: int, request: Request):
    require_login(request)
    user = store.mahasiswa.get(mahasiswa_id)
    if user is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Mahasiswa tidak ditemukan")
    return {"data": _public(user)}


@router.post("", status_code=status.HTTP_201_CREATED)
def create_mahasiswa(payload: MahasiswaCreate, request: Request):
    require_login(request)
    if _nim_taken(payload.NIM):
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="NIM sudah terdaftar")

    user_id = store.next_id("mahasiswa")
    user = {
        "id": user_id,
        "nama": payload.nama,
        "NIM": payload.NIM,
        "program_studi": payload.program_studi,
        "password_hash": hash_password(payload.password),
    }
    store.mahasiswa[user_id] = user
    return {"data": _public(user)}


@router.put("/{mahasiswa_id}")
def update_mahasiswa(mahasiswa_id: int, payload: MahasiswaUpdate, request: Request):
    require_login(request)
    user = store.mahasiswa.get(mahasiswa_id)
    if user is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Mahasiswa tidak ditemukan")

    data = payload.model_dump(exclude_unset=True)
    if "NIM" in data and _nim_taken(data["NIM"], exclude_id=mahasiswa_id):
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="NIM sudah terdaftar")
    if "password" in data:
        user["password_hash"] = hash_password(data.pop("password"))
    for key, value in data.items():
        user[key] = value
    return {"data": _public(user)}


@router.delete("/{mahasiswa_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_mahasiswa(mahasiswa_id: int, request: Request):
    require_login(request)
    if mahasiswa_id not in store.mahasiswa:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Mahasiswa tidak ditemukan")
    del store.mahasiswa[mahasiswa_id]
    for tugas_id in [tid for tid, t in store.tugas.items() if t["mahasiswa_id"] == mahasiswa_id]:
        del store.tugas[tugas_id]
    return None
