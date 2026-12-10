/* ---------- Visitor book ---------- */
const whenUnlocked=cb=>{const l=document.getElementById('lock');if(!l||l.style.display==='none')return cb();const t=setInterval(()=>{if(l.style.display==='none'){clearInterval(t);cb()}},300)};
const logVisit=async name=>{try{const L=LS.get('vlog',[]);L.push({n:name,t:Date.now()});LS.set('vlog',L.slice(-300))}catch(e){}
  if(!cdb||!cuser)return;try{const id=await cuser.id();if(!id)return;const ref=cdb.doc('visitors/'+id);let old={};try{const sn=await ref.get();if(sn.exists)old=sn.data()||{}}catch(e){}
  const now=Date.now(),rec=(Array.isArray(old.recent)?old.recent:[]).slice(-29);rec.push({t:now,n:name});
  await ref.set({name:name,first:old.first||now,last:now,count:(Number(old.count)||0)+1,recent:rec})}catch(e){}};
const visApp=o=>{o.body.innerHTML='<p class="hint">Loading visitors...</p>';
  const f=t=>new Date(Number(t)).toLocaleString();
  const draw=async()=>{let docs=[];
    try{const sn=await cdb.collection('visitors').orderBy('last','desc').limit(200).get();docs=sn.docs.map(d=>d.data())}catch(e){o.body.innerHTML='<p>Could not load the visitor list.</p>';return}
    o.body.innerHTML=`<div class="bar"><b>${docs.length}</b>&nbsp;visitors<button class="btn" data-r="1" style="margin-left:auto">↻ Refresh</button></div><div class="well" style="max-height:320px;overflow:auto">${docs.length?docs.map(v=>`<div class="row" style="display:block"><b>${esc(v.name||'?')}</b> <span class="m">· ${Number(v.count)||1} visit(s)</span><br><span class="m">First: ${f(v.first)}<br>Entries: ${(Array.isArray(v.recent)?v.recent:[]).slice(-5).reverse().map(f).join(' | ')}</span></div>`).join(''):'<p>No visitors saved yet.</p>'}</div><p class="hint">Only you and editors can see this list.</p>`;
    o.body.onclick=e=>{if(e.target.closest('[data-r]'))draw()}};
  draw()};
const addVis=()=>{const a=['vis','Visitors','👥',380,0,visApp];const b=document.createElement('button');b.className='ic';b.innerHTML=`<b>${a[2]}</b>${a[1]}`;b.ondblclick=()=>launch(a);b.onclick=e=>{if(matchMedia('(pointer:coarse)').matches||e.detail===1&&innerWidth<700)launch(a)};b.onkeydown=e=>{if(e.key==='Enter')launch(a)};$('#icons').appendChild(b);
  const m=document.createElement('button');m.textContent=a[2]+' '+a[1];m.onclick=()=>{menu.style.display='none';launch(a)};menu.insertBefore(m,menu.lastChild)};
const gate=cb=>{const g=document.createElement('div');g.id='vgate';g.setAttribute('role','dialog');g.setAttribute('aria-label','Visitor book');
  g.innerHTML=`<div class="win act" style="position:relative;width:320px;max-width:100%"><div class="tb"><span>📓 Visitor Book</span></div><div class="body"><h2 style="font:30px var(--pix);margin:0 0 4px;color:var(--navy)">Who goes there?</h2><p style="margin:0 0 6px">Please sign the visitor book to come in.</p><input type="text" id="vn" maxlength="24" placeholder="Your name" aria-label="Your name" autocomplete="name" style="width:100%;user-select:text"><div id="vm" style="min-height:18px;color:#a00;font:bold 12px var(--ui);margin-top:4px" aria-live="polite"></div><div class="bar" style="justify-content:flex-end;margin:4px 0"><button class="btn" id="vgo"><b>Enter</b></button></div><p class="hint">Your name and the time you entered are saved and shown in the Guestbook.</p></div></div>`;
  document.body.appendChild(g);const i=g.querySelector('#vn');setTimeout(()=>i.focus(),50);
  const go=()=>{const n=i.value.trim().slice(0,24);if(!n){g.querySelector('#vm').textContent='Please type your name.';i.focus();return}g.remove();cb(n)};
  g.querySelector('#vgo').onclick=go;i.onkeydown=e=>{if(e.key==='Enter')go()}};
openDB().then(()=>whenUnlocked(()=>{
  const enter=n=>{open('about','Welcome','🙂',340,0,aboutApp);vbReady().then(async()=>{await logVisit(n);})};
  const n=LS.get('vname','');
  if(n)enter(n);else gate(nm=>{LS.set('vname',nm);enter(nm)});
}));
