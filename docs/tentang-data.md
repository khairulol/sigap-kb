# Tentang Data — SIGAP KB

**Status Sistem:** Prototipe usulan hasil magang di Disdalduk KB Kota Semarang. Bukan sistem resmi dan belum disahkan oleh dinas.

Dokumen ini merangkum status setiap kumpulan data yang digunakan di dalam **SIGAP KB** (*Sistem Informasi Geografis dan Pelayanan KB*), tanggal data, serta keterbatasannya.

## Ringkasan Kumpulan Data

| Nama | Isi | Status | Tanggal Data | Keterbatasan |
| :--- | :--- | :--- | :--- | :--- |
| **Fasilitas Kesehatan (Faskes) KB & Perlengkapan Alat** | 104 fasilitas kesehatan KB di 16 kecamatan (nama, alamat, kecamatan, kelurahan, jenis, kepemilikan, koordinat) beserta catatan 14 jenis perlengkapan alat KB (termasuk alat layanan Vasektomi, Tubektomi, IUD, dan Implan). | **Asli** | 3 November 2026 | Hanya menggambarkan catatan ketersediaan alat pada tanggal pendataan, bukan jaminan layanan atau jadwal praktik aktif. Tetap perlu konfirmasi langsung ke faskes atau lapangan. |
| **Pendampingan Keluarga (TPK)** | Jumlah sasaran, jumlah didampingi, dan persentase capaian untuk 4 kelompok sasaran (*Calon Pengantin, Ibu Hamil, Ibu Pasca Salin, Anak di Bawah 2 Tahun*) pada 16 kecamatan. | **Contoh** | Oktober 2026 | Data simulasi untuk memperagakan dasbor, pengurutan, penanda di bawah 70%, ekspor CSV, dan tampilan analisis kesenjangan admin. Bukan angka capaian lapangan sebenarnya. |
| **Permohonan & Riwayat PPID** | 4 tiket permohonan contoh beserta kategori pemohon, rincian permintaan, status 4 tahap (*Diterima, Diverifikasi, Diproses, Dikirim*), riwayat perubahan status, dan catatan pesan notifikasi simulasi. | **Contoh** | Oktober 2026 | Seluruh identitas pemohon adalah data fiktif untuk pengujian. Pesan notifikasi bersifat simulasi dan tidak benar-benar dikirim. NIK hanya diperiksa format 16 digit dan tidak pernah disimpan. |
| **FAQ Layanan KB & Aturan Cek Syarat MOP/MOW** | 8 pertanyaan dan jawaban umum layanan KB serta aturan pengecekan awal kelayakan Vasektomi (MOP) dan Tubektomi (MOW). | **Contoh** | Oktober 2026 | Bersifat panduan informasi awal yang disederhanakan. Keputusan kelayakan medis dan administratif tetap bergantung pada pemeriksaan langsung petugas kesehatan. |
| **Akun Pengelola (Admin)** | 1 akun admin lokal yang diinisialisasi melalui konfigurasi lingkungan untuk mengakses panel `/admin`. | **Contoh** | Saat inisialisasi lokal | Ditujukan khusus untuk pengujian lokal prototipe dan tidak terhubung dengan sistem akun dinas. |

## Catatan Penggunaan

- Antarmuka publik sengaja tidak menampilkan banner atau badge status data agar alur layanan warga tetap ringkas dan fokus.
- Catatan khusus yang bersifat fungsional tetap dipertahankan pada antarmuka:
  1. Keterangan bahwa **NIK tidak disimpan** pada kolom NIK di formulir `/ppid`.
  2. Catatan pada halaman admin `/admin/kesenjangan` dan berkas CSV ekspornya mengenai sifat data alat serta capaian pendampingan.
  3. Penanda **SIMULASI** pada daftar pesan notifikasi di halaman detail `/admin/ppid`.
