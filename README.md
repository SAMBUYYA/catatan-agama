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
