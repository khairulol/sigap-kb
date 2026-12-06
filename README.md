# SIGAP KB — Sistem Informasi Geografis dan Pelayanan KB Kota Semarang

**SIGAP KB** (*Sistem Informasi Geografis dan Pelayanan KB*) adalah prototipe aplikasi web pembaruan antarmuka dan layanan dari Portal Dinas Pengendalian Penduduk dan Keluarga Berencana (Disdalduk KB) Kota Semarang.

> **Status Prototipe:** Prototipe usulan hasil magang di Disdalduk KB Kota Semarang. Bukan sistem resmi dan belum disahkan oleh dinas. Rincian status masing-masing kumpulan data tersedia pada bagian [Status Data](#status-data) dan [docs/tentang-data.md](docs/tentang-data.md).

---

## 1. Tujuan & Latar Belakang Singkat

Warga awam sering membutuhkan akses cepat terhadap peta faskes KB, capaian pendampingan keluarga di wilayahnya, permohonan informasi publik (PPID), dan panduan layanan KB yang jelas. **SIGAP KB** menyatukan layanan-layanan tersebut dalam satu portal yang:
- Menggunakan bahasa Indonesia yang sederhana dan ramah warga awam.
- Nyaman dibuka di layar ponsel (hingga lebar `360px`), tablet, maupun desktop.
- Mendukung aksesibilitas (kontras warna terjaga pada mode terang & gelap, navigasi keyboard, penanda visual yang tidak hanya mengandalkan warna, serta dukungan pembaca layar).

---

## Status Data

Keterangan status prototipe dan status data tidak ditampilkan pada antarmuka publik agar tampilan tetap bersih, dan didokumentasikan di sini serta di [docs/tentang-data.md](docs/tentang-data.md):

- **Status Sistem:** Prototipe usulan hasil magang di Disdalduk KB Kota Semarang. Bukan sistem resmi dan belum disahkan oleh dinas.
- **Data Asli:** Kumpulan data fasilitas kesehatan (faskes KB) beserta 14 jenis perlengkapan alat KB (per 3 November 2026). Mencatat alat yang terdata, bukan jaminan ketersediaan layanan atau jadwal aktif.
- **Data Contoh:** Kumpulan data pendampingan keluarga (TPK), permohonan & riwayat PPID, pesan notifikasi simulasi PPID, FAQ layanan KB, serta akun admin lokal.
- **Privasi NIK:** Kolom NIK pada formulir PPID hanya divalidasi format 16 angkanya dan tidak pernah disimpan di database, log, maupun respons server.

Lihat tabel lengkap kumpulan data, tanggal data, dan keterbatasannya pada [docs/tentang-data.md](docs/tentang-data.md).

---

## 2. Daftar Fitur

1. **Dasbor Pendampingan Keluarga (`/pendampingan`)**
   - Menampilkan data contoh Tim Pendamping Keluarga (TPK) untuk **16 kecamatan di Kota Semarang** dan **4 kelompok sasaran** (*Calon Pengantin, Ibu Hamil, Ibu Pasca Salin, Anak di Bawah 2 Tahun*).
   - Dilengkapi 4 kartu ringkasan, filter kelompok sasaran, pengurutan (*Capaian Terendah, Capaian Tertinggi, Nama Kecamatan A–Z*), penanda batang kuning + ikon + teks **"Di bawah 70%"**, penjelasan istilah (*Sasaran, Didampingi, Capaian*), periode data, serta tombol **Unduh CSV**.
2. **Permohonan & Pelacakan Informasi Publik / PPID (`/ppid` dan `/ppid/lacak`)**
   - Formulir pengajuan PPID daring dengan validasi klien & server dan pencegahan kirim ganda.
   - **Privasi NIK:** Kolom NIK hanya divalidasi format 16 angkanya dan **tidak disimpan** di database, log, maupun respons server mana pun.
   - Pembuatan nomor tiket otomatis anti-bentrok berformat `PPID-TAHUN-NNNN` (contoh: `PPID-2026-0001`).
   - Pelacakan 4 tahap status (*Diterima → Diverifikasi → Diproses → Dikirim*) **tanpa menampilkan data pribadi pemohon**, dilengkapi pembatasan percobaan pelacakan berulang (*rate limiting*).
3. **FAQ Layanan KB & Pengecek Syarat MOP/MOW (`/layanan-kb` dan `/layanan-kb/cek-syarat`)**
   - Pencarian langsung 8 FAQ layanan KB Kota Semarang dalam bentuk akordeon yang dapat dioperasikan dengan keyboard.
   - Alat cek syarat awal **Vasektomi (MOP)** dan **Tubektomi (MOW)** dengan rincian status tiap syarat, tautan langsung ke peta faskes sesuai layanan, dan catatan bahwa keputusan akhir tetap berada pada skrining kesehatan petugas.
4. **Peta Interaktif Fasilitas Kesehatan KB (`/faskes`)**
   - Peta OpenStreetMap (Leaflet + `react-leaflet` v5) berisi **104 faskes KB** di 16 kecamatan Kota Semarang lengkap dengan penanda SVG berbeda bentuk & warna untuk 5 jenis faskes (*Puskesmas, RS Umum, RS Khusus, Klinik Pratama, Bidan Mandiri*).
   - Filter kecamatan, jenis faskes, kepemilikan, layanan (*Vasektomi, Tubektomi, IUD, Implan*), dan pencarian nama/kelurahan yang tersinkronisasi dengan parameter URL.
   - Kartu detail faskes dengan daftar 14 perlengkapan KB, tombol **Petunjuk arah** Google Maps, tombol **Faskes terdekat dari saya** (geolocation di browser tanpa kirim ke server), daftar sinkron sebagai alternatif non-peta, serta tampilan 2 tab (`Peta | Daftar`) di layar `360px`.
5. **Pencarian Layanan Global (Header & `/cari`)**
   - Kotak pencarian di header dengan saran cepat yang mendukung tombol panah atas/bawah, `Enter`, dan `Escape`, serta halaman `/cari` yang menyaring layanan (termasuk Peta Faskes KB dan Pengaduan & Kontak), FAQ, dan kecamatan.
6. **Panduan Pengaduan dan Kontak (`/pengaduan`)**
   - Halaman statis (tanpa formulir dan tanpa database) yang menjelaskan pemilihan kanal komunikasi: pengaduan layanan/wewenang lewat **LAPORSEMAR**, permohonan informasi publik lewat `/ppid`, serta kartu kontak lengkap (alamat kantor, telepon, email, WhatsApp layanan PPID, dan jam kerja).
7. **Panel Admin Ber-Login (`/admin`, `/admin/ppid`, `/admin/pendampingan`, `/admin/faskes`, `/admin/kesenjangan`, `/admin/rekap`)**
   - Login admin berbasis hash kata sandi (`scrypt`) dan cookie `HttpOnly` + `SameSite=Lax`, dilindungi berlapis oleh `middleware.ts` dan pemeriksaan sesi sisi server (plus validasi `Content-Type: application/json` dan pemeriksaan `Origin` pada API tulis).
   - Admin dapat mengelola status permohonan PPID (maju 1 tahap atau mundur 1 tahap dengan konfirmasi; tanpa lompat tahap, disertai **notifikasi simulasi** berlabel *"SIMULASI - tidak benar-benar terkirim"* dengan tujuan tersamarkan), memperbarui angka sasaran dan didampingi per kecamatan, **menambah/mengubah/menonaktifkan faskes KB** (lengkap dengan peta mini pemilih titik, 14 perlengkapan, pratinjau layanan otomatis, dan riwayat perubahan), melihat **Analisis Kesenjangan Layanan (`/admin/kesenjangan`)**, serta melihat **Rekap & Ekspor CSV (`/admin/rekap`)** untuk permohonan PPID (tanpa kolom data pribadi terstruktur: nama, email, HP, alamat, NIK) dan daftar faskes KB dengan perlindungan CSV injection.

---

## 3. Teknologi yang Dipakai & Alasannya

| Teknologi | Alasan Pemilihan |
| :--- | :--- |
| **Next.js (App Router)** | Mendukung Server Components untuk halaman cepat & ringan sekaligus API Route Handlers dalam satu proyek. |
| **TypeScript** | Menjaga keamanan tipe data di seluruh kode, formulir, API, dan logika bisnis sehingga bug lebih cepat terdeteksi. |
| **Tailwind CSS v4** | Memudahkan penyusunan antarmuka responsif (mulai lebar `360px`) serta dukungan mode terang dan gelap secara konsisten. |
| **SQLite (`node:sqlite`)** | Database lokal dalam 1 file tanpa perlu memasang server database terpisah; bawaan Node.js 24 sehingga bebas kendala kompilasi di Windows. |
| **Node Test Runner (`node:test`)** | Menjalankan tes unit otomatis dengan cepat tanpa menambah dependensi berat. |

---

## 4. Cara Instal dan Menjalankan di Windows (Langkah demi Langkah)

### Prasyarat
- **Node.js versi 24 atau lebih baru** (disarankan LTS/Current v24 agar modul `node:sqlite` tersedia langsung). Cek lewat PowerShell:
  ```powershell
  node -v
  ```
- **Git** (opsional, untuk meng-clone repositori).

### Langkah 1 — Clone atau Buka Folder Proyek
```powershell
git clone <url-repositori-anda>
cd Capstone
```

### Langkah 2 — Instal Dependensi
```powershell
npm install
```

### Langkah 3 — Buat dan Isi File `.env`
1. Salin file contoh `.env.example` menjadi `.env`:
   ```powershell
   Copy-Item .env.example .env
   ```
2. Buat hash kata sandi admin pilihan Anda (ganti `<kata-sandi-anda>` dengan kata sandi yang Anda inginkan):
   ```powershell
   npm run hash-password -- <kata-sandi-anda>
   ```
   Perintah ini akan menghasilkan teks berformat `scrypt$<salt>$<hash>`.
3. Buka file `.env` menggunakan editor teks, lalu isi ketiga variabel berikut:
   - `ADMIN_USERNAME` — nama pengguna untuk login admin (misalnya `admin`).
   - `ADMIN_PASSWORD_HASH` — tempelkan hasil hash `scrypt$...` dari langkah sebelumnya. **Jangan tulis kata sandi mentah di sini.**
   - `ADMIN_SESSION_SECRET` — string acak minimal 32 karakter untuk menandatangani cookie sesi admin. Anda bisa membuatnya dengan:
     ```powershell
     node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
     ```

### Langkah 4 — Isi Database SQLite dengan Data Contoh (Seed)
Jalankan perintah berikut untuk membuat file database lokal `data/primadona.db` beserta data 16 kecamatan, 8 FAQ KB, 4 tiket PPID contoh, akun admin dari `.env`, dan **104 faskes KB + 1.456 baris perlengkapan** dari `data/data-faskes-lengkap.xlsx`:
```powershell
npm run seed
```
Perilaku aman impor faskes:
- **`npm run seed:faskes`** (dan pemanggilannya di dalam `npm run seed`) **hanya mengisi tabel `faskes` jika masih kosong**. Jika tabel sudah berisi data, impor otomatis dilewati agar perubahan yang sudah dilakukan admin dan `riwayat_faskes` tidak hilang.
- Jika Anda benar-benar ingin **mengembalikan seluruh data faskes ke kondisi awal dari Excel** (menghapus perubahan admin dan `riwayat_faskes`, tanpa menyentuh admin/PPID/FAQ/pendampingan), jalankan opsi eksplisit berikut lalu ketik `RESET` saat diminta konfirmasi:
```powershell
npm run seed:faskes -- --reset
```

### Langkah 5 — Jalankan Server Pengembangan
```powershell
npm run dev
```
Buka browser lalu kunjungi **`http://localhost:3000`**.

---

## 5. Cara Menjalankan Tes

- **Tes unit otomatis** (logika syarat MOP/MOW + nilai batas, validasi formulir PPID, pembuatan nomor tiket, perhitungan capaian, dan aturan status admin):
  ```powershell
  npm run test:unit
  ```
- **Pemeriksaan tipe TypeScript**:
  ```powershell
  npx tsc --noEmit
  ```

---

## 6. Cara Masuk sebagai Admin

1. Buka **`http://localhost:3000/admin/login`** (atau klik menu **Admin** di header).
2. Masukkan **Username** sesuai nilai `ADMIN_USERNAME` di file `.env` Anda.
3. Masukkan **Kata Sandi** asli yang Anda gunakan saat menjalankan `npm run hash-password` pada Langkah 3.
4. Jika ingin mengganti kata sandi admin, buat hash baru lewat `npm run hash-password -- <kata-sandi-baru>`, perbarui `ADMIN_PASSWORD_HASH` di `.env`, lalu jalankan ulang `npm run seed` dan mulai ulang server dev.

---

## 7. Struktur Folder

```text
├── data/
│   └── data-faskes-lengkap.xlsx    # Dataset sumber 104 faskes KB & 1.456 perlengkapan
├── docs/                           # Dokumentasi proyek (ERD, alur, demo, traceability, checklist)
├── scripts/
│   ├── hash-password.mjs           # Pembuat hash scrypt untuk kata sandi admin
│   ├── seed.mjs                    # Pengisi seluruh data contoh SQLite (termasuk faskes)
│   └── seed-faskes.mjs             # Import idempoten faskes & perlengkapan dari Excel + validasi
├── src/
│   ├── app/
│   │   ├── page.tsx                # Beranda (/)
│   │   ├── pendampingan/           # F1: Dasbor Pendampingan Keluarga (/pendampingan)
│   │   ├── ppid/                   # F2: Formulir PPID (/ppid) & Pelacakan (/ppid/lacak)
│   │   ├── layanan-kb/             # F3: FAQ KB (/layanan-kb) & Cek Syarat (/layanan-kb/cek-syarat)
│   │   ├── faskes/                 # Peta interaktif 104 Faskes KB (/faskes)
│   │   ├── pengaduan/              # Halaman statis panduan pengaduan & kontak (/pengaduan)
│   │   ├── cari/                   # Pencarian global (/cari)
│   │   ├── admin/                  # Panel admin (/admin, /admin/login, /admin/ppid, /admin/pendampingan, /admin/faskes, /admin/kesenjangan, /admin/rekap)
│   │   └── api/                    # Endpoint API publik & API admin terproteksi
│   ├── components/                 # Komponen UI per fitur (layout, pendampingan, ppid, layanan-kb, faskes, admin)
│   ├── lib/                        # Koneksi SQLite, validasi, aturan MOP/MOW, faskes, rate limit, auth, pencarian
│   └── middleware.ts               # Pelindung rute /admin/* dan /api/admin/*
├── tests/
│   └── unit/                       # Tes unit otomatis (Node test runner)
├── .env.example                    # Contoh variabel lingkungan (tanpa rahasia)
└── package.json
```

---

## 8. Batasan Prototipe

- **Data Contoh:** Seluruh angka pendampingan, daftar tiket PPID, dan identitas pemohon di database adalah data simulasi, bukan data kependudukan asli.
- **Autentikasi Sederhana:** Mekanisme login admin (1 akun dari `.env` + cookie HMAC `HttpOnly` + rate limiting di memori) sudah cukup untuk prototipe pembelajaran/capstone, namun **harus diganti atau diperkuat** dengan sistem autentikasi yang lebih matang (seperti RBAC multi-peran, MFA, penyimpanan sesi terpusat, audit log, dan HTTPS penuh) sebelum dipakai di lingkungan produksi nyata.
- **Tidak Terhubung ke Sistem Asli:** Prototipe ini berjalan mandiri secara lokal menggunakan SQLite dan tidak terhubung ke basis data maupun API resmi Disdalduk KB Kota Semarang.
- **Temuan `npm audit` Dependensi Transitif:** Pemeriksaan `npm audit` mencatat kerentanan transitif pada `postcss` (bawaan `next@15`, perbaikan otomatis meminta upgrade breaking ke `next@16`) serta pada `glob`/`uuid` di dalam `exceljs` (dipasang sebagai `devDependencies` dan hanya dijalankan secara lokal saat `npm run seed:faskes`, tidak pernah dijalankan di runtime web). Untuk lingkungan produksi nyata, lakukan pembaruan mayor berkala dan tinjau ulang dependensi.

---

## 9. Penyelesaian Masalah (Troubleshooting)

- **Tampilan halaman tiba-tiba polos (tanpa warna/CSS) atau muncul error cache `.next`:**
  1. Hentikan server dev terlebih dahulu (`Ctrl + C`).
  2. Hapus folder `.next`:
     ```powershell
     Remove-Item -Recurse -Force .next
     ```
  3. Jalankan ulang server:
     ```powershell
     npm run dev
     ```
- **Gagal login ke `/admin/login` padahal `.env` sudah diisi:**
  Pastikan Anda sudah menjalankan `npm run seed` setelah mengubah `.env` agar tabel `admin_users` ikut diperbarui, lalu mulai ulang `npm run dev`.
- **Terkena batas percobaan (HTTP 429) saat menguji pelacakan atau login:**
  Tunggu sesuai hitungan detik pada pesan peringatan, atau mulai ulang `npm run dev` untuk mereset penghitung rate limit di memori lokal.
- **Ingin mengembalikan seluruh data contoh ke kondisi awal:**
  Jalankan ulang `npm run seed`.
