# Primadona+ (Prototipe Portal Disdalduk KB Kota Semarang)

Prototipe aplikasi web proyek capstone sebagai pembaruan Portal Disdalduk KB Kota Semarang menggunakan **data contoh/simulasi** (bukan sistem resmi dinas).

## Menjalankan Aplikasi Secara Lokal

1. Pasang dependensi:
   ```bash
   npm install
   ```
2. Siapkan file `.env` (salin dari `.env.example`):
   ```bash
   npm run hash-password -- PrimadonaAdmin2026!
   ```
   Tempel hasil hash ke `ADMIN_PASSWORD_HASH` di `.env`, lalu isi `ADMIN_SESSION_SECRET` dengan string acak minimal 32 karakter.
3. Buat ulang database SQLite dengan data contoh:
   ```bash
   npm run seed
   ```
4. Jalankan server pengembangan:
   ```bash
   npm run dev
   ```
   Buka `http://localhost:3000` di browser.

## Akses Admin (Tahap 5)

- Kata sandi admin tidak ditampilkan di halaman login.
- Kata sandi demo bawaan untuk `.env` lokal adalah `PrimadonaAdmin2026!` (disimpan dalam bentuk hash `scrypt` di `.env`).

*(Dokumentasi lengkap termasuk ERD Mermaid, panduan demo 5 menit, dan tabel kasus uji akan dilengkapi pada Tahap 7.)*
