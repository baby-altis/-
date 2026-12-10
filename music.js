/* ---------- Music ---------- */
let want=null;
function musicStart(id){want=id;const o=open('music','Music Room','🎵',360,0,musicApp);o.play&&o.play(id)}
function musicApp(o){
  let list=[],i=0,ac=null,an=null,raf=0;
  o.body.innerHTML=`<div class="amp"><div class="t" id="mt">♪ nothing playing</div><canvas width="320" height="60"></canvas><audio controls></audio><div class="bar" style="margin:6px 0 0"><button class="btn" data-k="p">⏮ Prev</button><button class="btn" data-k="n">Next ⏭</button><button class="btn" data-k="u">Add MP3</button></div><div class="pl"></div></div>`;
  const au=$('audio',o.body),cv=$('canvas',o.body),cx=cv.getContext('2d');
  const load=async()=>{list=(await allF()).filter(f=>f.blob.type.startsWith('audio')||/\.mp3$/i.test(f.name)).sort((a,b)=>a.date-b.date);
    $('.pl',o.body).innerHTML=list.length?list.map((f,k)=>`<button data-i="${k}" class="${k===i?'cur':''}">${k+1}. ${esc(f.name)}</button>`).join(''):'<button>(empty playlist)</button>'};
  const play=k=>{if(!list[k])return;i=k;au.src=url(list[k]);au.play().catch(()=>{});$('#mt',o.body).textContent='♪ '+list[k].name;load()};
  o.play=async id=>{await load();play(Math.max(0,list.findIndex(f=>f.id===id)))};
  const viz=()=>{raf=requestAnimationFrame(viz);cx.fillStyle='#000';cx.fillRect(0,0,320,60);
    if(an){const d=new Uint8Array(an.frequencyBinCount);an.getByteFrequencyData(d);for(let b=0;b<32;b++){const v=d[b*3]/255*58;cx.fillStyle=b%2?'#39ff88':'#3de0ff';cx.fillRect(b*10,60-v,8,v)}}
    else{cx.fillStyle='#39ff88';cx.fillRect(0,56,320,2)}};
  au.addEventListener('play',()=>{if(!ac){try{ac=new (window.AudioContext||window.webkitAudioContext)();an=ac.createAnalyser();an.fftSize=128;ac.createMediaElementSource(au).connect(an);an.connect(ac.destination)}catch(e){an=null}}ac&&ac.resume&&ac.resume()});
  au.addEventListener('ended',()=>play((i+1)%list.length));
  o.body.onclick=e=>{const t=e.target.closest('[data-k],[data-i]');if(!t)return;
    if(t.dataset.i)play(+t.dataset.i);
    else if(t.dataset.k==='n')play((i+1)%list.length);
    else if(t.dataset.k==='p')play((i-1+list.length)%list.length);
    else pick('audio/*,.mp3',()=>{load();refreshAll()})};
  o.refresh=load;o.cleanup=()=>{cancelAnimationFrame(raf);au.pause();ac&&ac.close&&ac.close()};
  viz();load().then(()=>{if(want){o.play(want);want=null}});
}

