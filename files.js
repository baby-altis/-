/* ---------- My Files ---------- */
function filesApp(o){
  let cur=null,sort='date';
  const draw=async()=>{
    const fs=await allF();fs.forEach(f=>{if(!f.folder)f.folder=kind(f)});
    const used=fs.reduce((a,f)=>a+f.size,0);
    let h=`<div class="bar"><button class="btn" data-a="up" ${cur?'':'disabled'}>↰ Up</button><button class="btn" data-a="new">📁 New Folder</button><button class="btn" data-a="up2">⬆ Upload File</button><select data-a="sort" aria-label="Sort"><option value="date">By date</option><option value="name">By name</option><option value="type">By type</option></select></div><div class="well">`;
    if(!cur){h+=`<div class="grid">`+folders.map(f=>`<button class="fold" data-f="${esc(f)}"><b>📁</b>${esc(f)}<br><small>${fs.filter(x=>x.folder===f).length} files</small></button>`).join('')+`</div>`}
    else{
      const l=fs.filter(f=>f.folder===cur).sort((a,b)=>sort==='name'?a.name.localeCompare(b.name):sort==='type'?a.blob.type.localeCompare(b.blob.type):b.date-a.date);
      h+=`<b>C:\\${esc(cur)}</b>`+(l.length?l.map(f=>`<div class="row"><span>${f.blob.type.startsWith('image')?'🖼':f.blob.type.startsWith('audio')?'🎵':f.blob.type.startsWith('video')?'🎞':'📄'}</span><span class="n">${esc(f.name)}</span><span class="m">${fmt(f.size)} · ${dt(f.date)}</span><button class="btn" data-o="${f.id}">Open</button>${canM(f)?`<button class="btn" data-r="${f.id}">Rename</button>`:''}<button class="btn" data-d="${f.id}">⤓</button>${canM(f)?`<button class="btn" data-x="${f.id}">✕</button>`:''}</div>`).join(''):`<p>This folder is empty. Press Upload File.</p>`);
    }
    h+=`</div><small>${fmt(used)} stored on the site · ${fs.length} files</small><p class="hint">Files are stored online on the site and everyone who opens it can see them.</p>`;
    o.body.innerHTML=h;$('[data-a=sort]',o.body).value=sort;
    const by=id=>fs.find(f=>f.id===id);
    o.body.onclick=async e=>{const t=e.target.closest('[data-a],[data-f],[data-o],[data-r],[data-d],[data-x]');if(!t)return;const D=t.dataset;
      if(D.f){cur=D.f}
      else if(D.a==='up'){cur=null}
      else if(D.a==='new'){return ask('New folder','New Folder',v=>{if(!folders.includes(v)){folders.push(v);LS.set('folders',folders)}draw()})}
      else if(D.a==='up2'){return pick('',draw)}
      else if(D.o){return openFile(by(D.o))}
      else if(D.r){const f=by(D.r);return ask('Rename file',f.name,v=>{f.name=v;putF(f).then(draw)})}
      else if(D.d){const f=by(D.d);const a=document.createElement('a');a.href=url(f);a.download=f.name;a.click();return}
      else if(D.x){await delF(D.x);delete urls[D.x]}
      draw()};
    o.body.onchange=e=>{if(e.target.dataset.a==='sort'){sort=e.target.value;draw()}};
  };
  o.refresh=draw;draw();
}
function openFile(f){
  const t=f.blob.type;
  if(t.startsWith('image'))viewer(f);
  else if(t.startsWith('video'))videoWin(f);
  else if(t.startsWith('audio')){musicStart(f.id)}
  else{const a=document.createElement('a');a.href=url(f);a.download=f.name;a.click()}
}
function viewer(f){open('img'+f.id,f.name,'🖼',520,0,o=>{o.body.innerHTML=`<img class="big" src="${url(f)}" alt="${esc(f.desc||f.name)}"><p>${esc(f.desc||'')}</p>`})}
function videoWin(f){open('vid'+f.id,f.name,'🎞',480,0,o=>{o.body.innerHTML=`<video class="big" src="${url(f)}" controls autoplay></video>`;o.cleanup=()=>{}})}
const refreshAll=()=>Object.values(wins).forEach(w=>w.refresh&&w.refresh());

