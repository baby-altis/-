/* ---------- Photos ---------- */
function photosApp(o){
  let alb='All';
  const draw=async()=>{
    const fs=(await allF()).filter(f=>f.blob.type.startsWith('image'));fs.forEach(f=>{if(!f.folder)f.folder='Photos'});
    const albs=['All',...new Set(['Memories','Friends','My Life',...fs.map(f=>f.folder)])];
    const l=fs.filter(f=>alb==='All'||f.folder===alb).sort((a,b)=>b.date-a.date);
    o.body.innerHTML=`<div class="bar"><select data-a="alb" aria-label="Album">${albs.map(a=>`<option ${a===alb?'selected':''}>${esc(a)}</option>`).join('')}</select><button class="btn" data-a="up">⬆ Add photos</button></div><div class="well" style="background:#6b3a1f">${l.length?`<div class="grid">${l.map(f=>`<button class="photo" data-o="${f.id}"><img src="${url(f)}" alt="${esc(f.desc||f.name)}">${esc(f.desc||f.name)}<small>${dt(f.date)}</small></button>`).join('')}</div>`:'<p style="color:#fff">No photos in this album yet.</p>'}</div>${l.length?'<p class="hint">Tip: click a photo to enlarge it. Use ✎ below to add a caption.</p><div class="bar">'+l.map(f=>`<button class="btn" data-c="${f.id}" title="Caption">✎ ${esc(f.name.slice(0,12))}</button>`).join('')+'</div>':''}`;
    o.body.onclick=async e=>{const t=e.target.closest('[data-o],[data-c],[data-a]');if(!t)return;
      if(t.dataset.o)viewer(fs.find(f=>f.id===t.dataset.o));
      else if(t.dataset.c){const f=fs.find(x=>x.id===t.dataset.c);ask('Photo caption',f.desc||'',v=>{f.desc=v;putF(f).then(refreshAll)})}
      else if(t.dataset.a==='up')pick('image/*',()=>{refreshAll()})};
    o.body.onchange=e=>{if(e.target.dataset.a==='alb'){alb=e.target.value;draw()}};
  };o.refresh=draw;draw();
}

