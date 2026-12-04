// Pemuat bersama untuk index.html dan nomor.html.
// Tanpa server: tiap berkas dimuat lewat iframe tersembunyi yang mengirim isinya lewat postMessage.
window.muatBuku = function(){
  const ambil = (url, tunggu = 5000) => new Promise(selesai => {
    const fr = document.createElement('iframe'); fr.hidden = true; fr.src = url;
    const akhir = d => { removeEventListener('message', terima); clearTimeout(t); fr.remove(); selesai(d); };
    const terima = e => { if (e.source === fr.contentWindow && e.data && typeof e.data.isi === 'string') akhir(e.data.isi); };
    const t = setTimeout(() => akhir(null), tunggu); // berkas yang tidak terkirim dilewati
    addEventListener('message', terima); document.body.appendChild(fr);
  });
  return ambil('pengaturan.html').then(async ph => {
    const peng = document.createElement('div'); peng.innerHTML = ph || '';
    const berkas = [...peng.querySelectorAll('berkas-catatan')].map(b => b.textContent.trim()).filter(Boolean);
    const hasil = await Promise.all(berkas.map(f => ambil('catatan/' + f)));
    const wadah = document.createElement('div'); wadah.innerHTML = hasil.filter(Boolean).join('');
    return { peng, hasil, items: [...wadah.querySelectorAll('catatan-item')] };
  });
};
