/* ---------- window manager ---------- */
let z=10,wins={};
function open(id,title,icon,w,h,build){
  if(wins[id]){const o=wins[id];o.el.style.display='';focus(id);return o}
  const el=document.createElement('div');el.className='win glitch';
  const n=Object.keys(wins).length;
  el.style.cssText=`left:${110+n*28}px;top:${24+n*28}px;width:${w}px;max-height:calc(100% - 20px)`;
  el.innerHTML=`<div class="tb"><span>${icon} ${esc(title)}</span><button aria-label="Minimize">_</button><button aria-label="Close">✕</button></div><div class="body"></div>`;
  $('#desk').appendChild(el);
  const tab=document.createElement('button');tab.className='btn';tab.textContent=icon+' '+title;$('#tabs').appendChild(tab);
  const o={el,tab,body:$('.body',el),id};wins[id]=o;
  const [mn,cl]=el.querySelectorAll('.tb button');
  mn.onclick=()=>{el.style.display='none';tab.classList.remove('on')};
  cl.onclick=()=>close(id);
  tab.onclick=()=>{if(el.style.display==='none'||!el.classList.contains('act'))(el.style.display='',focus(id));else{el.style.display='none';tab.classList.remove('on')}};
  el.addEventListener('pointerdown',()=>focus(id));
  const tb=$('.tb',el);let d=null;
  tb.addEventListener('pointerdown',e=>{if(e.target.tagName==='BUTTON')return;d={x:e.clientX-el.offsetLeft,y:e.clientY-el.offsetTop};tb.setPointerCapture(e.pointerId)});
  tb.addEventListener('pointermove',e=>{if(!d)return;el.style.left=Math.max(0,e.clientX-d.x)+'px';el.style.top=Math.max(0,e.clientY-d.y)+'px'});
  tb.addEventListener('pointerup',()=>d=null);
  setTimeout(()=>el.classList.remove('glitch'),300);
  build(o);focus(id);return o;
}
function focus(id){Object.values(wins).forEach(o=>{o.el.classList.remove('act');o.tab.classList.remove('on')});const o=wins[id];if(!o)return;o.el.classList.add('act');o.el.style.zIndex=++z;o.tab.classList.add('on')}
function close(id){const o=wins[id];if(!o)return;o.cleanup&&o.cleanup();o.el.remove();o.tab.remove();delete wins[id]}
function ask(title,def,cb){
  const id='ask'+Math.random();
  open(id,title,'✎',300,0,o=>{o.body.innerHTML=`<input type="text" style="width:100%" value="${esc(def)}" aria-label="${esc(title)}"><div class="bar" style="margin:8px 0 0;justify-content:flex-end"><button class="btn ok">OK</button><button class="btn no">Cancel</button></div>`;
    const i=$('input',o.body);i.focus();i.select();
    const go=()=>{const v=i.value.trim();close(id);if(v)cb(v)};
    $('.ok',o.body).onclick=go;$('.no',o.body).onclick=()=>close(id);i.onkeydown=e=>{if(e.key==='Enter')go()}});
}

