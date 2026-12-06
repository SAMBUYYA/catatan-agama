// Logika Buku Catatan: memuat catatan, urutan, daftar judul, sumber, webview.
(async function(){
  const $=id=>document.getElementById(id);
  const isi=$('isi'), popJ=$('popupJudul'), popS=$('popupSumber'), btnJ=$('btnJudul'), btnS=$('btnSumber');
  const IKON='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.7-1.7"/></svg>';

  // 1. Gabungkan catatan ke halaman utama
  // Muat pengaturan.html dan semua berkas catatan (js/muat.js), tanpa server.
  const {peng,hasil,halaman,ini}=await muatBuku();

  // 0. Popup Halaman (kiri bawah). Dipasang lebih dulu supaya tetap bisa dipakai walau halaman ini kosong.
  const popH=$('popupHalaman');
  pasangPopupHalaman(halaman,()=>{popJ.classList.remove('buka');popS.classList.remove('buka')});

  hasil.forEach(h=>{if(!h)return;const t=document.createElement('template');t.innerHTML=h;isi.appendChild(t.content)});
  if(!isi.children.length){
    isi.innerHTML='<catatan-item><judul-catatan>Belum ada catatan yang termuat</judul-catatan><paragraf-catatan>Periksa pengaturan.html (apakah halaman ini terdaftar di <halaman-buku> dan berkas catatannya ada), dan pastikan setiap berkas catatan berakhir dengan baris script kirim.js.</paragraf-catatan></catatan-item>';
    return;
  }
  // Urutkan catatan: nilai kategori, lalu nilai catatan (angka kecil dulu, boleh desimal)
  const num=v=>{const x=parseFloat(String(v==null?'':v).replace(',','.'));return isNaN(x)?Infinity:x};
  const kat={}; peng.querySelectorAll('kategori-catatan').forEach(k=>kat[k.textContent.trim()]=num(k.getAttribute('nilai')));
  const kn=n=>n.getAttribute('kategori')||'Lainnya';
  const nilaiKat=k=>(k in kat)?kat[k]:Infinity;
  [...isi.querySelectorAll('catatan-item')].map((n,i)=>({n,i})).sort((a,b)=>{
    const ka=kn(a.n),kb=kn(b.n);
    return (nilaiKat(ka)-nilaiKat(kb))||ka.localeCompare(kb)||(num(a.n.getAttribute('nilai'))-num(b.n.getAttribute('nilai')))||(a.i-b.i);
  }).forEach(o=>isi.appendChild(o.n));
  const items=[...isi.querySelectorAll('catatan-item')];
  const judulDari=n=>n.querySelector('judul-catatan').textContent;
  const sumberDari=n=>[...n.querySelectorAll('sumber-catatan')].map(s=>{const k=s.closest('kelompok-sumber');return {t:s.textContent,h:s.getAttribute('href'),g:k?((k.getAttribute('nama')||'').split('|').map(z=>z.replace(/\s+/g,' ').trim()).filter(Boolean).join('\n')||'Lainnya'):null}});

  // 2. Daftar judul
  let kPrev=null;
  popJ.innerHTML=items.map(n=>{const k=kn(n);const h=k!==kPrev?`<div class="kepala-kat">${k}</div>`:'';kPrev=k;return h+`<a href="#${n.id}" data-id="${n.id}">${judulDari(n)}</a>`}).join('');

  // 3. Sumber catatan aktif (popup di kanan tombol judul)
  function tampilSumber(n){
    const src=sumberDari(n);
    const adaKel=src.some(x=>x.g); let gPrev=null; // judul kelompok muncul saat kelompok berganti, urutan sesuai penulisan
    btnS.innerHTML=IKON+'Sumber ('+src.length+')';
    popS.innerHTML='<div class="kepala">Sumber · '+judulDari(n)+'</div>'+
      (src.length?src.map(x=>{const g=x.g||(adaKel?'Lainnya':null);const h=(g&&g!==gPrev)?`<div class="kepala-kat">${g}</div>`:'';gPrev=g;return h+`<button type="button" data-href="${x.h}"${x.h===urlAktif?' class="aktif"':''}>${x.t}<small>${new URL(x.h).hostname}</small></button>`}).join(''):'<span class="kosong">Tidak ada sumber.</span>');
  }

  // 4. Status aktif (scroll maupun klik)
  let aktif=null, kunci=0;
  function setAktif(id){
    if(id===aktif)return; aktif=id;
    popJ.querySelectorAll('a').forEach(a=>{a.classList.toggle('aktif',a.dataset.id===id);a.style.removeProperty('--p')});
    items.forEach(i=>{i.classList.toggle('aktif',i.id===id);i.style.removeProperty('--p')});
    const n=items.find(i=>i.id===id); btnJ.textContent='☰ '+judulDari(n); tampilSumber(n);
  }
  function cekScroll(){
    if(Date.now()<kunci)return;
    let id=items[0].id;
    for(const n of items){if(n.getBoundingClientRect().top<=innerHeight*.35)id=n.id}
    if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)id=items[items.length-1].id;
    setAktif(id);
  }
  function progres(){
    const n=items.find(i=>i.id===aktif); if(!n)return;
    const r=n.getBoundingClientRect();
    let p=Math.max(0,Math.min(1,(innerHeight*.35-r.top)/r.height));
    if(innerHeight+scrollY>=document.documentElement.scrollHeight-4&&n===items[items.length-1])p=1;
    n.style.setProperty('--p',(p*100)+'%');
    const a=popJ.querySelector('a.aktif'); if(a)a.style.setProperty('--p',(p*100)+'%');
  }
  let tick=false;
  addEventListener('scroll',()=>{if(tick)return;tick=true;requestAnimationFrame(()=>{tick=false;cekScroll();progres()})},{passive:true});

  popJ.addEventListener('click',e=>{
    const a=e.target.closest('a'); if(!a)return; e.preventDefault();
    tutup(); setAktif(a.dataset.id); kunci=Date.now()+900;
    $(a.dataset.id).scrollIntoView({behavior:'smooth',block:'start'});
    setTimeout(()=>{cekScroll();progres()},950); popJ.classList.remove('buka');
  });
  popS.addEventListener('click',e=>{
    const a=e.target.closest('button[data-href]'); if(!a)return; e.preventDefault(); e.stopPropagation();
    bukaWebview(a.dataset.href);
  });
  btnJ.onclick=e=>{e.stopPropagation();popS.classList.remove('buka');popH.classList.remove('buka');popJ.classList.toggle('buka');const a=popJ.querySelector('a.aktif');if(a&&popJ.classList.contains('buka'))a.scrollIntoView({block:'nearest'})};
  btnS.onclick=e=>{e.stopPropagation();popJ.classList.remove('buka');popH.classList.remove('buka');popS.classList.toggle('buka')};
  document.addEventListener('click',e=>{if(!e.target.closest('.fab')){popJ.classList.remove('buka');popS.classList.remove('buka')}});
  cekScroll();

  progres();
  // 5. Webview dengan margin; klik area luar untuk menutup
  const wv=$('webview'), fr=$('wvFrame');
  var urlAktif=null;
  function tandai(){popS.querySelectorAll('button[data-href]').forEach(b=>b.classList.toggle('aktif',b.dataset.href===urlAktif))}
  function bukaWebview(u){
    urlAktif=u; tandai();
    fr.src=u; $('wvUrl').textContent=u; $('wvTab').href=u;
    wv.classList.add('buka'); document.body.style.overflow='hidden';
  }
  function tutup(){urlAktif=null;tandai();wv.classList.remove('buka');fr.src='about:blank';document.body.style.overflow=''}
  $('wvTutup').onclick=tutup;
  wv.addEventListener('click',e=>{if(e.target===wv)tutup()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')tutup()});

  // Dibuka dari halaman Nomor: index.html#id-catatan
  if(location.hash.length>1){
    const t=document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if(t){setAktif(t.id);kunci=Date.now()+500;t.scrollIntoView({behavior:'instant',block:'start'});setTimeout(()=>{cekScroll();progres()},600)}
  }

  ingatScroll();
})();
