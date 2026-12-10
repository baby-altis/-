/* ---------- desktop wiring ---------- */
const apps=[
 ['files','My Files','📁',460,0,filesApp],['music','Music','🎵',360,0,musicApp],['photos','Photos','🖼',480,0,photosApp],
 ['videos','Videos','🎞',440,0,videosApp],['cam','Live Cam','📹',720,0,camApp],['chat','Group Chat','💬',520,0,chatApp],['guest','Guestbook','📓',360,0,guestApp]];
const launch=a=>open(a[0],a[1],a[2],a[3],a[4],a[5]);
apps.forEach(a=>{const b=document.createElement('button');b.className='ic';b.innerHTML=`<b>${a[2]}</b>${a[1]}`;b.ondblclick=()=>launch(a);b.onclick=e=>{if(matchMedia('(pointer:coarse)').matches||e.detail===1&&innerWidth<700)launch(a)};b.onkeydown=e=>{if(e.key==='Enter')launch(a)};$('#icons').appendChild(b)});
const menu=$('#menu');
const items=[['About Me',()=>open('about','About Me','🙂',340,0,aboutApp)],['Settings',()=>open('set','Settings','⚙',300,0,setApp)],...apps.map(a=>[a[2]+' '+a[1],()=>launch(a)]),['Exit Desktop',()=>{$('#off').style.display='grid'}]];
items.forEach(([t,f])=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>{menu.style.display='none';f()};menu.appendChild(b)});
$('#start').onclick=e=>{e.stopPropagation();menu.style.display=menu.style.display==='block'?'none':'block'};
document.addEventListener('pointerdown',e=>{if(!menu.contains(e.target)&&e.target.id!=='start')menu.style.display='none'});
const tick=()=>{const t=new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});$('#dclock').textContent=t;$('#tclock').textContent=t};tick();setInterval(tick,15000);updCnt();

