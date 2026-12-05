// nomor.html: mencocokkan alamat sumber dengan pola yang Anda tentukan di pengaturan.html (<pola-sumber>),
// lalu menampilkan nomor yang sudah ada dan yang bolong.
(function(){
  const isi=document.getElementById('nomorIsi');
  let konfig=[];
  const h=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  // http/https, "www.", tanda tanya/#, dan garis miring di akhir diabaikan
  const norm=u=>u.trim().replace(/^https?:\/\//i,'').replace(/^www\./i,'').replace(/[?#].*$/,'').replace(/\/+$/,'');
  const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  // {nomor} = angka (wajib). {apa saja lain} = satu bagian alamat bebas (judul, nama, dst.)
  function regexDari(p){
    const r=esc(norm(p)).replace(/\\\{nomor\\\}/,'(\\d+)').replace(/\\\{[^\\]*\\\}/g,'[^/]+');
    return new RegExp('^'+r+'(?:/.*)?$','i'); // akhiran seperti /penjelasan tetap dihitung
  }
  function rentang(a){ // [1,2,3,5] -> "1–3, 5"
    const out=[]; let s=null,p=null;
    for(const n of a){
      if(s===null){s=p=n}else if(n===p+1){p=n}else{out.push(s===p?''+s:s+'–'+p);s=p=n}
    }
    if(s!==null)out.push(s===p?''+s:s+'–'+p);
    return out.join(', ');
  }
  function kartu(k,ki){
    const total=k.sampai||Math.max(0,...k.ada.keys());
    const nomor=[...k.ada.keys()].sort((a,b)=>a-b);
    const kosong=[]; for(let n=k.dari;n<=total;n++)if(!k.ada.has(n))kosong.push(n);
    const jml=Math.max(0,total-k.dari+1), pct=jml?nomor.length/jml*100:0;
    const maxAda=nomor.length?nomor[nomor.length-1]:null; // blok tempat nomor terakhir berada dibuka dulu
    const bukaDi=(s,e)=>maxAda!==null&&maxAda>=s&&maxAda<=e;
    const ringkasBlok=(cls,label,c,jml)=>`<span>${label}</span><i class="bar"><b style="width:${jml?c/jml*100:0}%"></b></i><em>${c}/${jml}</em>`;
    const hitung=(s,e)=>{let c=0;for(let n=s;n<=e;n++)if(k.ada.has(n))c++;return c};
    // satu blok = 100 nomor (bisa dibuka/ditutup)
    function blok100(s,e){
      let sel='';
      for(let n=s;n<=e;n++){
        const l=k.ada.get(n);
        if(l)sel+=`<button type="button" class="sel-ada${l.length>1?' dobel':''}" data-k="${ki}" data-n="${n}" title="No. ${n} · ${h(l.map(x=>x.judul).join(', '))}">${n}</button>`;
        else sel+=`<span class="sel-kosong">${n}</span>`;
      }
      return `<details class="blok"${bukaDi(s,e)?' open':''}><summary>${ringkasBlok('',`${s}–${e}`,hitung(s,e),e-s+1)}</summary><div class="sel">${sel}</div></details>`;
    }
    const bagian=(s,e)=>{let o='';for(let x=s;x<=e;x+=100)o+=blok100(x,Math.min(x+99,e));return o};
    let blok='';
    if(jml>1000){ // kelipatan ribuan: tiap 1000 nomor jadi satu kelompok yang bisa dibuka/ditutup
      for(let g=k.dari;g<=total;g+=1000){
        const ge=Math.min(g+999,total);
        blok+=`<details class="blok blok-ribu"${bukaDi(g,ge)?' open':''}><summary>${ringkasBlok('',`${g}–${ge}`,hitung(g,ge),ge-g+1)}</summary><div class="isi-ribu">${bagian(g,ge)}</div></details>`;
      }
    }else blok=bagian(k.dari,total);
    const luar=k.luar.length?`<p class="luar">Di luar rentang ${k.dari}–${total}: ${k.luar.map(x=>`${x.n} (${h(x.judul)})`).join(', ')}</p>`:'';
    const dobel=[...k.ada].filter(([,l])=>l.length>1).length;
    return `<details class="kartu-nomor" open><summary class="kartu-kepala"><h3>${h(k.nama)}</h3></summary>
      <p class="ringkas"><b>${nomor.length}</b> dari ${jml} nomor sudah ada (${pct.toFixed(1)}%) · bolong <b>${kosong.length}</b>${dobel?` · dipakai lebih dari satu catatan: ${dobel}`:''}</p>
      <p class="aksi-blok"><button type="button" data-aksi="buka">Buka semua</button><button type="button" data-aksi="tutup">Tutup semua</button></p>
      <p class="rentang"><span>Ada</span>${nomor.length?rentang(nomor):'belum ada'}</p>
      <details class="bolong"><summary>Nomor bolong (${kosong.length})</summary><p>${kosong.length?rentang(kosong):'tidak ada, sudah lengkap'}</p></details>${luar}${blok}</details>`;
  }

  muatSemuaBuku().then(({pola,items,halaman})=>{
    pasangPopupHalaman(halaman);
    konfig=[...pola].map(e=>({
      nama:e.getAttribute('nama')||'Tanpa nama', re:regexDari(e.getAttribute('pola')||''),
      dari:parseInt(e.getAttribute('dari'),10)||1, sampai:parseInt(e.getAttribute('sampai'),10)||0,
      ada:new Map(), luar:[]
    }));
    if(!konfig.length){isi.innerHTML='<p class="memuat">Belum ada &lt;pola-sumber&gt; di pengaturan.html.</p>';return}
    items.forEach(it=>{
      const judul=(it.querySelector('judul-catatan')||{}).textContent||it.id;
      it.querySelectorAll('sumber-catatan[href]').forEach(s=>{
        const u=norm(s.getAttribute('href'));
        for(const k of konfig){
          const m=k.re.exec(u); if(!m)continue;
          const n=parseInt(m[1],10), info={id:it.id,judul,halaman:it.dataset.halaman||'index.html',href:s.getAttribute('href')};
          if(n<k.dari||(k.sampai&&n>k.sampai))k.luar.push({n,...info});
          else{ if(!k.ada.has(n))k.ada.set(n,[]); const l=k.ada.get(n); if(!l.some(x=>x.id===it.id))l.push(info) }
          break;
        }
      });
    });
    isi.innerHTML=konfig.map(kartu).join('');
    judulHalaman=Object.fromEntries(halaman.map(x=>[x.berkas,x.judul]));
    ingatScroll();
  });

  // Buka semua / Tutup semua blok dalam satu judul (pola sumber)
  isi.addEventListener('click',e=>{
    const t=e.target.closest('[data-aksi]'); if(!t)return;
    const buka=t.dataset.aksi==='buka';
    t.closest('.kartu-nomor').querySelectorAll('details.blok').forEach(d=>d.open=buka);
  });

  // Ketuk nomor -> webview sumber. Tombol "Buka catatan" menuju catatan yang memakai nomor itu (tab baru).
  let judulHalaman={};
  const $=id=>document.getElementById(id), wv=$('webview'), fr=$('wvFrame'), kat=$('wvCatatan');
  const linkCatatan=x=>x.halaman+'#'+encodeURIComponent(x.id);
  function bukaWebview(u,daftar){
    fr.src=u; $('wvUrl').textContent=u; $('wvTab').href=u;
    if(daftar.length===1){
      kat.innerHTML=`<a href="${h(linkCatatan(daftar[0]))}" target="_blank" rel="noopener" title="${h(daftar[0].judul)}">Buka catatan</a>`;
    }else{
      const banyak=new Set(daftar.map(x=>x.halaman)).size>1;
      kat.innerHTML=`<button type="button" id="wvKatBtn">Buka catatan (${daftar.length}) ▾</button><div class="wv-menu" id="wvMenu">`+
        daftar.map(x=>`<a href="${h(linkCatatan(x))}" target="_blank" rel="noopener">${h(x.judul)}${banyak?`<small>${h(judulHalaman[x.halaman]||x.halaman)}</small>`:''}</a>`).join('')+'</div>';
    }
    wv.classList.add('buka'); document.body.style.overflow='hidden';
  }
  function tutup(){wv.classList.remove('buka');fr.src='about:blank';kat.innerHTML='';document.body.style.overflow=''}
  isi.addEventListener('click',e=>{
    const b=e.target.closest('.sel-ada'); if(!b)return;
    const l=konfig[+b.dataset.k].ada.get(+b.dataset.n); if(!l)return;
    bukaWebview(l[0].href,l);
  });
  kat.addEventListener('click',e=>{
    if(e.target.closest('#wvKatBtn')){e.stopPropagation();$('wvMenu').classList.toggle('buka')}
    else $('wvMenu')&&$('wvMenu').classList.remove('buka'); // memilih catatan: menu menutup, tab baru terbuka
  });
  document.addEventListener('click',e=>{const m=$('wvMenu');if(m&&!e.target.closest('#wvCatatan'))m.classList.remove('buka')});
  $('wvTutup').onclick=tutup;
  wv.addEventListener('click',e=>{if(e.target===wv)tutup()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')tutup()});
})();
