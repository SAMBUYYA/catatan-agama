// Dipasang di akhir setiap berkas catatan. Mengirim SEMUA <catatan-item> di berkas itu ke halaman yang memuatnya.
// Cara ini jalan tanpa server, cukup klik dua kali index.html atau nomor.html.
parent.postMessage({isi: [...document.querySelectorAll('catatan-item')].map(n => n.outerHTML).join('')}, '*');
