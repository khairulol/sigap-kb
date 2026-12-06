# Entity Relationship Diagram (ERD) — SIGAP KB

Diagram berikut disusun langsung berdasarkan skema database SQLite yang didefinisikan pada [`src/lib/db.ts`](../src/lib/db.ts) dan diisi oleh [`scripts/seed.mjs`](../scripts/seed.mjs) serta [`scripts/seed-faskes.mjs`](../scripts/seed-faskes.mjs).

## Diagram ERD (Mermaid)

```mermaid
erDiagram
    ppid_permohonan ||--o{ ppid_riwayat : "memiliki riwayat"
    ppid_permohonan ||--o{ notifikasi_simulasi : "memiliki notifikasi simulasi"
    kecamatan ||--o{ faskes : "memiliki faskes"
    faskes ||--o{ perlengkapan_faskes : "memiliki perlengkapan"
    faskes ||--o{ riwayat_faskes : "memiliki riwayat perubahan"

    kecamatan {
        INTEGER id PK
        TEXT nama UK "16 kecamatan resmi Kota Semarang"
    }

    faskes {
        INTEGER id PK
        TEXT nama
        TEXT alamat
        TEXT kelurahan
        INTEGER kecamatan_id FK "REFERENCES kecamatan(id)"
        TEXT jenis "Puskesmas | RS Umum | RS Khusus | Klinik Pratama | Praktik Mandiri Bidan"
        TEXT kepemilikan
        REAL lat
        REAL lng
        INTEGER aktif "DEFAULT 1; CHECK IN (0, 1)"
        TEXT updated_at
    }

    perlengkapan_faskes {
        INTEGER id PK
        INTEGER faskes_id FK "ON DELETE CASCADE"
        TEXT alat "14 perlengkapan per faskes"
        INTEGER jumlah "CHECK >= 0"
        TEXT satuan
    }

    riwayat_faskes {
        INTEGER id PK
        INTEGER faskes_id FK "ON DELETE CASCADE"
        TEXT aksi "CHECK: tambah | ubah | nonaktifkan | aktifkan"
        TEXT ringkasan "Ringkasan perubahan (tanpa data pribadi)"
        TEXT waktu
    }

    pendampingan_kecamatan {
        INTEGER id PK
        TEXT kecamatan "UNIQUE(kecamatan, kelompok_sasaran); identik dengan kecamatan.nama"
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

    notifikasi_simulasi {
        INTEGER id PK
        INTEGER permohonan_id FK "ON DELETE CASCADE"
        TEXT kanal "email | ambil langsung"
        TEXT tujuan_samar "Disamarkan (mis. a***@gmail.com)"
        TEXT subjek
        TEXT isi "Tanpa data pribadi lain"
        TEXT waktu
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
| `kecamatan` | Tabel master 16 kecamatan resmi Kota Semarang (`nama` identik 100% dengan nilai `pendampingan_kecamatan.kecamatan`). | Memiliki relasi **1-ke-banyak (`1:N`)** dengan `faskes`. |
| `faskes` | Menyimpan 104 fasilitas kesehatan KB di Kota Semarang lengkap dengan alamat, kelurahan, jenis, kepemilikan, koordinat peta (`lat`, `lng`), dan status `aktif` (`1` = tampil di publik, `0` = dinonaktifkan admin). | Merujuk ke `kecamatan.id` (`ON DELETE RESTRICT`) dan memiliki relasi **1-ke-banyak (`1:N`)** dengan `perlengkapan_faskes` serta `riwayat_faskes`. |
| `perlengkapan_faskes` | Menyimpan 1.456 baris perlengkapan KB (14 alat per faskes) beserta jumlah dan satuannya; dipakai untuk menurunkan label layanan (*Vasektomi, Tubektomi, IUD, Implan*) ketika `jumlah > 0`. | Merujuk ke `faskes.id` (`ON DELETE CASCADE`). |
| `riwayat_faskes` | Mencatat jejak perubahan data faskes oleh admin (`tambah`, `ubah`, `nonaktifkan`, `aktifkan`) beserta ringkasan perubahan dan waktunya tanpa menyimpan data pribadi. | Merujuk ke `faskes.id` (`ON DELETE CASCADE`). |
| `pendampingan_kecamatan` | Menyimpan angka `sasaran` dan `didampingi` Tim Pendamping Keluarga (TPK) untuk 16 kecamatan × 4 kelompok sasaran (`catin`, `bumil`, `pasca_salin`, `baduta`) beserta periode datanya. | Kombinasi `(kecamatan, kelompok_sasaran)` bersifat unik; nilai `kecamatan` cocok 100% dengan `kecamatan.nama`. |
| `ppid_counter` | Menyimpan nomor urut tiket terakhir per `tahun` agar pembuatan nomor tiket `PPID-TAHUN-NNNN` berjalan atomik di dalam transaksi `BEGIN IMMEDIATE` tanpa bentrok. | Digunakan secara transaksional saat `INSERT` ke `ppid_permohonan`. |
| `ppid_permohonan` | Menyimpan data permohonan informasi publik (PPID), termasuk identitas kontak contoh (hanya dapat diakses di panel admin) dan status terakhir permohonan. | Memiliki relasi **1-ke-banyak (`1:N`)** dengan `ppid_riwayat`. Kolom `nomor_tiket` bersifat unik. |
| `ppid_riwayat` | Mencatat jejak kronologis setiap tahap status permohonan PPID beserta catatan dan waktunya (`created_at`) untuk ditampilkan pada garis waktu pelacakan. | Merujuk ke `ppid_permohonan.id` (`ON DELETE CASCADE`); tidak menyimpan data pribadi pemohon. |
| `notifikasi_simulasi` | Mencatat pesan notifikasi simulasi (tidak benar-benar terkirim) saat pengajuan baru dan perubahan status PPID oleh admin, dengan tujuan tersamarkan (`tujuan_samar`) dan tanpa data pribadi lain. | Merujuk ke `ppid_permohonan.id` (`ON DELETE CASCADE`); hanya tampil di detail admin `/admin/ppid`, tidak tampil di publik maupun CSV rekap. |
| `faq_kb` | Menyimpan daftar pertanyaan umum (FAQ) layanan KB Kota Semarang beserta kategori dan kata kunci pencarian. | Dipakai oleh halaman `/layanan-kb` dan pencarian global `/cari`. |
| `admin_users` | Menyimpan akun admin (`username` dan `password_hash` format `scrypt`) yang di-seed dari file `.env` untuk verifikasi login `/admin/login`. | Kata sandi tidak pernah disimpan dalam bentuk teks biasa. |
