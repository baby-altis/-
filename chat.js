/* ---------- Group Chat ---------- */
function chatApp(o){
  let R=null,unread=0;const un=[],seen=new Set(),pseen=new Map();
  const clean=s=>String(s==null?'':s).replace(/[^\p{L}\p{N} _.-]/gu,'').trim().slice(0,14);
  let nick=clean(LS.get('nick',''))||('Guest'+(100+Math.floor(Math.random()*900)));LS.set('nick',nick);
  const EM=['😀','😂','😍','😎','😢','😡','👍','👏','🔥','💖','🎵','✨'];
  o.body.innerHTML=`<div class="gc"><div class="rtt"><b>Chat Room : <u>GROUP CHAT</u></b><span style="flex:1"></span><button class="btn" data-clr="1">Clear</button></div><div class="bar" style="margin:0"><input class="nk" maxlength="14" aria-label="Nickname" placeholder="Nickname" style="width:120px"><button class="btn" data-n="1">Set name</button><span style="flex:1"></span><i class="led live gled"></i><b class="gst">CONNECTING</b></div><div class="rb"><div class="rc"><div class="rlog" aria-live="polite"></div></div><div class="rus"><div class="rh2"><b class="onl">1 USER ONLINE</b></div><div class="ru"></div></div></div><div class="em">${EM.map(e=>`<button class="btn" data-e="${e}" aria-label="Emoji ${e}">${e}</button>`).join('')}</div><div class="bar" style="margin:0"><input class="ci" maxlength="300" dir="auto" placeholder="Type a message... / اكتب رسالة" aria-label="Chat message" style="flex:1;min-width:0"><button class="btn org" data-send="1">Send</button></div><p class="hint gh">Everyone who has this page open can chat here. The last messages are kept for people who arrive later.</p></div>`;
  const log=$('.rlog',o.body),ru=$('.ru',o.body),onl=$('.onl',o.body),nk=$('.nk',o.body),ci=$('.ci',o.body),gst=$('.gst',o.body),gled=$('.gled',o.body),gh=$('.gh',o.body);
  nk.value=nick;
  const COL=['#1a3bd8','#c0392b','#1e8449','#8e44ad','#d35400','#117a8b'];
  const hm=t=>new Date(t).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});
  const sys=t=>{const d=document.createElement('div');d.className='sys';d.textContent='* '+t;log.appendChild(d);log.scrollTop=log.scrollHeight};
  const line=(m,mine)=>{if(m.id){if(seen.has(m.id))return false;seen.add(m.id)}
    const d=document.createElement('div'),tm=document.createElement('small'),b=document.createElement('b'),tx=document.createElement('span'),nm=clean(m.n)||'Guest';
    let h=0;for(const c of nm)h=(h*31+c.charCodeAt(0))>>>0;b.style.color=COL[h%COL.length];b.textContent=nm+': ';
    tm.textContent=hm(Number(m.ts)||Date.now());tx.textContent=String(m.t).slice(0,300);tx.dir='auto';
    if(mine)d.className='me';d.append(tm,b,tx);log.appendChild(d);while(log.children.length>150)log.firstChild.remove();log.scrollTop=log.scrollHeight;return true};
  const P=p=>{R&&R.presence(p).catch(()=>{})};
  const draw=()=>{const ps=R?R.peers():[];
    const n=R?Math.max(ps.length,1):1;onl.textContent=n+(n===1?' USER':' USERS')+' ONLINE';
    const names=R?ps.map(p=>p.isMe?nick+(p.sameTab?' (you)':''):(clean(p.presence&&p.presence.nick)||'Guest')):[nick+' (you)'];
    ru.innerHTML=names.map(x=>`<div>👤 ${esc(x)}</div>`).join('');
    const cur=new Map();ps.forEach(p=>{if(!p.isMe)cur.set(p.peer,clean(p.presence&&p.presence.nick)||'Guest')});
    cur.forEach((n,id)=>{if(!pseen.has(id))sys(n+' joined the room.')});pseen.forEach((n,id)=>{if(!cur.has(id))sys(n+' left the room.')});pseen.clear();cur.forEach((n,id)=>pseen.set(id,n))};
  const send=async()=>{const t=ci.value.trim();if(!t)return;ci.value='';
    const m={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),n:nick,t:t.slice(0,300),ts:Date.now()};
    if(R)R.emit('gchat',m).catch(()=>{line(m,true);note('Could not send to the room.')});else line(m,true);
    await vbReady();if(cdb){try{await cdb.doc('gchat/'+m.id).set(m)}catch(e){}}};
  const setNick=()=>{const n=clean(nk.value);if(!n){nk.value=nick;return}nick=n;nk.value=n;LS.set('nick',n);P({nick:n});draw()};
  const hist=async()=>{await vbReady();if(!cdb)return;
    try{const sn=await cdb.collection('gchat').orderBy('ts','desc').limit(40).get();
      const l=sn.docs.map(d=>d.data()||{}).filter(v=>typeof v.t==='string').sort((a,b)=>(a.ts||0)-(b.ts||0));
      l.forEach(v=>line({id:v.id,n:v.n,t:v.t,ts:v.ts},false));
      if(l.length)sys('--- earlier messages above ---')}catch(e){}};
  (async()=>{
    try{R=window.claude&&window.claude.use?await window.claude.use('room'):null}catch(e){R=null}
    if(!R){gst.textContent='OFFLINE';gled.classList.remove('live');gh.textContent='Room offline here: you can type, but only you will see it. Others can join when they open this page signed in to claude.ai.';draw();hist();return}
    gst.textContent='ONLINE';P({nick});
    un.push(R.onPeers(draw));
    un.push(R.on('gchat',msg=>{const d=msg.data;if(!d||typeof d.t!=='string')return;
      const ok=line({id:typeof d.id==='string'?d.id.slice(0,24):'',n:d.n,t:d.t,ts:Date.now()},msg.isMe);
      if(ok&&!msg.isMe&&(o.el.style.display==='none'||!o.el.classList.contains('act'))){unread++;o.tab.textContent='💬 Group Chat ('+unread+')'}}));
    draw();hist()})();
  const chk=setInterval(()=>{if(unread&&o.el.style.display!=='none'&&o.el.classList.contains('act')){unread=0;o.tab.textContent='💬 Group Chat'}},700);
  o.body.onkeydown=e=>{if(e.key==='Enter'){if(e.target===ci)send();else if(e.target===nk)setNick()}};
  o.body.onclick=e=>{const t=e.target.closest('[data-send],[data-n],[data-e],[data-clr]');if(!t)return;const D=t.dataset;
    if(D.send)send();else if(D.n)setNick();else if(D.clr){log.innerHTML=''}else if(D.e){ci.value+=D.e;ci.focus()}};
  o.cleanup=()=>{clearInterval(chk);un.forEach(f=>{try{f()}catch(e){}})};
  ci.focus();
}

