# Buku Catatan

## Struktur
- `index.html`: kerangka halaman (jarang diubah)
- `css/style.css`: semua tampilan
- `js/app.js`: logika (memuat catatan, urutan, daftar judul, sumber, webview)
- `pengaturan.html`: daftar kategori, daftar berkas catatan, dan pola nomor sumber
- `nomor.html`: halaman khusus nomor sumber yang sudah dipakai dan yang bolong
- `js/muat.js`, `js/nomor.js`: pemuat bersama dan logika halaman nomor
- `js/kirim.js`: dipasang di akhir setiap berkas catatan
- `catatan/`: satu berkas = satu catatan. Contoh lengkap: `00-contoh-lengkap.html`; kerangka kosong: `_kosong.html`

## Banyak halaman index
- Pengaturan tetap satu: `pengaturan.html`. Salin `index.html` menjadi `index-NAMA.html` (tanpa pengaturan lain).
- Di `pengaturan.html`, kelompokkan catatannya: `<halaman-buku berkas="index-NAMA.html" judul="..." kategori="...">` berisi `<berkas-catatan>` milik halaman itu. `<berkas-catatan>` di luar `<halaman-buku>` tampil di `index.html`.
- Contoh siap pakai: `index-contoh.html` (di folder yang sama dengan `index.html`) dan `catatan/05-contoh-halaman-kedua.html`, sudah didaftarkan di `pengaturan.html`. Hapus ketiganya (dan blok `<halaman-buku>`-nya) kalau tidak dipakai.
- Popup "Halaman" (ikon kotak-kotak, kiri bawah) hanya judul dan kategori, muncul bila ada lebih dari satu halaman. `nomor.html` menggabungkan catatan semua halaman.
- Halaman jenis lain tanpa catatan (mis. `nomor.html`) didaftarkan sebagai blok `<halaman-buku>` kosong, dan ikut tampil di popup yang sama. Tombol popup ada di kiri bawah, baik di `index.html` maupun `nomor.html`.

## Menjalankan
Cukup klik dua kali `index.html`. Tidak perlu server atau framework. Catatan dimuat lewat iframe tersembunyi dan `js/kirim.js`.

## Menambah catatan
1. Salin `catatan/_kosong.html`, beri nama baru, isi.
2. Tambahkan `<berkas-catatan>namaberkas.html</berkas-catatan>` di `pengaturan.html`. Kategori baru juga didaftarkan di sana.
   Pastikan berkas catatan berakhir dengan `<script src="../js/kirim.js"></script>`.
3. Urutan ditentukan atribut `kategori` dan `nilai` (kecil = atas, boleh desimal), bukan urutan berkas.

## Tag
`catatan-item`, `judul-catatan`, `tanggal-catatan`, `subjudul-catatan`, `paragraf-catatan`, `paragraf-arab`, `teks-arab`, `tabel-catatan`, `baris-tabel`, `sel-judul`, `sel-isi`, `sumber-catatan`, `kelompok-sumber` (opsional, untuk mengelompokkan sumber).

## Halaman Nomor (nomor.html)
Buka `nomor.html` (ada tautan kembali ke `index.html`). Polanya Anda tentukan di `pengaturan.html`:
`<pola-sumber nama="..." pola="https://www.namaweb.com/aa/{judul}/{nomor}" dari="1" sampai="300">`
`{nomor}` wajib, bagian lain dalam kurung kurawal cocok dengan apa saja. Boleh lebih dari satu pola.
Mengetuk nomor yang sudah ada membuka webview sumber. Tombol "Buka catatan" menuju catatan yang memakai nomor itu (tab baru); jika lebih dari satu catatan, muncul menu pilihan.
