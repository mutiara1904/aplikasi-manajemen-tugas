import os
import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

# Tes harus berjalan bersih dan tidak bergantung pada file .env milik developer.
# Diset sebelum config dimuat; environment variable menang atas isi .env.
os.environ["SEED_DATA"] = "0"

from app import app  # noqa: E402
from services.store import store  # noqa: E402


@pytest.fixture()
def client():
    store.reset()
    with TestClient(app) as c:
        yield c


def register(client, nim="103112400197", password="rahasia123"):
    return client.post(
        "/api/register",
        json={
            "nama": "Mutiara Fauziah",
            "NIM": nim,
            "program_studi": "Teknik Informatika",
            "password": password,
        },
    )


def login(client, nim="103112400197", password="rahasia123"):
    return client.post("/api/login", json={"NIM": nim, "password": password})


def auth_client(client):
    register(client)
    login(client)
    return client


def test_register_and_duplicate(client):
    r = register(client)
    assert r.status_code == 201
    assert r.json()["data"]["NIM"] == "103112400197"
    assert "password_hash" not in r.json()["data"]

    r2 = register(client)
    assert r2.status_code == 409


def test_login_success_and_failure(client):
    register(client)
    assert login(client).status_code == 200
    assert client.get("/api/me").status_code == 200
    assert login(client, password="salah").status_code == 401


def test_me_requires_login(client):
    assert client.get("/api/me").status_code == 401


def test_logout(client):
    auth_client(client)
    assert client.post("/api/logout").status_code == 200
    assert client.get("/api/me").status_code == 401


def test_mahasiswa_crud(client):
    auth_client(client)
    r = client.post(
        "/api/mahasiswa",
        json={"nama": "Candra", "NIM": "103112400150", "program_studi": "IF", "password": "x"},
    )
    assert r.status_code == 201
    mid = r.json()["data"]["id"]

    assert client.get("/api/mahasiswa").status_code == 200
    assert client.get(f"/api/mahasiswa/{mid}").status_code == 200

    r = client.put(f"/api/mahasiswa/{mid}", json={"nama": "Candra S"})
    assert r.status_code == 200 and r.json()["data"]["nama"] == "Candra S"

    assert client.delete(f"/api/mahasiswa/{mid}").status_code == 204
    assert client.get(f"/api/mahasiswa/{mid}").status_code == 404


def test_mata_kuliah_crud(client):
    auth_client(client)
    r = client.post(
        "/api/mata-kuliah",
        json={"kode_mata_kuliah": "CAK3EAB3", "nama_mata_kuliah": "Komputasi Awan", "nama_dosen": "Cahyo"},
    )
    assert r.status_code == 201
    mkid = r.json()["data"]["id"]

    assert client.put(f"/api/mata-kuliah/{mkid}", json={"nama_dosen": "Pak Cahyo"}).status_code == 200
    assert client.delete(f"/api/mata-kuliah/{mkid}").status_code == 204


def test_tugas_crud_and_relasi(client):
    auth_client(client)
    mid = client.get("/api/me").json()["data"]["id"]
    mkid = client.post(
        "/api/mata-kuliah",
        json={"kode_mata_kuliah": "IF123", "nama_mata_kuliah": "Web", "nama_dosen": "Dosen"},
    ).json()["data"]["id"]

    r = client.post(
        "/api/tugas",
        json={
            "nama_tugas": "REST API",
            "deskripsi": "Buat API",
            "deadline": "2026-12-10",
            "status": "Belum Dikerjakan",
            "mahasiswa_id": mid,
            "mata_kuliah_id": mkid,
        },
    )
    assert r.status_code == 201
    tid = r.json()["data"]["id"]
    assert r.json()["data"]["nama_mata_kuliah"] == "Web"

    r = client.patch(f"/api/tugas/{tid}/status", json={"status": "Selesai"})
    assert r.status_code == 200 and r.json()["data"]["status"] == "Selesai"

    r = client.put(f"/api/tugas/{tid}", json={"nama_tugas": "REST API v2"})
    assert r.status_code == 200 and r.json()["data"]["nama_tugas"] == "REST API v2"

    assert client.delete(f"/api/tugas/{tid}").status_code == 204


def test_tugas_relasi_invalid(client):
    auth_client(client)
    mid = client.get("/api/me").json()["data"]["id"]
    r = client.post(
        "/api/tugas",
        json={
            "nama_tugas": "X",
            "deskripsi": "",
            "deadline": "2026-12-10",
            "mahasiswa_id": mid,
            "mata_kuliah_id": 9999,
        },
    )
    assert r.status_code == 400


def test_tugas_status_invalid(client):
    auth_client(client)
    mid = client.get("/api/me").json()["data"]["id"]
    mkid = client.post(
        "/api/mata-kuliah",
        json={"kode_mata_kuliah": "IF1", "nama_mata_kuliah": "Web", "nama_dosen": "D"},
    ).json()["data"]["id"]
    r = client.post(
        "/api/tugas",
        json={
            "nama_tugas": "X",
            "deskripsi": "",
            "deadline": "2026-12-10",
            "status": "Ngawur",
            "mahasiswa_id": mid,
            "mata_kuliah_id": mkid,
        },
    )
    assert r.status_code == 422


def test_search_and_filter(client):
    auth_client(client)
    mid = client.get("/api/me").json()["data"]["id"]
    mkid = client.post(
        "/api/mata-kuliah",
        json={"kode_mata_kuliah": "IF123", "nama_mata_kuliah": "Pemrograman Web", "nama_dosen": "D"},
    ).json()["data"]["id"]
    for nama in ["Tugas Web", "Tugas Cloud"]:
        client.post(
            "/api/tugas",
            json={
                "nama_tugas": nama,
                "deskripsi": "",
                "deadline": "2026-12-10",
                "mahasiswa_id": mid,
                "mata_kuliah_id": mkid,
            },
        )

    r = client.get("/api/tugas", params={"q": "cloud"})
    assert r.status_code == 200 and len(r.json()["data"]) == 1
    r = client.get("/api/tugas", params={"mata_kuliah_id": mkid})
    assert len(r.json()["data"]) == 2


def test_dashboard_counts(client):
    auth_client(client)
    mid = client.get("/api/me").json()["data"]["id"]
    mkid = client.post(
        "/api/mata-kuliah",
        json={"kode_mata_kuliah": "IF123", "nama_mata_kuliah": "Web", "nama_dosen": "D"},
    ).json()["data"]["id"]
    statuses = ["Belum Dikerjakan", "Sedang Dikerjakan", "Selesai"]
    for i, st in enumerate(statuses):
        client.post(
            "/api/tugas",
            json={
                "nama_tugas": f"T{i}",
                "deskripsi": "",
                "deadline": "2026-12-10",
                "status": st,
                "mahasiswa_id": mid,
                "mata_kuliah_id": mkid,
            },
        )
    r = client.get("/api/dashboard")
    assert r.status_code == 200
    ringkasan = r.json()["data"]["ringkasan"]
    assert ringkasan == {
        "total": 3,
        "belum_dikerjakan": 1,
        "sedang_dikerjakan": 1,
        "selesai": 1,
    }
