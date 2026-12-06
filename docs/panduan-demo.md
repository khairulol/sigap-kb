# Panduan Demo 5 Menit — SIGAP KB

Panduan ini disusun untuk presentasi/demo capstone berdurasi **± 5 menit**. Pastikan sebelum mulai, database sudah diisi data contoh (`npm run seed`) dan server lokal sudah berjalan di `http://localhost:3000`.

### Persiapan Sebelum Demo (30 detik sebelum presentasi)
- Pastikan browser sudah terbuka di **`http://localhost:3000`**.
- Siapkan kredensial admin sesuai konfigurasi file `.env` lokal Anda (`ADMIN_USERNAME` dan kata sandi asli yang digunakan saat membuat `ADMIN_PASSWORD_HASH`). **Jangan tampilkan isi `.env` di layar presentasi.**
- Catat nomor tiket contoh hasil seed yang siap dipakai bila perlu:
  - `PPID-2026-0001` (status: **Dikirim**)
  - `PPID-2026-0002` (status: **Diproses**)
  - `PPID-2026-0003` (status: **Diverifikasi**)
  - `PPID-2026-0004` (status: **Diterima**)

---

## Alur Demo (Total 5 Menit)

### Menit 0:00 – 0:50 | Pembukaan & Dasbor Pendampingan Keluarga (`/pendampingan`)
1. Di **Beranda (`/`)**, tunjukkan pita penanda bahwa **SIGAP KB** adalah prototipe usulan hasil magang (data faskes **ASLI**, data lainnya **CONTOH**, belum disahkan resmi) dan ringkasan cepat dari SQLite.
2. Klik **Lihat Dasbor Pendampingan** (`/pendampingan`).
3. Klik 2–3 tombol **Kelompok Sasaran** (*Calon Pengantin, Ibu Hamil, Ibu Pasca Salin, Anak di Bawah 2 Tahun*) untuk menunjukkan 4 kartu ringkasan dan daftar 16 kecamatan yang berubah langsung.
4. Tunjukkan kecamatan dengan capaian **< 70%** (mis. *Genuk, Gayamsari, Semarang Utara*): batang berwarna kuning **disertai ikon peringatan dan label teks "Di bawah 70%"** (aksesibel, tidak hanya mengandalkan warna).
5. Coba ganti urutan ke **Capaian Tertinggi** lalu klik **Unduh CSV** untuk membuktikan ekspor CSV mengikuti kelompok sasaran yang sedang aktif. Gulir sebentar ke bawah untuk memperlihatkan **Penjelasan Istilah** dan **Periode Data**.

### Menit 0:50 – 1:50 | Ajukan Permohonan PPID (`/ppid`)
1. Buka menu **PPID** (`/ppid`).
2. Tunjukkan catatan privasi tepat di bawah kolom **NIK (16 Digit Angka)**: NIK hanya divalidasi format 16 angkanya dan **tidak disimpan** di database, log, maupun respons.
3. Isi formulir dengan data contoh singkat (mis. NIK `3374010101990001`, email `warga.demo@contoh.id`, pilih cara memperoleh/salinan/pengiriman), lalu klik **Kirim Permohonan PPID**.
4. Pada halaman konfirmasi:
   - Tunjukkan nomor tiket unik baru yang terbentuk (mis. **`PPID-2026-0005`**).
   - Klik **Salin Nomor Tiket**.
   - Tegaskan bahwa ringkasan konfirmasi **tidak menampilkan data pribadi pemohon**.

### Menit 1:50 – 2:25 | Lacak Tiket Sebelum Diubah Admin (`/ppid/lacak`)
1. Klik **Lacak Status Tiket Ini** (atau buka `/ppid/lacak` lalu tempel nomor tiket baru **`PPID-2026-0005`**).
2. Tunjukkan garis waktu 4 tahap: tahap **1. Diterima** berstatus **"Sedang Berjalan"** lengkap dengan tanggal dan catatan, serta **tidak ada nama, email, HP, alamat, maupun NIK** yang tampil.
3. *(Opsional, 10 detik)* Lacak singkat **`PPID-2026-0001`** untuk menunjukkan tampilan tiket yang sudah mencapai tahap akhir (**Dikirim**).

### Menit 2:25 – 3:35 | Login Admin & Perbarui Status Tiket (`/admin/login` → `/admin/ppid`)
1. Klik menu **Admin** di header → tunjukkan sistem otomatis mengarahkan ke **`/admin/login`** (rute dan API admin terkunci bagi pengguna belum login).
2. Masuk menggunakan username (`ADMIN_USERNAME`) dan kata sandi sesuai file `.env` Anda.
3. Di **Ringkasan Panel Admin (`/admin`)**, tunjukkan jumlah permohonan per tahap status, lalu klik **Kelola Permohonan PPID** (`/admin/ppid`).
4. Pilih tiket **`PPID-2026-0005`** (atau `PPID-2026-0004`):
   - Tunjukkan bahwa data kontak contoh pemohon hanya tampil di halaman admin ini.
   - Isi catatan opsional (mis. *"Berkas permohonan telah diverifikasi petugas."*), lalu klik **Lanjut ke Tahap: Diverifikasi**.
   - Sebutkan bahwa sistem mencegah lompat tahap, mewajibkan konfirmasi bila mundur, dan otomatis mencatat **Pesan Notifikasi Simulasi** (tujuan disamarkan, berlabel *"SIMULASI - tidak benar-benar terkirim"*, hanya tampil di admin).
5. *(Opsional, 20 detik)* Klik tab **Faskes** (`/admin/faskes`) untuk menunjukkan daftar faskes (tambah/ubah/nonaktifkan), tab **Kesenjangan** (`/admin/kesenjangan`) untuk analisis per kecamatan, dan tab **Rekap** (`/admin/rekap`) untuk rekap PPID per status/bulan serta tombol **Unduh CSV** PPID (tanpa kolom data pribadi terstruktur) dan CSV Faskes KB.

### Menit 3:35 – 4:05 | Lacak Ulang Tiket di Halaman Warga (`/ppid/lacak`)
1. Buka kembali **`/ppid/lacak`** dan lacak tiket **`PPID-2026-0005`** (yang baru saja diubah).
2. Tunjukkan bahwa status langsung berubah menjadi **Diverifikasi** lengkap dengan catatan & waktu baru, tetap **tanpa membocorkan data pribadi pemohon**.

### Menit 4:05 – 5:00 | FAQ Layanan KB, Cek Syarat MOP/MOW, & Peta Faskes KB (`/layanan-kb`, `/layanan-kb/cek-syarat`, `/faskes`)
1. Buka menu **Layanan KB** (`/layanan-kb`), ketik kata kunci seperti **`gratis`** atau **`Panah Asmara`** di kotak pencarian untuk menunjukkan penyaringan langsung pada akordeon FAQ (dan tautan ke `/faskes` di jawaban Panah Asmara).
2. Klik **Mulai Cek Syarat MOP/MOW** (`/layanan-kb/cek-syarat`):
   - Uji **Vasektomi (MOP)** dengan usia `30`, anak `2`, anak terkecil `2`, domisili `Ya` → hasil **"Memenuhi syarat awal"** (4 syarat terpenuhi) lalu klik tombol **"Cari faskes yang melayani vasektomi"** untuk langsung membuka `/faskes?layanan=vasektomi` (19 faskes).
   - Klik salah satu penanda peta atau item di daftar untuk menampilkan kartu detail faskes, daftar 14 perlengkapan, dan tombol **Petunjuk arah** Google Maps.
3. *(Penutup 15 detik)* Ketik `faskes` atau `Genuk` di kotak **Pencarian Global** di header dan tekan **Mode Gelap** (ikon bulan/matahari) untuk menutup demo dengan menunjukkan aksesibilitas & kemudahan navigasi.
