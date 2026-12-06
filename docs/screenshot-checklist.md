# Checklist Tangkapan Layar (Screenshot) untuk Laporan Capstone

Gunakan daftar berikut untuk mengambil tangkapan layar yang rapi dan lengkap untuk laporan serta slide presentasi **SIGAP KB** (*Sistem Informasi Geografis dan Pelayanan KB*).

| No | Nama Tangkapan Layar | URL | Kondisi / Yang Harus Terlihat |
| :---: | :--- | :--- | :--- |
| 1 | **Beranda — Mode Terang (Desktop)** | `http://localhost:3000/` | Pita prototipe data contoh, 4 kartu ringkasan pendampingan, dan 3 kartu layanan utama. |
| 2 | **Beranda — Mode Gelap (Desktop)** | `http://localhost:3000/` | Klik tombol ikon bulan di kanan atas untuk menunjukkan dukungan mode gelap dan kontras teks yang jelas. |
| 3 | **Dasbor Pendampingan — Penanda `< 70%`** | `http://localhost:3000/pendampingan?kelompok=catin&urut=terendah` | 4 tombol kelompok sasaran, 4 kartu ringkasan, tombol **Unduh CSV**, dan daftar kecamatan dengan batang kuning + label **"Di bawah 70%"**. |
| 4 | **Dasbor Pendampingan — Glosarium & Periode** | `http://localhost:3000/pendampingan` (gulir ke bawah) | Bagian **Penjelasan Istilah** (*Sasaran, Didampingi, Capaian*) dan **Periode Data**. |
| 5 | **Formulir PPID & Catatan Privasi NIK** | `http://localhost:3000/ppid` | Kolom formulir lengkap beserta catatan **Privasi NIK** di bawah kolom NIK 16 digit. |
| 6 | **Validasi Error Formulir PPID** | `http://localhost:3000/ppid` | Klik **Kirim Permohonan PPID** saat ada kolom kosong/NIK salah untuk memperlihatkan ringkasan error yang jelas. |
| 7 | **Konfirmasi Nomor Tiket PPID** | `http://localhost:3000/ppid` (setelah kirim berhasil) | Nomor tiket unik (`PPID-2026-NNNN`), tombol **Salin Nomor Tiket**, dan ringkasan **tanpa data pribadi**. |
| 8 | **Pelacakan Tiket PPID — Garis Waktu** | `http://localhost:3000/ppid/lacak?tiket=PPID-2026-0002` | Garis waktu 4 tahap (*Diterima, Diverifikasi, Diproses, Dikirim*), penanda teks/ikon tahap aktif **"Sedang Berjalan"**, tanpa data pribadi pemohon. |
| 9 | **FAQ Layanan KB & Pencarian Langsung** | `http://localhost:3000/layanan-kb` | Ketik kata kunci (mis. `gratis` atau `Panah Asmara`), satu akordeon terbuka, dan kartu aksi **Cek Syarat MOP/MOW** terlihat di samping. |
| 10 | **Cek Syarat MOP — Memenuhi Syarat Awal** | `http://localhost:3000/layanan-kb/cek-syarat` | Pilih **Vasektomi (MOP)**, isi usia `30`, anak `2`, anak terkecil `2`, domisili `Ya` → tampil status **"Memenuhi syarat awal"** + 4 syarat bertanda **Terpenuhi** + catatan skrining petugas. |
| 11 | **Cek Syarat MOP — Belum Memenuhi Syarat Awal** | `http://localhost:3000/layanan-kb/cek-syarat` | Ubah usia ke `29` (atau domisili `Tidak`) → tampil status **"Belum memenuhi syarat awal"** + rincian alasan syarat yang **Tidak terpenuhi**. |
| 12 | **Cek Syarat MOW (Tubektomi)** | `http://localhost:3000/layanan-kb/cek-syarat` | Pilih **Tubektomi (MOW)** → perlihatkan bahwa kolom *Usia Anak Terkecil* otomatis disembunyikan dan hasil hanya mengevaluasi 2 syarat. |
| 13 | **Pencarian Global — Dropdown Header & `/cari`** | `http://localhost:3000/cari?q=vasektomi` | Hasil pencarian lintas layanan, FAQ KB, dan/atau kecamatan (opsional: tangkap juga dropdown combobox di header). |
| 14 | **Login Admin** | `http://localhost:3000/admin/login` | Formulir login bersih tanpa petunjuk kata sandi di layar. |
| 15 | **Ringkasan Admin** | `http://localhost:3000/admin` | Jumlah permohonan PPID per status (*Diterima, Diverifikasi, Diproses, Dikirim*) dan tombol **Keluar**. |
| 16 | **Admin Kelola PPID** | `http://localhost:3000/admin/ppid` | Daftar tiket, detail pemohon contoh (khusus admin), tombol **Lanjut ke Tahap Berikutnya**, dan riwayat status. |
| 17 | **Admin Data Pendampingan** | `http://localhost:3000/admin/pendampingan` | Tabel edit angka **Sasaran** dan **Didampingi** per kecamatan dengan persentase capaian. |
| 18 | **Tampilan Ponsel (Lebar 360px)** | `http://localhost:3000/pendampingan` & `/ppid/lacak` | Buka DevTools → *Toggle Device Toolbar* → atur lebar `360px` untuk membuktikan tata letak rapi tanpa gulir horizontal. |
