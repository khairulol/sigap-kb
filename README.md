# Primadona+ (Prototipe Portal Disdalduk KB Kota Semarang)

Prototipe web **Primadona+** merupakan proyek capstone pembaruan Portal Disdalduk KB Kota Semarang menggunakan data contoh (bukan sistem resmi dinas).

## Fitur Utama
1. **F1 — Dasbor Pendampingan Keluarga (`/pendampingan`)**: Capaian Tim Pendamping Keluarga (TPK) di 16 kecamatan Kota Semarang untuk 4 kelompok sasaran (*Calon Pengantin, Ibu Hamil, Ibu Pasca Salin, Anak < 2 Tahun*) dengan filter, pengurutan, penanda capaian `< 70%`, penjelasan istilah, dan ekspor CSV.
2. **F2 — Permohonan Informasi Publik / PPID (`/ppid`, `/ppid/lacak`)**: Formulir permohonan tanpa menyimpan NIK, pembuatan nomor tiket otomatis anti-bentrok (`PPID-TAHUN-NNNN`), pelacakan 4 tahap status tanpa menampilkan data pribadi, serta pembatasan percobaan pelacakan (*rate limiting*).
3. **F3 — FAQ Layanan KB & Cek Syarat MOP/MOW (`/layanan-kb`, `/layanan-kb/cek-syarat`)**: Pencarian langsung 8 FAQ layanan KB dan pengecek syarat awal vasektomi (MOP) & tubektomi (MOW).
4. **Pendukung**: Pencarian layanan global di header (combobox keyboard & pembaca layar) + halaman `/cari`, serta Panel Admin ber-login (`/admin`, `/admin/ppid`, `/admin/pendampingan`).

## Cara Menjalankan Secara Lokal

1. Instal dependensi:
   ```bash
   npm install
   ```
2. Salin `.env.example` menjadi `.env`, lalu buat hash kata sandi admin:
   ```bash
   npm run hash-password -- PrimadonaAdmin2026!
   ```
   Isi `.env` dengan:
   - `ADMIN_USERNAME=admin`
   - `ADMIN_PASSWORD_HASH=<hasil-hash-dari-perintah-di-atas>`
   - `ADMIN_SESSION_SECRET=<string-acak-minimal-32-karakter>`
3. Buat ulang database SQLite dan data contoh (termasuk akun admin dari `.env`):
   ```bash
   npm run seed
   ```
4. Jalankan server pengembangan:
   ```bash
   npm run dev
   ```
5. Buka `http://localhost:3000` di browser.

## Cara Masuk Halaman Admin
- Buka **`http://localhost:3000/admin/login`** (atau klik menu **Admin** di header).
- Gunakan akun yang dikonfigurasi pada file `.env` dan di-seed ke tabel `admin_users`:
  - **Username**: nilai `ADMIN_USERNAME` di `.env` (bawaan contoh: `admin`)
  - **Kata Sandi**: kata sandi asli yang digunakan saat membuat `ADMIN_PASSWORD_HASH` (contoh lokal: `PrimadonaAdmin2026!`)
- Kata sandi **tidak ditampilkan** di halaman login dan hanya disimpan sebagai hash `scrypt` di database.
- Sesi admin menggunakan cookie `HttpOnly` dan `SameSite=Lax`, dilengkapi pembatasan percobaan login berulang (*rate limiting*) serta perlindungan ganda lewat `middleware.ts` dan verifikasi sisi server pada setiap rute `/admin/*` dan `/api/admin/*`.

> **Catatan Keamanan Prototipe:** Mekanisme autentikasi ini cukup untuk kebutuhan prototipe pembelajaran/capstone, namun **harus diganti atau diperkuat dengan sistem autentikasi yang lebih matang** (misalnya dukungan MFA, manajemen sesi tersimpan/revokasi token, audit log terpusat, dan HTTPS penuh) sebelum digunakan di lingkungan produksi nyata.
