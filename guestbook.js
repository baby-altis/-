/* ---------- Guestbook: who entered + when ---------- */
function guestApp(o){
  const f=t=>new Date(Number(t)).toLocaleString();
  const draw=async()=>{let rows=[];
    o.body.innerHTML='<p class="hint">Loading...</p>';
    if(cdb){try{const sn=await cdb.collection('visitors').orderBy('last','desc').limit(200).get();
      sn.docs.forEach(d=>{const v=d.data()||{};const rec=Array.isArray(v.recent)&&v.recent.length?v.recent:[v.last];
        rec.forEach(x=>{const isO=x&&typeof x==='object';const t=isO?x.t:x;if(t)rows.push({n:(isO&&x.n)||v.name||'?',t:Number(t)})})})}catch(e){rows=null}}
    if(!cdb||rows===null)rows=LS.get('vlog',[]);
    rows.sort((p,q)=>q.t-p.t);rows=rows.slice(0,300);
    LS.set('vcount',rows.length);updCnt();
    o.body.innerHTML=`<div class="bar"><b>${rows.length}</b>&nbsp;entries<button class="btn" data-r="1" style="margin-left:auto">↻ Refresh</button></div><div class="well" style="background:#fff8c8;max-height:320px;overflow:auto">${rows.length?rows.map(g=>`<div class="row" style="display:block"><b>${esc(g.n)}</b> <span class="m">· ${esc(f(g.t))}</span></div>`).join(''):'<p>No entries yet.</p>'}</div>`;
    o.body.onclick=e=>{if(e.target.closest('[data-r]'))draw()}};
  draw();
}
function updCnt(){$('#cnt').textContent='♥ '+String(LS.get('vcount',0)).padStart(6,'0')}

