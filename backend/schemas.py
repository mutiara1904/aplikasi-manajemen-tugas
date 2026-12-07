from typing import Literal

from pydantic import BaseModel, Field

StatusTugas = Literal["Belum Dikerjakan", "Sedang Dikerjakan", "Selesai"]


class RegisterPayload(BaseModel):
    nama: str = Field(min_length=1)
    NIM: str = Field(min_length=1)
    program_studi: str = Field(min_length=1)
    password: str = Field(min_length=1)


class LoginPayload(BaseModel):
    NIM: str = Field(min_length=1)
    password: str = Field(min_length=1)


class MahasiswaCreate(BaseModel):
    nama: str = Field(min_length=1)
    NIM: str = Field(min_length=1)
    program_studi: str = Field(min_length=1)
    password: str = Field(min_length=1)


class MahasiswaUpdate(BaseModel):
    nama: str | None = None
    NIM: str | None = None
    program_studi: str | None = None
    password: str | None = None


class MataKuliahCreate(BaseModel):
    kode_mata_kuliah: str = Field(min_length=1)
    nama_mata_kuliah: str = Field(min_length=1)
    nama_dosen: str = Field(min_length=1)


class MataKuliahUpdate(BaseModel):
    kode_mata_kuliah: str | None = None
    nama_mata_kuliah: str | None = None
    nama_dosen: str | None = None


class TugasCreate(BaseModel):
    nama_tugas: str = Field(min_length=1)
    deskripsi: str = ""
    deadline: str = Field(min_length=1)
    status: StatusTugas = "Belum Dikerjakan"
    mahasiswa_id: int
    mata_kuliah_id: int


class TugasUpdate(BaseModel):
    nama_tugas: str | None = None
    deskripsi: str | None = None
    deadline: str | None = None
    status: StatusTugas | None = None
    mahasiswa_id: int | None = None
    mata_kuliah_id: int | None = None


class StatusUpdate(BaseModel):
    status: StatusTugas


class TugasBulkCreate(BaseModel):
    tasks: list[TugasCreate]
