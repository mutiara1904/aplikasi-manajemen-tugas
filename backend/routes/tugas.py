from fastapi import APIRouter, HTTPException, Request, status

from schemas import StatusUpdate, TugasCreate, TugasUpdate
from services.security import require_login
from services.store import store

router = APIRouter(prefix="/api/tugas", tags=["tugas"])

STATUS_VALUES = ("Belum Dikerjakan", "Sedang Dikerjakan", "Selesai")


def _enrich(tugas: dict) -> dict:
    mk = store.mata_kuliah.get(tugas["mata_kuliah_id"])
    mhs = store.mahasiswa.get(tugas["mahasiswa_id"])
    return {
        **tugas,
        "nama_mata_kuliah": mk["nama_mata_kuliah"] if mk else None,
        "kode_mata_kuliah": mk["kode_mata_kuliah"] if mk else None,
        "nama_mahasiswa": mhs["nama"] if mhs else None,
        "NIM_mahasiswa": mhs["NIM"] if mhs else None,
    }


def _validate_relasi(mahasiswa_id: int, mata_kuliah_id: int):
    if mahasiswa_id not in store.mahasiswa:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"mahasiswa_id {mahasiswa_id} tidak ditemukan",
        )
    if mata_kuliah_id not in store.mata_kuliah:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"mata_kuliah_id {mata_kuliah_id} tidak ditemukan",
        )


@router.get("")
def list_tugas(
    request: Request,
    q: str | None = None,
    mahasiswa_id: int | None = None,
    mata_kuliah_id: int | None = None,
    status_filter: str | None = None,
):
    require_login(request)
    items = list(store.tugas.values())

    if mahasiswa_id is not None:
        items = [t for t in items if t["mahasiswa_id"] == mahasiswa_id]
    if mata_kuliah_id is not None:
        items = [t for t in items if t["mata_kuliah_id"] == mata_kuliah_id]
    if status_filter is not None:
        items = [t for t in items if t["status"] == status_filter]
    if q:
        needle = q.lower()
        filtered = []
        for t in items:
            mk = store.mata_kuliah.get(t["mata_kuliah_id"])
            haystack = " ".join(
                filter(None, [t["nama_tugas"], mk["nama_mata_kuliah"] if mk else ""])
            ).lower()
            if needle in haystack:
                filtered.append(t)
        items = filtered

    items = sorted(items, key=lambda t: (t["deadline"], t["id"]))
    return {"data": [_enrich(t) for t in items]}


@router.get("/{tugas_id}")
def get_tugas(tugas_id: int, request: Request):
    require_login(request)
    t = store.tugas.get(tugas_id)
    if t is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Tugas tidak ditemukan")
    return {"data": _enrich(t)}


@router.post("", status_code=status.HTTP_201_CREATED)
def create_tugas(payload: TugasCreate, request: Request):
    require_login(request)
    _validate_relasi(payload.mahasiswa_id, payload.mata_kuliah_id)

    tugas_id = store.next_id("tugas")
    tugas = {"id": tugas_id, **payload.model_dump()}
    store.tugas[tugas_id] = tugas
    return {"data": _enrich(tugas)}


@router.put("/{tugas_id}")
def update_tugas(tugas_id: int, payload: TugasUpdate, request: Request):
    require_login(request)
    t = store.tugas.get(tugas_id)
    if t is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Tugas tidak ditemukan")

    data = payload.model_dump(exclude_unset=True)
    if "mahasiswa_id" in data or "mata_kuliah_id" in data:
        _validate_relasi(
            data.get("mahasiswa_id", t["mahasiswa_id"]),
            data.get("mata_kuliah_id", t["mata_kuliah_id"]),
        )
    for key, value in data.items():
        t[key] = value
    return {"data": _enrich(t)}


@router.patch("/{tugas_id}/status")
def update_status(tugas_id: int, payload: StatusUpdate, request: Request):
    require_login(request)
    t = store.tugas.get(tugas_id)
    if t is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Tugas tidak ditemukan")
    t["status"] = payload.status
    return {"data": _enrich(t)}


@router.delete("/{tugas_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_tugas(tugas_id: int, request: Request):
    require_login(request)
    if tugas_id not in store.tugas:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Tugas tidak ditemukan")
    del store.tugas[tugas_id]
    return None
