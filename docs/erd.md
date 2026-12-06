# Entity Relationship Diagram (ERD) — Primadona+

Diagram berikut disusun langsung berdasarkan skema database SQLite yang didefinisikan pada [`src/lib/db.ts`](../src/lib/db.ts) dan diisi oleh [`scripts/seed.mjs`](../scripts/seed.mjs).

## Diagram ERD (Mermaid)

```mermaid
erDiagram
    ppid_permohonan ||--o{ ppid_riwayat : "memiliki riwayat"

    pendampingan_kecamatan {
        INTEGER id PK
        TEXT kecamatan "UNIQUE(kecamatan, kelompok_sasaran)"
        TEXT kelompok_sasaran "CHECK: catin | bumil | pasca_salin | baduta"
        INTEGER sasaran "CHECK >= 0"
        INTEGER didampingi "CHECK >= 0"
        TEXT periode
        TEXT updated_at
    }

    ppid_counter {
        INTEGER tahun PK
        INTEGER last_number "CHECK >= 0"
    }

    ppid_permohonan {
        INTEGER id PK
        TEXT nomor_tiket UK "Format PPID-TAHUN-NNNN"
        TEXT nama_pemohon "Hanya tampil di admin"
        TEXT kategori_pemohon
        TEXT pekerjaan
        TEXT email_pemohon "Hanya tampil di admin"
        TEXT telepon_pemohon "Hanya tampil di admin"
        TEXT alamat_lengkap "Hanya tampil di admin"
        TEXT rincian_informasi
        TEXT tujuan_penggunaan
        TEXT cara_memperoleh
        TEXT bentuk_salinan
        TEXT cara_pengiriman
        TEXT status "CHECK: diterima | diverifikasi | diproses | dikirim"
        TEXT catatan_admin
        TEXT created_at
        TEXT updated_at
    }

    ppid_riwayat {
        INTEGER id PK
        INTEGER permohonan_id FK "ON DELETE CASCADE"
        TEXT status "CHECK: diterima | diverifikasi | diproses | dikirim"
        TEXT catatan
        TEXT created_at
    }

    faq_kb {
        INTEGER id PK
        TEXT kategori
        TEXT pertanyaan
        TEXT jawaban
        TEXT kata_kunci
        TEXT updated_at
    }

    admin_users {
        INTEGER id PK
        TEXT username UK
        TEXT password_hash "Hash scrypt dari .env"
        TEXT created_at
    }
```

> **Catatan Privasi Skema:** Tabel `ppid_permohonan` **sengaja tidak memiliki kolom `nik`**. NIK 16 digit hanya divalidasi formatnya pada saat pengisian formulir lalu langsung dibuang dan tidak pernah disimpan di tabel mana pun.

---

## Penjelasan Fungsi Tiap Tabel

| Nama Tabel | Fungsi Utama | Relasi & Catatan |
| :--- | :--- | :--- |
| `pendampingan_kecamatan` | Menyimpan angka `sasaran` dan `didampingi` Tim Pendamping Keluarga (TPK) untuk 16 kecamatan × 4 kelompok sasaran (`catin`, `bumil`, `pasca_salin`, `baduta`) beserta periode datanya. | Berdiri sendiri; kombinasi `(kecamatan, kelompok_sasaran)` bersifat unik (`UNIQUE`). |
| `ppid_counter` | Menyimpan nomor urut tiket terakhir per `tahun` agar pembuatan nomor tiket `PPID-TAHUN-NNNN` berjalan atomik di dalam transaksi `BEGIN IMMEDIATE` tanpa bentrok. | Berdiri sendiri (digunakan secara transaksional saat `INSERT` ke `ppid_permohonan`). |
| `ppid_permohonan` | Menyimpan data permohonan informasi publik (PPID), termasuk identitas kontak contoh (hanya dapat diakses di panel admin) dan status terakhir permohonan. | Memiliki relasi **1-ke-banyak (`1:N`)** dengan `ppid_riwayat`. Kolom `nomor_tiket` bersifat unik. |
| `ppid_riwayat` | Mencatat jejak kronologis setiap tahap status permohonan PPID beserta catatan dan waktunya (`created_at`) untuk ditampilkan pada garis waktu pelacakan. | Merujuk ke `ppid_permohonan.id` dengan `ON DELETE CASCADE`; tidak menyimpan data pribadi pemohon. |
| `faq_kb` | Menyimpan daftar pertanyaan umum (FAQ) layanan KB Kota Semarang beserta kategori dan kata kunci pencarian. | Berdiri sendiri; dipakai oleh halaman `/layanan-kb` dan pencarian global `/cari`. |
| `admin_users` | Menyimpan akun admin (`username` dan `password_hash` format `scrypt`) yang di-seed dari file `.env` untuk verifikasi login `/admin/login`. | Berdiri sendiri; kata sandi tidak pernah disimpan dalam bentuk teks biasa. |
