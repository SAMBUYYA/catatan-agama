// nomor.html: mencocokkan alamat sumber dengan pola yang Anda tentukan di pengaturan.html (<pola-sumber>),
// lalu menampilkan nomor yang sudah ada dan yang bolong.
(function(){
  const isi=document.getElementById('nomorIsi');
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
  function kartu(k){
    const total=k.sampai||Math.max(0,...k.ada.keys());
    const nomor=[...k.ada.keys()].sort((a,b)=>a-b);
    const kosong=[]; for(let n=k.dari;n<=total;n++)if(!k.ada.has(n))kosong.push(n);
    const jml=Math.max(0,total-k.dari+1), pct=jml?nomor.length/jml*100:0;
    let blok='';
    for(let s=k.dari;s<=total;s+=100){
      const e=Math.min(s+99,total); let c=0, sel='';
      for(let n=s;n<=e;n++){
        const l=k.ada.get(n);
        if(l){c++;sel+=`<a class="sel-ada${l.length>1?' dobel':''}" href="index.html#${encodeURIComponent(l[0].id)}" title="No. ${n} · ${h(l.map(x=>x.judul).join(', '))}">${n}</a>`}
        else sel+=`<span class="sel-kosong">${n}</span>`;
      }
      blok+=`<details class="blok"${c?' open':''}><summary><span>${s}–${e}</span><i class="bar"><b style="width:${c/(e-s+1)*100}%"></b></i><em>${c}/${e-s+1}</em></summary><div class="sel">${sel}</div></details>`;
    }
    const luar=k.luar.length?`<p class="luar">Di luar rentang ${k.dari}–${total}: ${k.luar.map(x=>`${x.n} (${h(x.judul)})`).join(', ')}</p>`:'';
    const dobel=[...k.ada].filter(([,l])=>l.length>1).length;
    return `<section class="kartu-nomor"><h3>${h(k.nama)}</h3>
      <p class="ringkas"><b>${nomor.length}</b> dari ${jml} nomor sudah ada (${pct.toFixed(1)}%) · bolong <b>${kosong.length}</b>${dobel?` · dipakai lebih dari satu catatan: ${dobel}`:''}</p>
      <p class="rentang"><span>Ada</span>${nomor.length?rentang(nomor):'belum ada'}</p>
      <details class="bolong"><summary>Nomor bolong (${kosong.length})</summary><p>${kosong.length?rentang(kosong):'tidak ada, sudah lengkap'}</p></details>${luar}${blok}</section>`;
  }

  muatBuku().then(({peng,items})=>{
    const konfig=[...peng.querySelectorAll('pola-sumber')].map(e=>({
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
          const n=parseInt(m[1],10), info={id:it.id,judul};
          if(n<k.dari||(k.sampai&&n>k.sampai))k.luar.push({n,...info});
          else{ if(!k.ada.has(n))k.ada.set(n,[]); const l=k.ada.get(n); if(!l.some(x=>x.id===it.id))l.push(info) }
          break;
        }
      });
    });
    isi.innerHTML=konfig.map(kartu).join('');
  });
})();
