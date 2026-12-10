/* ---------- storage (IndexedDB with in-memory fallback) ---------- */
let db=null,mem=[];const urls={};
const openDB=()=>new Promise(r=>{try{const q=indexedDB.open('retro90s',1);q.onupgradeneeded=()=>q.result.createObjectStore('f',{keyPath:'id'});q.onsuccess=()=>{db=q.result;r()};q.onerror=()=>r()}catch(e){r()}});
const localAll=()=>new Promise(r=>{if(!db)return r(mem.slice());try{const q=db.transaction('f').objectStore('f').getAll();q.onsuccess=()=>r(q.result);q.onerror=()=>r(mem.slice())}catch(e){r(mem.slice())}});
const localPut=o=>new Promise(r=>{if(!db){mem=mem.filter(x=>x.id!==o.id);mem.push(o);return r()}try{const t=db.transaction('f','readwrite');t.objectStore('f').put(o);t.oncomplete=r;t.onerror=r}catch(e){mem.push(o);r()}});
const localDel=id=>new Promise(r=>{if(!db){mem=mem.filter(x=>x.id!==id);return r()}try{const t=db.transaction('f','readwrite');t.objectStore('f').delete(id);t.oncomplete=r;t.onerror=r}catch(e){r()}});
const url=f=>f.src||urls[f.id]||(urls[f.id]=URL.createObjectURL(f.blob));
let cdb=null,cuser=null,cass=null,myId='',isEd=false,vbP=null;
const vbInit=async()=>{try{if(window.claude&&claude.use){cdb=await claude.use('db');cuser=await claude.use('user');cass=await claude.use('assets').catch(()=>null);
  if(cuser){try{myId=(await cuser.id())||''}catch(e){}try{isEd=!!(await cuser.canEdit())}catch(e){}}}}catch(e){}};
const vbReady=()=>vbP||(vbP=vbInit());
const canM=f=>!f.aid||isEd||(myId&&f.by===myId);
const note=t=>{let n=document.getElementById('note');if(!n){n=document.createElement('div');n.id='note';n.setAttribute('role','status');n.style.cssText='position:fixed;left:8px;right:8px;bottom:calc(42px + env(safe-area-inset-bottom,0px));z-index:9999;background:#ffffc0;color:#111;border:2px outset #fff;padding:6px 8px;font:bold 12px var(--ui);text-align:center';document.body.appendChild(n)}n.textContent=t;n.style.display='';clearTimeout(n._t);n._t=setTimeout(()=>n.style.display='none',6000)};
const allF=async()=>{await vbReady();
  if(cdb){try{const sn=await cdb.collection('files').orderBy('date','desc').limit(500).get();
    return sn.docs.map(d=>{const v=d.data()||{};return{id:d.id,name:String(v.name||'file'),folder:v.folder||null,size:Number(v.size)||0,date:Number(v.date)||0,desc:String(v.desc||''),aid:v.aid||'x',by:v.by||'',blob:{type:String(v.type||'')},src:typeof v.src==='string'&&v.src.startsWith('/_blob/')?v.src:''}})}catch(e){}}
  return localAll()};
const putF=async o=>{await vbReady();if(o.aid&&cdb){try{await cdb.doc('files/'+o.id).update({name:o.name,folder:o.folder||null,desc:o.desc||''})}catch(e){note('Could not save the change.')}return}return localPut(o)};
const delF=async id=>{await vbReady();if(cdb){try{const sn=await cdb.doc('files/'+id).get();if(sn.exists){const a=(sn.data()||{}).aid;if(a&&cass){try{await cass.delete(a)}catch(e){}}await cdb.doc('files/'+id).delete();return}}catch(e){note('Could not delete this file.');return}}return localDel(id)};
const addFile=async f=>{await vbReady();
  if(cdb&&cass){
    if(f.size>32*1024*1024){note(f.name+' is over 32 MB, too big to upload.');return}
    try{const type=f.type||(/\.mp3$/i.test(f.name)?'audio/mpeg':'application/octet-stream');
      const a=await cass.upload(f,{contentType:type});
      await cdb.collection('files').add({name:f.name,type:a.contentType||type,size:f.size,date:Date.now(),folder:null,desc:'',aid:a.id,src:a.url,by:myId});
    }catch(e){note(f.name+': this file type or size is not accepted by the site ('+((e&&e.code)||'error')+').')}
    return}
  await localPut({id:Date.now()+Math.random().toString(36).slice(2),name:f.name,blob:f,folder:null,size:f.size,date:Date.now(),desc:''});
  note('Sharing is unavailable here: the file was saved on this device only.')};
const kind=f=>f.blob.type.startsWith('audio')?'Music':f.blob.type.startsWith('image')?'Photos':f.blob.type.startsWith('video')?'Videos':'Personal';
const fmt=n=>n>1e6?(n/1e6).toFixed(1)+' MB':Math.ceil(n/1e3)+' KB';
const dt=t=>new Date(t).toLocaleDateString();
let folders=LS.get('folders',['Music','Photos','Videos','Personal']);
const QUOTA=500e6;

function pick(accept,cb){const i=document.createElement('input');i.type='file';i.multiple=true;if(accept)i.accept=accept;i.onchange=async()=>{note('Uploading...');for(const f of i.files){await addFile(f)}cb&&cb()};i.click()}

