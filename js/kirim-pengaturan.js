// Dipasang di akhir pengaturan.html. Mengirim isi pengaturan ke halaman yang memuatnya.
parent.postMessage({isi: document.body.innerHTML}, '*');
