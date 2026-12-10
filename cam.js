/* ---------- Live Cam ---------- */
function camApp(o){
  let st=null,rst=null,tm=null,R=null,key='';const un=[],fr={},seen=new Map();
  const clean=s=>String(s==null?'':s).replace(/[^\p{L}\p{N} _.-]/gu,'').trim().slice(0,14);
  let nick=clean(LS.get('nick',''))||('Guest'+(100+Math.floor(Math.random()*900)));LS.set('nick',nick);
  o.body.innerHTML=`<div class="bar"><button class="btn on" data-t="me">📹 My Cam</button><button class="btn" data-t="oth">📡 LIVE CAM</button></div><div class="pm"><div class="crt"><video autoplay playsinline muted></video><div class="msg">NO SIGNAL<br>press START CAMERA</div></div><div class="bar" style="margin-top:6px"><button class="btn" data-k="s">START CAMERA</button><button class="btn" data-k="x">STOP CAMERA</button><span><i class="led"></i><b id="cs">OFFLINE</b></span></div><p class="hint">Private preview. It stays on your device and is not shown to anyone.</p></div><div class="po" style="display:none"><div class="rtt"><b>Chat Room : <u>LIVE CAM</u></b><span style="flex:1"></span><button class="btn org" data-rl="1">Reload</button></div><div class="bar"><button class="btn" data-rs="1">START CAM</button><button class="btn" data-rx="1">STOP CAM</button><span><i class="led rled"></i><b class="rst">OFFLINE</b></span><span style="flex:1"></span><input class="nk" maxlength="14" aria-label="Nickname" placeholder="Nickname" style="width:104px"><button class="btn" data-n="1">Set name</button></div><div class="rg"></div><div class="rb"><div class="rc"><div class="rlog" aria-live="polite"></div><div class="bar" style="margin:4px 0 0"><input class="ci" maxlength="200" placeholder="Say something..." aria-label="Chat message" style="flex:1;min-width:0"><button class="btn org" data-send="1">Send</button></div></div><div class="rus"><div class="rh2"><b class="onl">1 USER ONLINE</b></div><div class="ru"></div></div></div><p class="hint rh">Press START CAM and your window appears in the grid. Everyone in the room sees it until you press STOP CAM. Only your nickname is shown.</p></div>`;
  const v=$('video',o.body),m=$('.msg',o.body),led=$('.led',o.body),cs=$('#cs',o.body);
  const pm=$('.pm',o.body),po=$('.po',o.body),rg=$('.rg',o.body),ru=$('.ru',o.body),rlog=$('.rlog',o.body),onl=$('.onl',o.body),nk=$('.nk',o.body),ci=$('.ci',o.body),rled=$('.rled',o.body),rs=$('.rst',o.body),rh=$('.rh',o.body);
  nk.value=nick;
  const stop=()=>{st&&st.getTracks().forEach(t=>t.stop());st=null;v.srcObject=null;m.style.display='';m.innerHTML='NO SIGNAL<br>press START CAMERA';led.classList.remove('live');cs.textContent='OFFLINE'};
  const start=async()=>{if(st)return;
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){m.style.display='';m.innerHTML='CAMERA NOT AVAILABLE<br>open this page in its own tab over https';return}
    m.style.display='';m.innerHTML='WAITING FOR PERMISSION...<br>choose Allow in your browser';
    try{st=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'},audio:false});v.srcObject=st;v.play&&v.play().catch(()=>{});m.style.display='none';led.classList.add('live');cs.textContent='LIVE'}
    catch(err){st=null;m.style.display='';m.innerHTML=(err&&err.name==='NotFoundError')?'NO CAMERA FOUND<br>connect a camera and press START CAMERA':'CAMERA BLOCKED<br>allow access in your browser, or open this page in its own tab, then press START CAMERA'}};
  /* ---- LIVE CAM room ---- */
  const P=p=>{R&&R.presence(p).catch(()=>{})};
  const paint=el=>{const f=fr[el.dataset.id],img=$('img',el),mg=$('.msg',el);
    if(f&&Date.now()-f.t<5000){if(img.getAttribute('src')!==f.s)img.src=f.s;mg.style.display='none'}else{mg.style.display='';mg.textContent='NO SIGNAL'}};
  const paintId=id=>{[...rg.querySelectorAll('.rt')].forEach(el=>{if(el.dataset.id===id)paint(el)})};
  const draw=()=>{const ps=R?R.peers():[],a=[];
    if(rst)a.push({id:'me',n:nick+' (you)'});
    ps.forEach(p=>{if(!p.isMe&&p.presence&&p.presence.live===true)a.push({id:p.peer,n:clean(p.presence.nick)||'Guest'})});
    const k=a.map(x=>x.id+x.n).join('|');
    if(k!==key){key=k;const slots=Math.max(12,Math.ceil(a.length/6)*6);rg.innerHTML=a.map(x=>`<div class="rt" data-id="${esc(x.id)}"><div class="rn"><i>🚩</i><span>${esc(x.n)}</span><button data-fs="1" aria-label="Full screen">⛶</button></div><div class="rv2"><img alt=""><div class="msg">CONNECTING</div></div></div>`).join('')+'<div class="rt em"><div class="rn"><span>&nbsp;</span></div><div class="rv2"><div class="msg" style="color:#777">empty</div></div></div>'.repeat(slots-a.length);rg.querySelectorAll('.rt').forEach(paint)}
    const n=R?Math.max(ps.length,1):1;onl.textContent=n+(n===1?' USER':' USERS')+' ONLINE';
    const names=R?ps.map(p=>(p.isMe?nick+(p.sameTab?' (you)':''):(clean(p.presence&&p.presence.nick)||'Guest'))+((p.isMe?!!rst&&p.sameTab:p.presence&&p.presence.live===true)?' 🔴':'')):[nick+' (you)'+(rst?' 🔴':'')];
    ru.innerHTML=names.map(x=>`<div>👤 ${esc(x)}</div>`).join('');
    const cur=new Map();ps.forEach(p=>{if(!p.isMe)cur.set(p.peer,clean(p.presence&&p.presence.nick)||'Guest')});
    cur.forEach((n,id)=>{if(!seen.has(id))addSys(n+' joined the room.')});seen.forEach((n,id)=>{if(!cur.has(id))addSys(n+' left the room.')});seen.clear();cur.forEach((n,id)=>seen.set(id,n))};
  const cv=document.createElement('canvas');cv.width=112;cv.height=84;
  const rv=document.createElement('video');rv.muted=true;rv.playsInline=true;
  const snap=()=>{if(!rst||rv.readyState<2||!rv.videoWidth)return;
    let sw=rv.videoWidth,sh=rv.videoHeight,sx=0,sy=0;if(sw/sh>4/3){const w=sh*4/3;sx=(sw-w)/2;sw=w}else{const h=sw*3/4;sy=(sh-h)/2;sh=h}
    cv.getContext('2d').drawImage(rv,sx,sy,sw,sh,0,0,112,84);
    let q=.5,s=cv.toDataURL('image/jpeg',q);while(s.length>3300&&q>.2){q-=.1;s=cv.toDataURL('image/jpeg',q)}
    fr.me={s,t:Date.now()};paintId('me');
    if(R&&s.length<=3300)R.emit('frame',{d:s}).catch(()=>{})};
  const rstart=async()=>{if(rst)return;
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){rs.textContent='NO CAMERA API';return}
    rs.textContent='WAITING...';
    try{rst=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:320}},audio:false});rv.srcObject=rst;await rv.play().catch(()=>{});rled.classList.add('live');rs.textContent='LIVE';P({live:true,nick});tm=setInterval(snap,700);key='';draw();setTimeout(snap,300)}
    catch(err){rst=null;rs.textContent=(err&&err.name==='NotFoundError')?'NO CAMERA':'BLOCKED'}};
  const rstop=()=>{clearInterval(tm);tm=null;rst&&rst.getTracks().forEach(t=>t.stop());rst=null;rv.srcObject=null;delete fr.me;rled.classList.remove('live');rs.textContent='OFFLINE';P({live:false});key='';draw()};
  const COL=['#1a3bd8','#c0392b','#1e8449','#8e44ad','#d35400','#117a8b'];
  const addSys=t=>{const d=document.createElement('div');d.className='sys';d.textContent='* '+t;rlog.appendChild(d);rlog.scrollTop=rlog.scrollHeight};
  const addMsg=(n,t)=>{const d=document.createElement('div'),b=document.createElement('b'),nm=clean(n)||'Guest';let h=0;for(const c of nm)h=(h*31+c.charCodeAt(0))>>>0;b.style.color=COL[h%COL.length];b.textContent=nm+': ';d.append(b,document.createTextNode(String(t).slice(0,200)));rlog.appendChild(d);while(rlog.children.length>60)rlog.firstChild.remove();rlog.scrollTop=rlog.scrollHeight};
  const send=()=>{const t=ci.value.trim();if(!t)return;ci.value='';if(R)R.emit('chat',{n:nick,t}).catch(()=>addMsg(nick,t));else addMsg(nick,t)};
  const setNick=()=>{const n=clean(nk.value);if(!n){nk.value=nick;return}nick=n;nk.value=n;LS.set('nick',n);P({nick:n});key='';draw()};
  (async()=>{try{R=window.claude&&window.claude.use?await window.claude.use('room'):null}catch(e){R=null}
    if(!R){rh.textContent='Room offline here: your own window works, but others can only join when they open this page signed in to claude.ai.';return}
    P({nick,live:!!rst});
    un.push(R.onPeers(draw));
    un.push(R.on('frame',msg=>{if(msg.isMe)return;const d=msg.data&&msg.data.d;if(typeof d==='string'&&d.length<4000&&/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(d)){fr[msg.peer]={s:d,t:Date.now()};paintId(msg.peer)}}));
    un.push(R.on('chat',msg=>{const d=msg.data;if(d&&typeof d.t==='string')addMsg(msg.isMe?nick:d.n,d.t)}));
    draw()})();
  const tick=setInterval(()=>rg.querySelectorAll('.rt').forEach(paint),1000);
  o.body.onkeydown=e=>{if(e.key==='Enter'){if(e.target===ci)send();else if(e.target===nk)setNick()}};
  o.body.onclick=e=>{const t=e.target.closest('[data-k],[data-t],[data-n],[data-rs],[data-rx],[data-send],[data-fs],[data-rl]');if(!t)return;const D=t.dataset;
    if(D.k==='x')stop();
    else if(D.k==='s')start();
    else if(D.t){const oth=D.t==='oth';o.body.querySelectorAll('[data-t]').forEach(b=>b.classList.toggle('on',b===t));pm.style.display=oth?'none':'';po.style.display=oth?'':'none';if(oth){stop();key='';draw()}else start()}
    else if(D.n)setNick();
    else if(D.rs)rstart();
    else if(D.rx)rstop();
    else if(D.send)send();
    else if(D.rl){key='';draw()}
    else if(D.fs){const tile=t.closest('.rt');const big=tile.classList.toggle('big');t.textContent=big?'✕':'⛶'}};
  draw();
  o.cleanup=()=>{stop();rstop();clearInterval(tick);un.forEach(f=>{try{f()}catch(e){}})};start();
}

