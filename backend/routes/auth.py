from fastapi import APIRouter, HTTPException, Request, status

from schemas import LoginPayload, RegisterPayload
from services.security import hash_password, require_login, verify_password
from services.store import store

router = APIRouter(prefix="/api", tags=["autentikasi"])


def _public_user(user: dict) -> dict:
    return {k: v for k, v in user.items() if k != "password_hash"}


def _find_by_nim(nim: str):
    for user in store.mahasiswa.values():
        if user["NIM"] == nim:
            return user
    return None


@router.post("/register", status_code=status.HTTP_201_CREATED)
def register(payload: RegisterPayload):
    if _find_by_nim(payload.NIM) is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="NIM sudah terdaftar",
        )

    user_id = store.next_id("mahasiswa")
    user = {
        "id": user_id,
        "nama": payload.nama,
        "NIM": payload.NIM,
        "program_studi": payload.program_studi,
        "password_hash": hash_password(payload.password),
    }
    store.mahasiswa[user_id] = user
    return {"message": "Registrasi berhasil", "data": _public_user(user)}


@router.post("/login")
def login(payload: LoginPayload, request: Request):
    user = _find_by_nim(payload.NIM)
    if user is None or not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="NIM atau password salah",
        )

    request.session["mahasiswa_id"] = user["id"]
    return {"message": "Login berhasil", "data": _public_user(user)}


@router.post("/logout")
def logout(request: Request):
    request.session.clear()
    return {"message": "Logout berhasil"}


@router.get("/me")
def me(request: Request):
    user_id = require_login(request)
    user = store.mahasiswa.get(user_id)
    if user is None:
        request.session.clear()
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Sesi tidak valid",
        )
    return {"data": _public_user(user)}
