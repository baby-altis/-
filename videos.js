/* ---------- Videos ---------- */
function videosApp(o){
  const draw=async()=>{
    const l=(await allF()).filter(f=>f.blob.type.startsWith('video')).sort((a,b)=>b.date-a.date);
    o.body.innerHTML=`<div class="bar"><button class="btn" data-a="up">⬆ Add video</button></div><div class="well" style="background:#222">${l.length?l.map(f=>`<div class="vhs"><video src="${url(f)}#t=0.5" preload="metadata" muted></video><div>${esc(f.name)}<br><small data-dur="${f.id}">--:--</small> · ${dt(f.date)}</div><button class="btn" data-o="${f.id}">▶ Play</button></div>`).join(''):'<p style="color:#eee">The tape shelf is empty.</p>'}</div>`;
    o.body.querySelectorAll('.vhs video').forEach((v,k)=>v.addEventListener('loadedmetadata',()=>{const s=Math.round(v.duration);const el=o.body.querySelectorAll('[data-dur]')[k];if(el)el.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}));
    o.body.onclick=e=>{const t=e.target.closest('[data-o],[data-a]');if(!t)return;if(t.dataset.o)videoWin(l.find(f=>f.id===t.dataset.o));else pick('video/*',refreshAll)};
  };o.refresh=draw;draw();
}

