/* ---------- starfield ---------- */
const cv=$('#stars'),c=cv.getContext('2d');let S=[];
const rs=()=>{cv.width=innerWidth;cv.height=innerHeight;S=Array.from({length:70},()=>({x:Math.random()*cv.width,y:Math.random()*cv.height,s:Math.random()*2+1,v:Math.random()*.4+.1,c:['#fff','#ff4fa3','#3de0ff','#39ff88'][Math.random()*4|0]}))};
rs();addEventListener('resize',rs);
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
(function f(){c.clearRect(0,0,cv.width,cv.height);S.forEach(s=>{c.fillStyle=s.c;c.fillRect(s.x|0,s.y|0,s.s,s.s);if(!still){s.y+=s.v;if(s.y>cv.height)s.y=0}});requestAnimationFrame(f)})();

