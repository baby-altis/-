/* ---------- About / Settings ---------- */
const aboutApp=o=>{o.body.innerHTML=`<h3 style="font:30px var(--pix);margin:0 0 6px">About Me</h3><p>Hi! This is my little corner of the 90s internet, rebuilt for today. Poke around: upload music, photos and videos, sign the guestbook, and drag the windows wherever you like.</p><p>Best viewed at any size. No Netscape required.</p>`};
const setApp=o=>{const on=!document.body.classList.contains('nocrt');o.body.innerHTML=`<label><input type="checkbox" id="fx" ${on?'checked':''}> Stars and scanline effects</label>`;$('#fx',o.body).onchange=e=>document.body.classList.toggle('nocrt',!e.target.checked)};

