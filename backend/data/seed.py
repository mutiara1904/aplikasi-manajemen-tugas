"""Data contoh opsional, dimuat saat startup bila SEED_DATA=1."""

import config
from services.security import hash_password
from services.store import store


def seed():
    if store.mahasiswa:
        return

    mhs_id = store.next_id("mahasiswa")
    store.mahasiswa[mhs_id] = {
        "id": mhs_id,
        "nama": "Mutiara Fauziah",
        "NIM": "103112400197",
        "program_studi": "Teknik Informatika",
        "password_hash": hash_password(config.SEED_PASSWORD),
    }

    mk1 = store.next_id("mata_kuliah")
    store.mata_kuliah[mk1] = {
        "id": mk1,
        "kode_mata_kuliah": "CAK3EAB3",
        "nama_mata_kuliah": "Komputasi Awan dan Terdistribusi",
        "nama_dosen": "Cahyo Prihantoro",
    }
    mk2 = store.next_id("mata_kuliah")
    store.mata_kuliah[mk2] = {
        "id": mk2,
        "kode_mata_kuliah": "IF123",
        "nama_mata_kuliah": "Pemrograman Web",
        "nama_dosen": "Dosen Web",
    }

    contoh = [
        ("Membuat REST API", "Implementasi CRUD tiga entitas", "2026-12-10", "Sedang Dikerjakan", mk1),
        ("Deploy ke AWS EC2", "Menjalankan aplikasi di Linux EC2", "2026-12-15", "Belum Dikerjakan", mk1),
        ("Tugas Layout Responsif", "Membuat halaman responsif", "2026-12-05", "Selesai", mk2),
    ]
    for nama, deskripsi, deadline, status_tugas, mk_id in contoh:
        t_id = store.next_id("tugas")
        store.tugas[t_id] = {
            "id": t_id,
            "nama_tugas": nama,
            "deskripsi": deskripsi,
            "deadline": deadline,
            "status": status_tugas,
            "mahasiswa_id": mhs_id,
            "mata_kuliah_id": mk_id,
        }
