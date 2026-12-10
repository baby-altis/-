(function(){
const HASH='e78f27ab3ef177a9926e6b90e572b9853ce6cf4d87512836e9ae85807ec9d7fe';
const lock=document.getElementById('lock'),dots=[...document.querySelectorAll('#dots i')],msg=document.getElementById('lmsg'),keys=document.getElementById('keys');
let pin='';
try{if(sessionStorage.getItem('unlocked')==='1')lock.style.display='none'}catch(e){}
async function sha(s){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
function draw(){dots.forEach((d,i)=>d.classList.toggle('f',i<pin.length))}
async function check(){
  let ok=false;try{ok=(await sha(pin))===HASH}catch(e){msg.textContent='PIN check needs a secure (https) page.';pin='';draw();return}
  if(ok){try{sessionStorage.setItem('unlocked','1')}catch(e){}lock.style.display='none';pin='';draw();msg.textContent=''}
  else{msg.textContent='Incorrect PIN. Try again.';pin='';draw();lock.classList.add('shake');setTimeout(()=>lock.classList.remove('shake'),300)}
}
function press(k){if(k==='C'){pin='';msg.textContent=''}else if(k==='<'){pin=pin.slice(0,-1)}else if(pin.length<4){pin+=k;msg.textContent=''}draw();if(pin.length===4)check()}
['1','2','3','4','5','6','7','8','9','C','0','<'].forEach(k=>{const b=document.createElement('button');b.className='btn';b.textContent=k==='<'?'⌫':k;b.setAttribute('aria-label',k==='<'?'Backspace':k==='C'?'Clear':k);b.onclick=()=>press(k);keys.appendChild(b)});
document.addEventListener('keydown',e=>{if(lock.style.display==='none')return;if(/^[0-9]$/.test(e.key))press(e.key);else if(e.key==='Backspace')press('<');else if(e.key==='Escape')press('C')});
})();
