// Pemuat bersama untuk semua halaman index, dan nomor.html.
// Tanpa server: tiap berkas dimuat lewat iframe tersembunyi yang mengirim isinya lewat postMessage.
// Pengaturan hanya SATU berkas: pengaturan.html. Catatan dikelompokkan per halaman di dalamnya:
//   <halaman-buku berkas="index-sains.html" judul="Sains" kategori="Tema">
//     <berkas-catatan>01-xxx.html</berkas-catatan>
//   </halaman-buku>
// <berkas-catatan> di luar <halaman-buku> milik index.html.
(function(){
  const ambil = (url, tunggu = 5000) => new Promise(selesai => {
    const fr = document.createElement('iframe'); fr.hidden = true; fr.src = url;
    const akhir = d => { removeEventListener('message', terima); clearTimeout(t); fr.remove(); selesai(d); };
    const terima = e => { if (e.source === fr.contentWindow && e.data && typeof e.data.isi === 'string') akhir(e.data.isi); };
    const t = setTimeout(() => akhir(null), tunggu); // berkas yang tidak terkirim dilewati
    addEventListener('message', terima); document.body.appendChild(fr);
  });
  const parse = h => { const d = document.createElement('div'); d.innerHTML = h || ''; return d; };
  const berkasIni = () => decodeURIComponent(location.pathname.split('/').pop() || '') || 'index.html';
  const sama = (a, b) => a.toLowerCase() === b.toLowerCase();
  const pemilikDari = b => { const h = b.closest('halaman-buku'); return h ? (h.getAttribute('berkas') || '').trim() : 'index.html'; };

  const halamanDari = peng => {
    const l = [...peng.querySelectorAll('halaman-buku')].map(e => {
      const berkas = (e.getAttribute('berkas') || '').trim();
      return { berkas, judul: (e.getAttribute('judul') || '').trim() || berkas, kategori: (e.getAttribute('kategori') || 'Lainnya').trim() };
    }).filter(x => x.berkas);
    if (!l.some(x => sama(x.berkas, 'index.html'))) l.unshift({ berkas: 'index.html', judul: 'Index', kategori: 'Utama' });
    return l;
  };

  // Halaman index: hanya catatan milik halaman ini.
  window.muatBuku = function(){
    const ini = berkasIni();
    return ambil('pengaturan.html').then(async ph => {
      const peng = parse(ph);
      const berkas = [...peng.querySelectorAll('berkas-catatan')].filter(b => sama(pemilikDari(b), ini)).map(b => b.textContent.trim()).filter(Boolean);
      const hasil = await Promise.all(berkas.map(f => ambil('catatan/' + f)));
      return { peng, hasil, halaman: halamanDari(peng), ini };
    });
  };

  // nomor.html: semua catatan dari semua halaman; tiap catatan ditandai data-halaman.
  window.muatSemuaBuku = function(){
    return ambil('pengaturan.html').then(async ph => {
      const peng = parse(ph);
      const daftar = [], ada = new Set();
      peng.querySelectorAll('berkas-catatan').forEach(b => { const f = b.textContent.trim(); if (f && !ada.has(f)) { ada.add(f); daftar.push([f, pemilikDari(b)]); } });
      const hasil = await Promise.all(daftar.map(([f]) => ambil('catatan/' + f)));
      const items = [];
      daftar.forEach(([, hb], i) => { if (hasil[i]) parse(hasil[i]).querySelectorAll('catatan-item').forEach(it => { it.dataset.halaman = hb; items.push(it); }); });
      return { pola: [...peng.querySelectorAll('pola-sumber')], items, halaman: halamanDari(peng) };
    });
  };

  // Popup "Halaman" di kiri bawah (index dan nomor): semua halaman terdaftar di <halaman-buku>, juga yang tanpa catatan (mis. Nomor).
  // Hanya judul dan kategori. Muncul bila ada lebih dari satu halaman.
  const IKON_HAL = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>';
  window.pasangPopupHalaman = function(halaman, tutupLain){
    const pop = document.getElementById('popupHalaman'), btn = document.getElementById('btnHalaman'), fab = document.getElementById('fab');
    if (!pop || !btn || halaman.length < 2) return;
    const ini = berkasIni(), esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const g = []; halaman.forEach(h => { let x = g.find(y => y.k === h.kategori); if (!x) g.push(x = { k: h.kategori, l: [] }); x.l.push(h); });
    pop.innerHTML = '<div class="kepala">Halaman</div>' + g.map(x => `<div class="kepala-kat">${esc(x.k)}</div>` +
      x.l.map(h => `<button type="button" data-berkas="${esc(h.berkas)}"${sama(h.berkas, ini) ? ' class="aktif"' : ''}>${esc(h.judul)}</button>`).join('')).join('');
    btn.innerHTML = IKON_HAL; btn.hidden = false; fab.classList.add('ada-halaman');
    btn.onclick = e => { e.stopPropagation(); if (tutupLain) tutupLain(); pop.classList.toggle('buka'); };
    pop.addEventListener('click', e => {
      const b = e.target.closest('button[data-berkas]'); if (!b) return; e.stopPropagation();
      if (b.classList.contains('aktif')) pop.classList.remove('buka'); else location.href = b.dataset.berkas;
    });
    document.addEventListener('click', e => { if (!e.target.closest('.fab')) pop.classList.remove('buka'); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') pop.classList.remove('buka'); });
  };

  // Ingat posisi scroll tiap halaman (localStorage, per nama berkas). Dipanggil SETELAH isi halaman selesai dirender.
  // Halaman yang belum pernah dibuka mulai dari atas; kalau dibuka dengan #id-catatan, #id itulah yang dipakai.
  window.ingatScroll = function(){
    const kunci = 'scroll:' + berkasIni();
    const baca = () => { try { return localStorage.getItem(kunci); } catch (e) { return null; } };
    const simpan = () => { try { localStorage.setItem(kunci, String(Math.round(scrollY))); } catch (e) {} };
    const y = parseFloat(baca());
    if (!location.hash && isFinite(y) && y > 0) scrollTo({ top: y, behavior: 'instant' }); // 'instant' agar tidak meluncur pelan
    let tunda = null;
    addEventListener('scroll', () => { clearTimeout(tunda); tunda = setTimeout(simpan, 200); }, { passive: true });
    addEventListener('pagehide', simpan);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') simpan(); });
  };
})();
