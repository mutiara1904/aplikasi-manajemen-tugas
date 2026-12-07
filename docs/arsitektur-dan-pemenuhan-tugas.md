# Pemetaan Tugas 9, Tugas 10, dan Tugas 11

Dokumen ini menjelaskan hubungan implementasi Aplikasi Manajemen Tugas Mahasiswa dengan instruksi pada tiga tugas mata kuliah.

## 1. Tugas 9 — Aplikasi web dan cloud

### Masalah yang diselesaikan
Mahasiswa dapat kesulitan mencatat tugas dari beberapa mata kuliah, mengingat deadline, dan memantau status pengerjaan. Aplikasi ini menyediakan pengelolaan data mahasiswa, mata kuliah, dan tugas dalam satu aplikasi.

### Entitas dan CRUD
| Entitas | Data utama | Operasi |
|---|---|---|
| Mahasiswa | nama, NIM, program studi, password | Create, Read, Update, Delete |
| Mata Kuliah | kode, nama mata kuliah, nama dosen | Create, Read, Update, Delete |
| Tugas | nama, deskripsi, deadline, status, mahasiswa, mata kuliah | Create, Read, Update, Delete |

Fitur lintas-entitas yang diterapkan adalah menambahkan tugas ke mata kuliah dan menampilkan daftar tugas mahasiswa beserta mata kuliah. Backend memvalidasi relasi `mahasiswa_id` dan `mata_kuliah_id`.

### Ketentuan teknis
- Frontend: HTML, CSS, JavaScript.
- Backend: FastAPI REST API.
- Komunikasi: HTTP dengan payload JSON melalui Fetch API.
- Penyimpanan: Python `dict`/`list` di memori, tanpa database, sesuai larangan database pada Tugas 9.
- Use case utama: kelola mahasiswa, kelola mata kuliah, kelola tugas, tambah tugas ke mata kuliah, ubah status, lihat daftar tugas, dan cari tugas.

## 2. Tugas 10 — Wireframe dan arsitektur komputasi awan

Halaman yang diimplementasikan mengikuti tiga fitur wireframe: Login, Register, dan Dashboard. Dashboard dilengkapi navigasi untuk data mahasiswa, mata kuliah, dan tugas agar seluruh entitas pada Tugas 9 dapat dikelola.

### Pemetaan resource VM pada soal
- Front-end VM: 1 vCPU, 1 GB RAM, storage 2 GB untuk menyajikan HTML, CSS, dan JavaScript statis.
- Back-end VM 1 dan 2: masing-masing 4 vCPU, 4 GB RAM, storage 5 GB untuk menjalankan REST API.
- Load balancer: ditempatkan sebelum pool backend dan menggunakan Round Robin untuk membagi request.

### Scaling untuk flash sale
Gunakan horizontal scale-out dengan menambah instance backend ketika beban meningkat (misalnya berdasarkan CPU atau jumlah request), lalu horizontal scale-in setelah beban turun. Pada implementasi AWS, kebijakan ini dapat diterapkan menggunakan Auto Scaling Group dan load balancer.

### Subnet dari soal
| Subnet | Network | First host | Last host | Broadcast |
|---|---|---|---|---|
| #1 | 173.1.0.0/24 | 173.1.0.1 | 173.1.0.254 | 173.1.0.255 |
| #2 — HR | 173.1.1.0/24 | 173.1.1.1 | 173.1.1.254 | 173.1.1.255 |
| #3 — IT | 173.1.2.0/24 | 173.1.2.1 | 173.1.2.254 | 173.1.2.255 |
| #4 | 173.1.3.0/24 | 173.1.3.1 | 173.1.3.254 | 173.1.3.255 |
| #5 — Finance | 173.1.4.0/24 | 173.1.4.1 | 173.1.4.254 | 173.1.4.255 |

Catatan: tabel subnet dan alokasi IP departemen merupakan materi jaringan pada lembar tugas, bukan fitur aplikasi Manajemen Tugas.

## 3. Tugas 11 — Implementasi, EC2, dan arsitektur

### Implementasi kode
Frontend dan backend tersedia dalam satu repository project dan berkomunikasi melalui HTTP/JSON. Jalankan aplikasi mengikuti petunjuk di README utama.

### Script Linux untuk EC2
Gunakan `deploy/setup_ec2.sh` pada instance Ubuntu EC2 setelah project tersedia di instance. Script memasang Python, membuat virtual environment, memasang requirements, dan membuat service systemd.

### Tiga potensi masalah dan penjelasan
1. **Single point of failure (ketersediaan):** jika hanya ada satu instance frontend atau backend dan instance tersebut gagal, pengguna tidak dapat mengakses layanan. Redundancy dengan lebih dari satu instance di Availability Zone berbeda mengurangi risiko ini.
2. **Lonjakan beban (kapasitas):** banyak request bersamaan dapat menghabiskan CPU/RAM dan meningkatkan waktu respons atau menyebabkan aplikasi tidak merespons. Load balancer dan Auto Scaling Group membantu membagi request serta menambah/mengurangi instance.
3. **Latency (waktu respons):** jarak jaringan, hop yang terlalu banyak, atau backend yang kelebihan beban memperlambat respons. Tempatkan komponen pada region yang dekat dengan pengguna, gunakan health check, dan distribusikan beban secara merata.

### Usulan arsitektur three-tier
```text
Pengguna (Browser)
        |
   Internet / DNS
        |
Public Load Balancer (HTTP/HTTPS)
        |
Frontend Auto Scaling Group
(Frontend VM 1 di AZ-a, Frontend VM 2 di AZ-b)
        |
Internal Load Balancer
        |
Backend Auto Scaling Group
(Backend VM 1 di AZ-a, Backend VM 2 di AZ-b)
        |
Application data: Python dict/list (in-memory)
```

- **Presentation tier:** frontend statis untuk Login, Register, Dashboard, dan halaman CRUD.
- **Application tier:** FastAPI menangani autentikasi, validasi, relasi entitas, dan CRUD.
- **Data tier:** untuk memenuhi batasan Tugas 9 dan catatan Tugas 11, data tetap berupa `dict`/`list` di memori, bukan database atau storage tambahan.
- **Load balancer:** satu titik akses bagi pengguna dan mendistribusikan request ke instance yang sehat.
- **Availability Zones dan redundancy:** jalankan instance pada minimal dua AZ agar kegagalan satu AZ tidak langsung menghentikan seluruh layanan.
- **Auto Scaling:** scale-out ketika metrik beban melewati ambang dan scale-in ketika beban kembali normal.

### Batasan penting penyimpanan in-memory
Data `dict`/`list` hanya berada di memori proses. Data akan hilang saat proses/instance dimulai ulang dan tidak otomatis dibagi antar dua backend VM. Karena itu, multi-instance backend pada diagram merupakan rancangan infrastruktur; implementasi demonstrasi saat ini paling konsisten dijalankan dengan satu backend instance. Jika tugas berikutnya mengizinkan penyimpanan bersama, barulah diperlukan layanan data terkelola/cache bersama. Jangan mengklaim data sudah persisten atau tersinkron antar-instance.

### Checklist AWS setelah dokumentasi
- Buat EC2 Linux sesuai batas voucher/budget.
- Atur Security Group seminimal mungkin (SSH hanya dari IP admin; HTTP/HTTPS untuk pengguna).
- Jalankan script dan uji endpoint `/api/health`.
- Ambil screenshot konfigurasi dan aplikasi berjalan untuk laporan.
- Setelah dokumentasi selesai, terminate EC2 dan hapus resource terkait; ambil screenshot bukti resource sudah dihapus agar tidak menimbulkan biaya.

> Script hanya menyiapkan aplikasi pada satu EC2. Pembuatan Load Balancer, Availability Zone, Auto Scaling Group, dan pengujian multi-instance tetap perlu dikonfigurasi melalui AWS Console/CLI sesuai rancangan dan budget.
