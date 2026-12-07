from fastapi import APIRouter, HTTPException, Request, status

from schemas import MataKuliahCreate, MataKuliahUpdate
from services.security import require_login
from services.store import store

router = APIRouter(prefix="/api/mata-kuliah", tags=["mata kuliah"])


def _kode_taken(kode: str, exclude_id: int | None = None) -> bool:
    for mk in store.mata_kuliah.values():
        if mk["kode_mata_kuliah"] == kode and mk["id"] != exclude_id:
            return True
    return False


@router.get("")
def list_mata_kuliah(request: Request):
    require_login(request)
    return {"data": list(store.mata_kuliah.values())}


@router.get("/{mata_kuliah_id}")
def get_mata_kuliah(mata_kuliah_id: int, request: Request):
    require_login(request)
    mk = store.mata_kuliah.get(mata_kuliah_id)
    if mk is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Mata kuliah tidak ditemukan")
    return {"data": mk}


@router.post("", status_code=status.HTTP_201_CREATED)
def create_mata_kuliah(payload: MataKuliahCreate, request: Request):
    require_login(request)
    if _kode_taken(payload.kode_mata_kuliah):
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Kode mata kuliah sudah terdaftar")

    mk_id = store.next_id("mata_kuliah")
    mk = {"id": mk_id, **payload.model_dump()}
    store.mata_kuliah[mk_id] = mk
    return {"data": mk}


@router.put("/{mata_kuliah_id}")
def update_mata_kuliah(mata_kuliah_id: int, payload: MataKuliahUpdate, request: Request):
    require_login(request)
    mk = store.mata_kuliah.get(mata_kuliah_id)
    if mk is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Mata kuliah tidak ditemukan")

    data = payload.model_dump(exclude_unset=True)
    if "kode_mata_kuliah" in data and _kode_taken(data["kode_mata_kuliah"], exclude_id=mata_kuliah_id):
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Kode mata kuliah sudah terdaftar")
    for key, value in data.items():
        mk[key] = value
    return {"data": mk}


@router.delete("/{mata_kuliah_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_mata_kuliah(mata_kuliah_id: int, request: Request):
    require_login(request)
    if mata_kuliah_id not in store.mata_kuliah:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Mata kuliah tidak ditemukan")
    del store.mata_kuliah[mata_kuliah_id]
    for tugas_id in [tid for tid, t in store.tugas.items() if t["mata_kuliah_id"] == mata_kuliah_id]:
        del store.tugas[tugas_id]
    return None
