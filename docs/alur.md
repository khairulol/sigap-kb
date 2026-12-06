# Diagram Alur Sistem & Use Case — Primadona+

Dokumen ini memuat dua diagram Mermaid:
1. Alur permohonan informasi publik (PPID) dari pengajuan warga hingga status `Dikirim`.
2. Diagram use case sederhana untuk aktor Pengunjung, Pemohon, Admin PPID, dan Admin Data.

---

## (a) Alur Permohonan PPID (Dari Pemohon hingga Status Dikirim)

```mermaid
sequenceDiagram
    actor Pemohon as Pemohon (Warga)
    participant Web as Portal Primadona+ (/ppid & /ppid/lacak)
    participant API as API & Validasi Server
    participant DB as SQLite (ppid_counter, ppid_permohonan, ppid_riwayat)
    actor Admin as Admin PPID (/admin/ppid)

    Pemohon->>Web: Isi 12 kolom formulir PPID (termasuk NIK 16 digit)
    Web->>Web: Validasi sisi klien & cegah kirim ganda
    Web->>API: POST /api/ppid
    API->>API: Cek rate limit & validasi server (NIK divalidasi lalu dibuang)
    API->>DB: BEGIN IMMEDIATE -> naikkan ppid_counter -> simpan permohonan (status: diterima) & riwayat awal
    DB-->>API: Nomor tiket unik (PPID-TAHUN-NNNN)
    API-->>Web: Konfirmasi nomor tiket + ringkasan (tanpa data pribadi)
    Web-->>Pemohon: Tampilkan nomor tiket & tombol Salin

    Pemohon->>Web: Masukkan nomor tiket di /ppid/lacak
    Web->>API: GET /api/ppid/[tiket] (dilindungi rate limit)
    API->>DB: Ambil kolom non-pribadi & ppid_riwayat
    API-->>Pemohon: Tampilkan garis waktu status (saat ini: Diterima)

    Admin->>API: Login di /admin/login (cookie HttpOnly + SameSite)
    Admin->>API: PATCH /api/admin/ppid/[tiket] (Diterima -> Diverifikasi)
    API->>DB: Validasi maju 1 tahap -> update status & tambah ppid_riwayat
    Admin->>API: PATCH /api/admin/ppid/[tiket] (Diverifikasi -> Diproses)
    API->>DB: Update status & tambah ppid_riwayat
    Admin->>API: PATCH /api/admin/ppid/[tiket] (Diproses -> Dikirim)
    API->>DB: Update status & tambah ppid_riwayat

    Pemohon->>Web: Lacak ulang tiket di /ppid/lacak
    Web-->>Pemohon: Garis waktu menampilkan 4 tahap selesai (Dikirim) tanpa data pribadi
```

---

## (b) Diagram Use Case Sederhana

> **Catatan Implementasi:** Pada prototipe saat ini, peran **Admin PPID** dan **Admin Data** menggunakan satu akun login admin yang sama (`/admin/login`), namun dipisahkan secara konseptual sesuai tanggung jawab menunya (`/admin/ppid` dan `/admin/pendampingan`).

```mermaid
flowchart LR
    Pengunjung(["Pengunjung / Warga Awam"])
    Pemohon(["Pemohon PPID"])
    AdminPPID(["Admin PPID"])
    AdminData(["Admin Data"])

    subgraph Portal["Portal Web Primadona+"]
        UC1["Lihat Dasbor Pendampingan 16 Kecamatan & Unduh CSV"]
        UC2["Cari Layanan Global (Header & /cari)"]
        UC3["Cari FAQ Layanan KB"]
        UC4["Cek Syarat Awal Vasektomi (MOP) & Tubektomi (MOW)"]
        UC5["Ajukan Permohonan Informasi Publik (PPID)"]
        UC6["Lacak Status Tiket PPID"]
        UC7["Masuk & Keluar Panel Admin"]
        UC8["Kelola Daftar PPID & Perbarui Tahap Status"]
        UC9["Perbarui Angka Sasaran & Didampingi Kecamatan"]
    end

    Pengunjung --> UC1
    Pengunjung --> UC2
    Pengunjung --> UC3
    Pengunjung --> UC4

    Pemohon --> UC5
    Pemohon --> UC6

    AdminPPID --> UC7
    AdminPPID --> UC8

    AdminData --> UC7
    AdminData --> UC9
```
